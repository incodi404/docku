import axios from "axios";
import { LLMClient, LLMRequest, LLMResponse } from "./interfaces";
import { dockerResSchema } from "../agent/generation/schema";
import { LLM_Version, Models_List } from "../agent/types";

type llmMetadata = {
    isLLMRunning: boolean,
    llmVersion: string,
    modelsList: Models_List,
    isModelExists: boolean
}

export class OllamaClient implements LLMClient {
    private readonly llm_url: string;
    private readonly requestTimeout: number = 10000; // 10 seconds
    private readonly model: string;
    private llmMetadata: llmMetadata = {
        isLLMRunning: false,
        llmVersion: "",
        modelsList: {
            models: []
        },
        isModelExists: false
    };

    constructor(llm_url: string, model: string) {
        this.llm_url = llm_url
        this.model = model
    }

    async generate(
        request: LLMRequest,
    ): Promise<LLMResponse> {
        // data
        const reqData = {
            model: request.model,
            messages: [
                {
                    role: "system",
                    content: request.systemPrompt
                },
                {
                    role: "user",
                    content: request.userPrompt || ""
                }
            ],
            format: dockerResSchema(request.requiredFieldsInResponse),
            stream: false
        }

        // calling api
        const res = await axios.post(
            `${this.llm_url}/api/generate`, reqData, {
            signal: request.signal
        }
        )
        if (res.status !== 200) {
            throw new Error("Failed to generate response")
        }

        const response = res.data
        return {
            content: response?.content || "",
            model: request.model,
            inputTokens: response?.prompt_eval_count || 0,
            outputTokens: response?.eval_count || 0
        }
    }

    async checkLLMVersion() {
        try {
            const res = await axios.get(`${this.llm_url}/api/version`, {
                signal: AbortSignal.timeout(this.requestTimeout)
            })
            if (!res.status || res.status !== 200) {
                throw new Error(`HTTP Error: ${res.status}`);
            }

            const version: LLM_Version = res.data;

            this.llmMetadata.isLLMRunning = true
            this.llmMetadata.llmVersion = version.version
        } catch (error) {
            throw new Error(`[ERROR] Ollama is not running. Failed to fetch the version: ${String(error)}`)
        }
    }

    async isModelExist() {
        try {
            const res = await axios.get(`${this.llm_url}/api/tags`, {
                signal: AbortSignal.timeout(this.requestTimeout)
            })
            if (!res.status || res.status !== 200) {
                throw new Error(`HTTP Error: ${res.status}`);
            }

            const models: Models_List = res.data
            let is_existed = false
            models.models.forEach(mod => {
                if (mod.name === this.model) {
                    is_existed = true
                }
            })

            this.llmMetadata.modelsList = models
            this.llmMetadata.isModelExists = is_existed
        } catch (error) {
            throw new Error(`[ERROR] Failed to fetch models: ${String(error)}`)
        }
    }
}