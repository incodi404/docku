
import { OLLAMA_MODEL } from "../../../../constant";
import { OllamaClient } from "../../../../llm/client";
import { LLMResponse } from "../../../../llm/interfaces";
import { toolsOutputPromptGen } from "../../../../utils/toolsOutputPromptGen";
import { DirectoryNode, findSpecificFile, readDir } from "../../../agent-tools/readDir";
import { ollamaLLMClient } from "../../../generation/client";
import { SYSTEM_PROMPT } from "../../../generation/prompts/common";
import { PLANNING_PROMPT } from "../../../generation/prompts/planning";
import { DockerResponse, LLMResponseType, ollamaDockerResSchema, Phases, RequiredTool, ToolOutputType } from "../../../generation/schema";
import { toolRegistry, toolRegistryForPlanning } from "../../../generation/tool-registry";
import { DockuState } from "../state";

export const planner = async (state: typeof DockuState.State) => {
    try {
        console.log("[INFO] Planner node is started...")
        let nextPhase: Phases = "GENERATOR"

        const userRequest = state?.userRequest
        if (!userRequest) {
            throw new Error("[ERROR] User request is missing in state\n")
        }

        // getting directory tree
        const toolsOutput: ToolOutputType[] = state.toolsOutput
        let directoryTree: DirectoryNode | null = state.directoryTree || null;

        if (!directoryTree) {
            throw new Error("[ERROR] Directory tree is required\n")
        }

        // Check: If user asks for compose.yml, check if the folder structure has Dockerfile or not
        if (userRequest.requirements.dockerCompose) {
            const isComposeFileExist = findSpecificFile(directoryTree, "Dockerfile")
            if (!isComposeFileExist) {
                throw new Error("[ERROR] Not a single Dockerfile found\n")
            }
        }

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

        // console.log("Break 1")

        // directory tree
        const directoryTreeObjPrompt = `
        <DirectoryTreeObj>
            ${JSON.stringify(directoryTree, null, 2)}
        </DirectoryTreeObj>
        `

        // combine both
        const combinedPrompts = dataPrompt + "\n\n" + toolRegistryPrompt + "\n\n" + toolsOutputPrompt + "\n\n" + directoryTreeObjPrompt

        // combined prompt
        const structuredUserPrompt = PLANNING_PROMPT(combinedPrompts)

        // ---> LLM response strcture
        // const planningResponse = JSON.stringify(dockerResSchema(["requiredToolsToCall"]), null, 2)
        const planningResponse = ollamaDockerResSchema(["requiredToolsToCall"])

        // ---> sending to LLM
        // request
        const llmRes = await ollamaLLMClient.generate({
            model: OLLAMA_MODEL,
            responseFormat: planningResponse,
            signal: AbortSignal.timeout(600000),
            systemPrompt: SYSTEM_PROMPT,
            userPrompt: structuredUserPrompt,
            temperature: 0.2
        })

        if (!llmRes || !llmRes.content) {
            throw new Error("[ERROR] LLM response are empty")
        }

        const llmContent: DockerResponse = JSON.parse(llmRes.content)
        if (!llmContent.requiredToolsToCall) {
            throw new Error("[ERROR] LLM didn't call any tool")
        }

        const requiredTools: RequiredTool[] = llmContent.requiredToolsToCall
        const llmResponseState: LLMResponseType = {
            layer: "planning",
            response: llmContent
        }

        console.log(JSON.stringify(requiredTools, null, 2))

        console.log("[INFO] Planner node is done...")

        return {
            requiredTools: requiredTools,
            nextPhase: "GENERATOR",
            llmResponse: [llmResponseState]
        }
    } catch (error) {
        throw new Error(`[ERROR] Error occurend in planning node: ${error}\n`)
    }
}