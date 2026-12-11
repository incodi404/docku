import axios from "axios";
import { LLMClient, LLMRequest, LLMResponse } from "./interfaces";
import { DockerResSchema } from "./generation/schema";

class OllamaClient implements LLMClient {
    private readonly llm_url: string;

    constructor(llm_url: string) {
        this.llm_url = llm_url
    }

    async generate(request: LLMRequest): Promise<LLMResponse> {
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
            format: DockerResSchema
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
}