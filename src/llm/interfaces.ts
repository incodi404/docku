import { RequiredFieldsInResponse } from "../agent/generation/types";

export interface LLMRequest {
    systemPrompt: string;
    userPrompt?: string;
    model: string;
    temperature?: number;
    signal: AbortSignal;
    requiredFieldsInResponse: RequiredFieldsInResponse
}

export interface LLMResponse {
    content: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
}

export interface LLMClient {
    generate(request: LLMRequest): Promise<LLMResponse>
    checkLLMVersion(): void;
    isModelExist(): void;
}