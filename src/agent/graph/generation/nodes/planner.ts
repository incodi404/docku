
import { GROQ_MODEL, OLLAMA_MODEL } from "../../../../config";
import { OllamaClient } from "../../../../llm/client";
import { LLMResponse } from "../../../../llm/interfaces";
import { dockuFilePromptGen } from "../../../../utils/dockuFilePromptGen";
import { toolsOutputPromptGen } from "../../../../utils/toolsOutputPromptGen";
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
        const toolsOutput: ToolOutputType[] = state.toolsOutput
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
        // const planningResponse = JSON.stringify(dockerResSchema(["requiredToolsToCall"]), null, 2)
        const ollamaPlanningResponse = ollamaDockerResSchema(["requiredToolsToCall"])
        // const groqPlanningResponse = groqDockerResSchema(["requiredToolsToCall"])

        // ---> sending to LLM
        console.log(`ℹ️   Asking LLM to generate a plan (${new Date().toLocaleTimeString("en-IN")})`)
        // request
        const llmRes = await ollamaLLMClient.generate({
            model: OLLAMA_MODEL,
            responseFormat: ollamaPlanningResponse,
            signal: AbortSignal.timeout(600000),
            systemPrompt: SYSTEM_PROMPT,
            userPrompt: structuredUserPrompt,
            temperature: 0.2
        })
        // const llmRes = await cloudLLMClient.generate({
        //     model: GROQ_MODEL,
        //     responseFormat: groqPlanningResponse,
        //     signal: AbortSignal.timeout(600000),
        //     systemPrompt: SYSTEM_PROMPT,
        //     userPrompt: structuredUserPrompt,
        //     temperature: 0.2
        // })

        console.log(`✅  Plan has been created (${new Date().toLocaleTimeString("en-IN")})`)

        if (!llmRes || !llmRes.content) {
            throw new Error("❌  LLM response are empty")
        }

        const llmContent: DockerResponse = JSON.parse(llmRes.content)

        // response validator
        const responseValidatorResult = responseValidator(llmContent)
        console.log("Response validator: ", responseValidatorResult)
        if (llmContent.requiredToolsToCall) {
            const toolValidatorResult = toolValidator(llmContent.requiredToolsToCall, toolRegistryForPlanning)
            console.log("Tool validator: ", toolValidatorResult)
        }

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