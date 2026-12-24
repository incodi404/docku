import axios from "axios";
import { LLMClient, LLMRequest, LLMResponse } from "./interfaces";
import { LLM_Version, Models_List } from "./types";
import { API_URL, GROQ_API_URL } from "../config";

type llmMetadata = {
    isLLMRunning: boolean,
    llmVersion: string,
    modelsList: Models_List,
    isModelExists: boolean
}

export class OllamaClient implements LLMClient {
    private readonly llm_url: string = API_URL;
    private readonly requestTimeout: number = 10000; // 10 seconds
    private llmMetadata: llmMetadata = {
        isLLMRunning: false,
        llmVersion: "",
        modelsList: {
            models: []
        },
        isModelExists: false
    };

    async generate(
        request: LLMRequest,
    ): Promise<LLMResponse | undefined> {

        // ---> Checking and handling basic errors
        // validating
        if (!this.llmMetadata.isLLMRunning) {
            if (!this.llmMetadata.isModelExists) {
                throw new Error("❌ [ERROR] Couldn't reach to the inference server\n")
            }
        }

        await this.#isModelExist(request.model)
        if (!this.llmMetadata.isModelExists) {
            console.log("ℹ️  [INFO] Available models: ", this.llmMetadata.modelsList)
            console.log("ℹ️  [INFO] Requested model: ", request.model)
            throw new Error("❌ [ERROR] Requested model does not exist\n")
        }

        // --->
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
            format: request.responseFormat,
            stream: false,
            keep_alive: "15m"
        }

        // console.log("Req data: ", reqData)
        let response

        // calling api
        try {
            const res = await axios.post(
                `${this.llm_url}/api/chat`, reqData, {
                signal: request.signal
            }
            )
            if (res.status !== 200) {
                throw new Error("Failed to generate response")
            }

            response = res.data
            return {
                content: response?.message?.content || "",
                model: request.model,
                inputTokens: response?.prompt_eval_count || 0,
                outputTokens: response?.eval_count || 0
            }
        } catch (error) {
            console.log("❌ [ERROR] Error occured in LLM call: ", error)
        }
    }

    async checkLLMVersion(): Promise<string> {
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

            return version.version
        } catch (error) {
            throw new Error(`❌ [ERROR] Ollama is not running. Failed to fetch the version: ${String(error)}\n`)
        }
    }

    async #isModelExist(model: string) {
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
                if (mod.name === model) {
                    is_existed = true
                }
            })

            this.llmMetadata.modelsList = models
            this.llmMetadata.isModelExists = is_existed

            // console.log("Existed: ", this.llmMetadata.isModelExists)
            // console.log("Model: ", this.llmMetadata.modelsList)
        } catch (error) {
            throw new Error(`❌ [ERROR] Failed to fetch models: ${String(error)}\n`)
        }
    }
}

export class GroqClient implements LLMClient {
    private readonly llm_url = GROQ_API_URL;
    private readonly apiKey: string;
    private readonly requestTimeout = 30000;

    constructor(apiKey: string) {
        this.apiKey = apiKey;
    }

    async generate(
        request: LLMRequest,
    ): Promise<LLMResponse | undefined> {

        if (!this.apiKey) {
            throw new Error("❌ [ERROR] Groq API key is missing");
        }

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
            response_format: request.responseFormat,
            temperature: 0.2,
            max_tokens: 900,
            stream: false
        };

        // console.log(reqData)

        try {
            const res = await axios.post(
                `${this.llm_url}/chat/completions`,
                reqData,
                {
                    headers: {
                        Authorization: `Bearer ${this.apiKey}`,
                        "Content-Type": "application/json"
                    },
                    signal: request.signal || AbortSignal.timeout(this.requestTimeout)
                }
            );

            const response = res.data;

            return {
                content: response?.choices?.[0]?.message?.content || "",
                model: response?.model || request.model,
                inputTokens: response?.usage?.prompt_tokens || 0,
                outputTokens: response?.usage?.completion_tokens || 0
            };

        } catch (error) {
            if (axios.isAxiosError(error)) {
                console.error(
                    "❌ [ERROR] Groq API error:",
                    error.response?.data || error.message
                );
            } else {
                console.error("❌ [ERROR] Error occurred in LLM call:", error);
            }

            throw error;
        }
    }

    async checkLLMVersion(): Promise<string> {
        try {
            const res = await axios.get(
                `${this.llm_url}/models`,
                {
                    headers: {
                        Authorization: `Bearer ${this.apiKey}`
                    },
                    signal: AbortSignal.timeout(this.requestTimeout)
                }
            );

            return res.data.object || "list";
        } catch (error) {
            throw new Error(
                `❌ [ERROR] Failed to connect to Groq: ${String(error)}`
            );
        }
    }

    async checkModelExists(model: string): Promise<boolean> {
        try {
            const res = await axios.get(
                `${this.llm_url}/models`,
                {
                    headers: {
                        Authorization: `Bearer ${this.apiKey}`
                    },
                    signal: AbortSignal.timeout(this.requestTimeout)
                }
            );

            return res.data.data.some(
                (mod: { id: string }) => mod.id === model
            );

        } catch (error) {
            throw new Error(
                `❌ [ERROR] Failed to fetch Groq models: ${String(error)}`
            );
        }
    }
}
