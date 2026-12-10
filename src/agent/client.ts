import { LLMClient, LLMRequest, LLMResponse } from "./interfaces";

class OllamaClient implements LLMClient {
    private readonly llm_url: string;

    constructor(llm_url: string) {
        this.llm_url = llm_url
    }

    async generate(request: LLMRequest): Promise<LLMResponse> {

    }
}