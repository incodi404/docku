import { RequiredFieldsInResponse } from "../agent/generation/types";

export interface LLMRequest {
    systemPrompt: string;
    userPrompt?: string;
    model: string;
    temperature?: number;
    signal: AbortSignal;
    responseFormat: object
}

export interface LLMResponse {
    content: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
}

export interface LLMClient {
    generate(request: LLMRequest): Promise<LLMResponse | undefined>
    checkLLMVersion(): Promise<string>;
}

export interface RateLimiter {
    wait(): Promise<void>
}