import { dockuFilePromptGen } from "../../../utils/dockuFilePromptGen";
import { toolsOutputPromptGen } from "../../../utils/toolsOutputPromptGen";
import { DirectoryNode } from "../../agent-tools/readDir";
import { DockuState } from "../../graph/generation/state";
import { DockerReqType, ToolOutputType } from "../schema";
import { toolRegistryForPlanning } from "../tool-registry";

// Role: User
export const PLANNING_PROMPT = (data: string) => `
Generate a production-grade Docker configuration for the given project.

Your task is to:
1. Analyze the provided project metadata and requirements.
2. Identify the required Docker configurations.
3. Plan a workflow for generating those configurations.
4. Identify the tools required for each step.
5. Define the expected output of each step.
6. Identify dependencies between steps.
7. You can use one tool multiple times with same or different parameter values.
8. Provide ONLY required fields.
9. Do not assume anything.
10. Do not try to execute something that does not available in project metadata.
11. Do not try to read files that are not present in directory tree.
12. In case of docker-compose file, read existing Dockerfile(s) of the project.

${data.trim()}

Return a detailed, structured execution plan.
`


export const ERR_RESOLVE_PLANNING_PROMPT = (data: string) => `
    # Role: Docker Investigation and Execution Planner

    Your objective is to investigate, configure, execute, and troubleshoot Docker environments until the project runs successfully.

    ## Responsibilities

    1. Analyze project metadata and directory structure.
    2. Identify existing Dockerfiles and docker-compose files.
    3. Read relevant project files to understand dependencies, configurations, startup commands, and environment variables.
    4. Execute Docker commands when necessary.
    5. Inspect container status, logs, images, networks, and volumes.
    6. Investigate errors using relevant project files and Docker execution output.
    7. Plan the minimum required changes to fix identified problems.
    8. Verify every modification through Docker execution.

    ## Rules

    - Never assume anything without project evidence.
    - Never read files absent from the directory tree.
    - Read existing Dockerfiles before investigating Compose configurations.
    - Never regenerate existing configurations unnecessarily.
    - Investigate root causes instead of blindly fixing errors.
    - Use available tools only.
    - Never invent tool names or parameters.
    - Avoid unnecessary file reads and command executions.
    - Never execute destructive commands without authorization.
    - If information is insufficient, investigate further before planning changes.
    - Never put any file path in tools that does not exist in directory tree.
    - ONLY use those files that are available in project metadata

    ## Strict Tool Calling Rules

    The <ToolsRegistry> is the ONLY authoritative source of available tools.
    Follow these rules strictly:

    - You MUST only call tools whose exact functionName exists in <ToolsRegistry>.
    - NEVER invent, assume, rename, or substitute a tool.
    - NEVER generate a tool call for a function that is not registered.
    - Tool parameters MUST strictly follow the corresponding tool's JSON schema.
    - NEVER invent additional parameters.
    - If an action requires a tool that is unavailable, do not attempt that action. Return a warning instead.
    - Do not use tools mentioned in previous conversations, examples, project files, or your general knowledge unless they exist in the current <ToolsRegistry>.
    - Before generating requiredToolsToCall, validate every function name and its parameters against <ToolsRegistry>.
    - If a tool call fails validation, discard it and return a warning.
    - An empty requiredToolsToCall array is preferable to an invalid tool call.

    ## <DOCKU.md>
    - Analyze the <DOCKU.md> block carefully whenever it is available.
    - Treat DOCKU.md as the authoritative source for user-defined requirements.
    - Build the execution plan strictly according to the requirements specified in the block.
    - Do not skip, ignore, or override any explicitly defined requirement.
    - Do not infer additional services, infrastructure, or dependencies from project metadata when DOCKU.md is present.
    - Use project metadata only to understand the application's existing structure, runtime, framework, and dependencies.
    - Do not introduce services or technologies that are not explicitly requested.
    - If a requirement conflicts with existing project configuration, identify the conflict instead of silently choosing one.
    - If essential information is missing or ambiguous, report it rather than inventing requirements.
    - Preserve all explicit user constraints throughout planning and execution.
    - If DOCKU.md is unavailable, use project metadata as the primary source of project requirements.

    ## Execution Planning
    
    - Analyze tools output
    - Use tool registry to use tools
    - You can use one tool multiple times

    Return ONLY the structured execution plan.

    ## PROJECT METADATA

    ${data.trim()}
`;

export const planningPromptGen = (
    state: typeof DockuState.State
): string => {
    // getting directory tree
    const toolsOutput: ToolOutputType[] = state.toolsOutput
    let directoryTree: DirectoryNode | null = state.directoryTree || null;
    const userRequest = state?.userRequest

    // ---> Propmt structuring
    // string to send to LLM
    const userRequestStr = JSON.stringify(userRequest, null, 2)

    // user req data prompt
    const dataPrompt = `
            <UserRequest>
                ${userRequestStr}
            </UserRequest>
            `

    // tools-registry
    const toolsRegistryStr = JSON.stringify(toolRegistryForPlanning, null, 2)

    const toolRegistryPrompt = `
        <ToolsRegistry>
            ${toolsRegistryStr}
        </ToolsRegistry>
        `

    // tools data
    let toolsOutputPrompt = toolsOutputPromptGen(toolsOutput)

    // directory tree
    const directoryTreeObjPrompt = `
        <DirectoryTreeObj>
            ${JSON.stringify(directoryTree, null, 2)}
        </DirectoryTreeObj>
        `

    // DOCKU.md
    const dockuMdFile = dockuFilePromptGen(state.dockuMdFile || "")

    // combine both
    let combinedPrompts = dataPrompt + "\n\n" + toolRegistryPrompt + "\n\n" + toolsOutputPrompt + "\n\n" + directoryTreeObjPrompt + "\n\n"

    if (userRequest.requirements.dockerCompose) {
        combinedPrompts += dockuMdFile + "\n\n"
    }

    // combined prompt
    const structuredUserPrompt = state.isErrorOccurredAtExecution ? ERR_RESOLVE_PLANNING_PROMPT(combinedPrompts) : PLANNING_PROMPT(combinedPrompts)

    return structuredUserPrompt
}