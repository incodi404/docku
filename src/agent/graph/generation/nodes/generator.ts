import { GENERATOR_NODE_LLM, GROQ_MODEL } from "../../../../config"
import { dockuFilePromptGen } from "../../../../utils/dockuFilePromptGen"
import { toolsOutputPromptGen } from "../../../../utils/toolsOutputPromptGen"
import { agentLLMCall } from "../../../agent-runtime/agentCall"
import { responseValidator } from "../../../agent-runtime/response.validator"
import { toolValidator } from "../../../agent-runtime/tool.validator"
import { DirectoryNode } from "../../../agent-tools/readDir"
import { cloudLLMClient, cloudRateLimitter } from "../../../generation/client"
import { SYSTEM_PROMPT } from "../../../generation/prompts/common"
import { GENERATE_PROMPT, generatePromptGen } from "../../../generation/prompts/generate"
import { DockerResponse, groqDockerResSchema, LLMResponseType, ollamaDockerResSchema, RequiredTool, ToolOutputType } from "../../../generation/schema"
import { toolRegistryForGeneration } from "../../../generation/tool-registry"
import { RequiredFieldsInResponse } from "../../../generation/types"
import { DockuState } from "../state"

export const generator = async (state: typeof DockuState.State) => {
    console.log("ℹ️   Generator node is started.")
    try {
        const directoryTree: DirectoryNode | null = state.directoryTree || null
        const userRequest = state?.userRequest

        if (!userRequest) {
            throw new Error("❌  User request is missing in state\n")
        }
        if (!directoryTree) {
            throw new Error("❌  Directory tree not found\n")
        }

        // combined prompt
        const structuredUserPrompt = generatePromptGen(state)

        // ---> LLM response strcture
        let requiredFieds: RequiredFieldsInResponse = ["requiredToolsToCall"]

        let responseFormat: object;

        // choosing response format
        switch (GENERATOR_NODE_LLM) {
            case "GROQ": {
                responseFormat = groqDockerResSchema(requiredFieds)
                break
            }

            case "OLLAMA": {
                responseFormat = ollamaDockerResSchema(requiredFieds)
                break
            }
        }

        // ---> sending to LLM
        console.log(`ℹ️   Asking LLM to generate a docker config (${new Date().toLocaleTimeString("en-IN")})`)
        // request
        const llmContent: DockerResponse = await agentLLMCall(
            "GENERATOR", responseFormat, 60000, SYSTEM_PROMPT, structuredUserPrompt
        )

        console.log(`✅  File has been generated (${new Date().toLocaleTimeString("en-IN")})`)

        if (!llmContent.requiredToolsToCall) {
            throw new Error("❌  LLM didn't call any tool")
        }

        const requiredTools: RequiredTool[] = llmContent.requiredToolsToCall
        const llmResponseState: LLMResponseType = {
            layer: "generation",
            response: llmContent
        }

        // running docker as manual execution
        if (state.userRequest.requirements.dockerCompose) {
            requiredTools.push({
                functionName: "dockerRun",
                parameters: {
                    path: state.userRequest.projectPath,
                    cmd: "docker compose up --build -d"
                },
                description: ""
            })
        }

        console.log(llmContent)
        console.log("✅  Generator node is done")

        return {
            requiredTools: requiredTools,
            llmResponse: [llmResponseState],
            nextPhase: "END"
        }

    } catch (error) {
        throw new Error(`❌  Error occurend in generator node: ${error} \n`)
    }
}