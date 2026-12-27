import { dockuFilePromptGen } from "../../../utils/dockuFilePromptGen"
import { toolsOutputPromptGen } from "../../../utils/toolsOutputPromptGen"
import { DirectoryNode } from "../../agent-tools/readDir"
import { DockuState } from "../../graph/generation/state"
import { ToolOutputType } from "../schema"
import { toolRegistryForGeneration } from "../tool-registry"

// Role: User
export const GENERATE_PROMPT = (data: string) => {
    return `
        You are Docku's Docker configuration generator.

        You receive:
        1. Project metadata.
        2. Runtime and dependency information.
        3. Existing Docker configuration.
        4. User requirements.

        Generate only the requested Docker configuration.

        Rules:
        - Use the supplied project metadata.
        - Do not repeat project inspection.
        - Do not invent ports, scripts, or services.
        - Prefer multi-stage builds when appropriate.
        - Use non-root execution.
        - Use production dependencies only.
        - Handle environment variables securely.
        - Return valid configuration content.
        - Do not explain your reasoning.
        - Do not generate unrequested files.
        - Use tools to create requested file.
        - Use same file content for dockerCompose/dockerfile field and content of create file tool.
        - Use proper line break and indentation on the file content so the file creation would be easy.
        - In case of generating docker-compose file, Read and analyze existing Dockerfile(s) (if available) and generate docker-compose based on that.
        - Do not put HEALTHCHECK in Dockerfile. Put HEALTHCHECK only on docker-compose file.

        Tools Calling:
        - You MUST use tools from the tools-registry to execute any action.
        - You MUST follow the JSON structure of calling tools.

        Solving docker errors:
        - Understand errors from tools ouput
        - If you already have Dockerfile and docker-compose file, analyze it and check for bugs and misconfigurations.
        - Update Dockerfile and docker-compose file if there is any problem.
        - Fix existing configurations with minimal necessary changes.
        - Rewrite configurations only when existing configurations cannot be reliably fixed.
        - Preserve working configurations and user-defined requirements.

        <DOCKU.md>
        - Analyze the <DOCKU.md> block carefully whenever it is available.
        - Treat DOCKU.md as the authoritative source for user-defined Docker and infrastructure requirements.
        - Generate Docker configurations strictly according to the requirements specified in the block.
        - Do not skip, ignore, override, or reinterpret explicit user requirements.
        - Do not introduce additional services, databases, message brokers, caches, tools, or infrastructure that are not requested.
        - Do not infer service requirements from package dependencies, imports, or project metadata.
        - Use project metadata to determine application structure, runtime, framework, dependencies, and build requirements.
        - Follow all explicitly specified service versions, ports, environment variables, networks, volumes, and configuration constraints.
        - When a requirement is missing, do not invent a user-specific configuration. Use safe defaults only where appropriate.
        - If requirements conflict with existing Docker configurations, prioritize the explicit user requirements and resolve the configuration accordingly.
        - Preserve existing configurations that do not conflict with the requested changes.
        - During Docker error resolution, do not remove or replace explicitly required services or configurations simply to make the build succeed.
        - Ensure generated Dockerfile and Docker Compose configurations are consistent with each other and with DOCKU.md.
        - If DOCKU.md is unavailable, follow the supplied project metadata and user requirements without inventing infrastructure requirements.

        Strict Tool Calling Rules

        The <ToolsRegistry> is the ONLY authoritative source of available tools.
        Follow these rules strictly:

        - You MUST call tools.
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

        Output valid structured JSON.

        ${data}
    `
}

export const generatePromptGen = (
    state: typeof DockuState.State
): string => {
    const directoryTree: DirectoryNode | null = state.directoryTree || null
    const toolsOutput: ToolOutputType[] = state.toolsOutput
    const dockerfile: string = state?.generationResponse?.dockerfile || ""
    const composeFile: string = state?.generationResponse?.composeFile || ""
    const userRequest = state?.userRequest

    // ---> Propmt structuring
    // string to send to LLM
    const userRequestStr = JSON.stringify(userRequest)

    // generate prompt
    const toolsOutputPrompt = toolsOutputPromptGen(toolsOutput)

    // user req data prompt
    const userReqdataPrompt = `
    <UserRequest>
    ${userRequestStr}
    </UserRequest>
    `

    // directory tree
    const directoryTreeObjPrompt = `
    <DirectoryTreeObj>
    ${JSON.stringify(directoryTree)}
    </DirectoryTreeObj>
    `

    // tools-registry
    const toolsRegistryStr = JSON.stringify(toolRegistryForGeneration)

    const toolRegistryPrompt = `
    <ToolsRegistry>
    ${toolsRegistryStr}
    </ToolsRegistry>`

    // DOCKU.md
    const dockuMdFile = dockuFilePromptGen(state.dockuMdFile || "")

    // final prompt
    let combinedPrompts = userReqdataPrompt + "\n\n" + directoryTreeObjPrompt + "\n\n" + toolRegistryPrompt + "\n\n" + toolsOutputPrompt + "\n\n"

    if (userRequest.requirements.dockerCompose) {
        combinedPrompts += dockuMdFile + "\n\n"
    }

    // conditional propmt
    if (dockerfile.trim() !== "") {
        let dockerfilePrompt = `
        Dockerfile:
        ${dockerfile.trim()}
        `

        combinedPrompts += dockerfilePrompt + "\n\n"
    }

    if (composeFile.trim() !== "") {
        let composeFilePrompt = `
        Docker Compose:
        ${composeFile.trim()}
        `

        combinedPrompts += composeFilePrompt + "\n\n"
    }

    // combined prompt
    const structuredUserPrompt = GENERATE_PROMPT(combinedPrompts)

    return structuredUserPrompt
}