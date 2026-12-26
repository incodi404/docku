import { GROQ_MODEL } from "../../../../config"
import { dockuFilePromptGen } from "../../../../utils/dockuFilePromptGen"
import { toolsOutputPromptGen } from "../../../../utils/toolsOutputPromptGen"
import { responseValidator } from "../../../agent-runtime/response.validator"
import { toolValidator } from "../../../agent-runtime/tool.validator"
import { DirectoryNode } from "../../../agent-tools/readDir"
import { cloudLLMClient, cloudRateLimitter } from "../../../generation/client"
import { SYSTEM_PROMPT } from "../../../generation/prompts/common"
import { GENERATE_PROMPT, generatePromptGen } from "../../../generation/prompts/generate"
import { DockerResponse, groqDockerResSchema, LLMResponseType, RequiredTool, ToolOutputType } from "../../../generation/schema"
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
        // const planningResponse = JSON.stringify(dockerResSchema(["requiredToolsToCall"]), null, 2)
        let requiredFieds: RequiredFieldsInResponse = ["requiredToolsToCall"]
        if (userRequest.requirements.dockerCompose) {
            requiredFieds.push("dockerCompose")
        }
        if (userRequest.requirements.dockerfile) {
            requiredFieds.push("dockerfile")
        }

        // console.log(structuredUserPrompt)

        const generationResponse = groqDockerResSchema(requiredFieds)

        // rate limiting
        await cloudRateLimitter.wait()

        // ---> sending to LLM
        console.log(`ℹ️   Asking LLM to generate a docker config (${new Date().toLocaleTimeString("en-IN")})`)
        // request
        const llmRes = await cloudLLMClient.generate({
            model: GROQ_MODEL,
            responseFormat: generationResponse,
            signal: AbortSignal.timeout(6000000),
            systemPrompt: SYSTEM_PROMPT,
            userPrompt: structuredUserPrompt,
            temperature: 0.2
        })

        console.log(`✅  File has been generated (${new Date().toLocaleTimeString("en-IN")})`)

        if (!llmRes || !llmRes.content) {
            throw new Error("❌  LLM response are empty")
        }

        const llmContent: DockerResponse = JSON.parse(llmRes.content)
        if (!llmContent.requiredToolsToCall) {
            throw new Error("❌  LLM didn't call any tool")
        }

        // response validator
        const responseValidatorResult = responseValidator(llmContent)
        console.log("Response validator: ", responseValidatorResult)
        if (llmContent.requiredToolsToCall) {
            const toolValidatorResult = toolValidator(llmContent.requiredToolsToCall, toolRegistryForGeneration)
            console.log("Tool validator: ", toolValidatorResult)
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