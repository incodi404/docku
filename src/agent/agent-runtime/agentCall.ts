import { GENERATOR_NODE_LLM, GROQ_MODEL, MAX_RETRY_ON_VALIDATION_FAILURE, OLLAMA_MODEL, PLANNER_NODE_LLM } from "../../config";
import { LLMResponse } from "../../llm/interfaces";
import { toolWriteFile } from "../agent-tools/writeFile";
import { cloudLLMClient, cloudRateLimitter, ollamaLLMClient } from "../generation/client";
import { DockerResponse } from "../generation/schema";
import { Tool, toolRegistryForGeneration, toolRegistryForPlanning } from "../generation/tool-registry";
import { logger } from "./logger";
import { responseValidator } from "./response.validator";
import { toolValidator } from "./tool.validator";

// Agent LLM call with retry on validation failure
export const agentLLMCall = async (
    stage: "PLANNER" | "GENERATOR",
    responseFormat: object,
    timeout: number,
    systemPrompt: string,
    userPrompt: string,
    temperature: number = 0.2
): Promise<DockerResponse> => {
    let llmRes: LLMResponse | undefined = undefined;
    let finalLLMContent: DockerResponse | null = null;

    // validation retry counter
    const totalValidationRetryCounter: number = MAX_RETRY_ON_VALIDATION_FAILURE
    let selectedToolRegistry: Tool[] = []

    for (let counter = 0; counter <= totalValidationRetryCounter; counter++) {
        console.log(`ℹ️   LLM Call: ${counter}, At: ${new Date().toLocaleTimeString("en-IN")}`)

        let errorMessage: string = ""
        let retryPromptWithFeedback: string = ""

        // retry prompt
        if (errorMessage.trim() !== "") {
            retryPromptWithFeedback = `
            Your previous response failed validation.

            Validation errors:
            ${errorMessage}

            Instructions:
            - Analyze every validation error carefully.
            - Identify the root cause of each error.
            - Correct all identified issues.
            - Preserve the original user requirements.
            - Follow the required response schema strictly.
            - Do not repeat mistakes from the previous response.

            Return only the corrected JSON response.
            `

            userPrompt += "\n\n" + retryPromptWithFeedback
        }

        // write prompt as log file
        await logger(userPrompt)

        // ---> Calling LLM with different configs
        switch (stage) {
            case "GENERATOR": {
                switch (GENERATOR_NODE_LLM) {
                    case "OLLAMA": {
                        llmRes = await ollamaLLMClient.generate({
                            model: OLLAMA_MODEL,
                            responseFormat: responseFormat,
                            signal: AbortSignal.timeout(timeout),
                            systemPrompt: systemPrompt,
                            userPrompt: userPrompt,
                            temperature: temperature
                        })

                        break
                    }

                    case "GROQ": {
                        // waiting to avaid rate limiting
                        await cloudRateLimitter.wait()

                        llmRes = await cloudLLMClient.generate({
                            model: GROQ_MODEL,
                            responseFormat: responseFormat,
                            signal: AbortSignal.timeout(timeout),
                            systemPrompt: systemPrompt,
                            userPrompt: userPrompt,
                            temperature: temperature
                        })

                        break
                    }
                }

                // select registry
                selectedToolRegistry = toolRegistryForGeneration

                break
            }

            case "PLANNER": {
                switch (PLANNER_NODE_LLM) {
                    case "OLLAMA": {
                        llmRes = await ollamaLLMClient.generate({
                            model: OLLAMA_MODEL,
                            responseFormat: responseFormat,
                            signal: AbortSignal.timeout(timeout),
                            systemPrompt: systemPrompt,
                            userPrompt: userPrompt,
                            temperature: temperature
                        })

                        break
                    }

                    case "GROQ": {
                        // waiting to avaid rate limiting
                        await cloudRateLimitter.wait()

                        llmRes = await cloudLLMClient.generate({
                            model: GROQ_MODEL,
                            responseFormat: responseFormat,
                            signal: AbortSignal.timeout(timeout),
                            systemPrompt: systemPrompt,
                            userPrompt: userPrompt,
                            temperature: temperature
                        })

                        break
                    }
                }

                // select registry
                selectedToolRegistry = toolRegistryForPlanning

                break
            }
        }
        if (!llmRes || !llmRes.content) {
            throw new Error("❌  LLM response is empty")
        }

        // parsing
        const llmContent: DockerResponse = JSON.parse(llmRes.content)

        // ---> Validation
        // response validation
        const respoonseValidatorRes = responseValidator(llmContent)
        // console.log("Response Validator: ", respoonseValidatorRes)
        if (!llmContent.requiredToolsToCall || !respoonseValidatorRes.status) {
            errorMessage += "\n\n" + respoonseValidatorRes.message
            continue
        }

        // each tool validation
        const toolValidatorRes = toolValidator(llmContent.requiredToolsToCall, selectedToolRegistry)
        // console.log("Tool Validator: ", toolValidatorRes)
        if (!toolValidatorRes.status) {
            console.log("Validation error message: ", toolValidatorRes.message)
            errorMessage += "\n\n" + toolValidatorRes.message
            continue
        }

        // if both validation is true
        if (respoonseValidatorRes.status && toolValidatorRes.status) {
            finalLLMContent = llmContent
            break
        }
    }

    if (!finalLLMContent) {
        throw new Error("❌  LLM response is constantly wrong")
    }

    return finalLLMContent
}