export interface LLMRequest {
    systemPrompt: string;
    userPrompt?: string;
    model: string;
    temperature?: number;
    signal: AbortSignal;
}

export interface LLMResponse {
    content: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
}

export interface LLMClient {
    generate(request: LLMRequest): Promise<LLMResponse>
}