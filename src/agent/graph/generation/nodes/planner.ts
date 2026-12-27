
import { GROQ_MODEL, OLLAMA_MODEL, PLANNER_NODE_LLM } from "../../../../config";
import { OllamaClient } from "../../../../llm/client";
import { LLMResponse } from "../../../../llm/interfaces";
import { dockuFilePromptGen } from "../../../../utils/dockuFilePromptGen";
import { toolsOutputPromptGen } from "../../../../utils/toolsOutputPromptGen";
import { agentLLMCall } from "../../../agent-runtime/agentCall";
import { responseValidator } from "../../../agent-runtime/response.validator";
import { toolValidator } from "../../../agent-runtime/tool.validator";
import { DirectoryNode, findSpecificFile, readDir } from "../../../agent-tools/readDir";
import { cloudLLMClient, cloudRateLimitter, ollamaLLMClient } from "../../../generation/client";
import { SYSTEM_PROMPT } from "../../../generation/prompts/common";
import { ERR_RESOLVE_PLANNING_PROMPT, PLANNING_PROMPT, planningPromptGen } from "../../../generation/prompts/planning";
import { DockerResponse, groqDockerResSchema, LLMResponseType, ollamaDockerResSchema, Phases, RequiredTool, ToolOutputType } from "../../../generation/schema";
import { toolRegistry, toolRegistryForPlanning } from "../../../generation/tool-registry";
import { DockuState } from "../state";

export const planner = async (state: typeof DockuState.State) => {
    try {
        console.log("ℹ️   Planner node is started")
        let nextPhase: Phases = "GENERATOR"

        const userRequest = state?.userRequest
        if (!userRequest) {
            throw new Error("❌  User request is missing in state\n")
        }

        // getting directory tree
        let directoryTree: DirectoryNode | null = state.directoryTree || null;

        if (!directoryTree) {
            throw new Error("❌  Directory tree is required\n")
        }

        // Check: If user asks for compose.yml, check if the folder structure has Dockerfile or not
        if (userRequest.requirements.dockerCompose) {
            const isComposeFileExist = findSpecificFile(directoryTree, "Dockerfile")
            if (!isComposeFileExist) {
                throw new Error("❌  Not a single Dockerfile found\n")
            }
        }

        // ---> Propmt structuring
        // string to send to LLM
        const structuredUserPrompt = planningPromptGen(state)

        // rate limiting
        await cloudRateLimitter.wait()

        // ---> LLM response strcture
        let responseFormat: object;

        // choosing response format
        switch (PLANNER_NODE_LLM) {
            case "GROQ": {
                responseFormat = groqDockerResSchema(["requiredToolsToCall"])
                break
            }

            case "OLLAMA": {
                responseFormat = ollamaDockerResSchema(["requiredToolsToCall"])
                break
            }
        }

        // ---> sending to LLM
        console.log(`ℹ️   Asking LLM to generate a plan (${new Date().toLocaleTimeString("en-IN")})`)
        // request
        const llmContent: DockerResponse = await agentLLMCall(
            "PLANNER", responseFormat, 60000, SYSTEM_PROMPT, structuredUserPrompt
        )

        console.log(`✅  Plan has been created (${new Date().toLocaleTimeString("en-IN")})`)

        if (!llmContent.requiredToolsToCall) {
            throw new Error("❌  LLM didn't call any tool")
        }

        const requiredTools: RequiredTool[] = llmContent.requiredToolsToCall
        const llmResponseState: LLMResponseType = {
            layer: "planning",
            response: llmContent
        }

        // console.log(JSON.stringify(requiredTools, null, 2))

        console.log("✅  Planner node is done.")

        return {
            requiredTools: requiredTools,
            llmResponse: [llmResponseState],
            nextPhase
        }
    } catch (error) {
        throw new Error(`❌  Error occurend in planning node: ${error}\n`)
    }
}