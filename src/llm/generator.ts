import z from "zod";
import { LLMClient } from "./interfaces.js";
import { RequiredFieldsInResponse } from "../agent/generation/types.js";

interface GenerateOptions {
    systemPrompt: string;
    userPrompt?: string;
    model: string;
    maxRetries: number;
    timeoutMs: number;
    requiredFieldsInResponse: RequiredFieldsInResponse;
}

export async function generateAgentData<T>(
    client: LLMClient,
    schema: z.ZodType<T>,
    options: GenerateOptions
): Promise<T> {
    if (options.systemPrompt.trim() === "" && options.systemPrompt.trim() === "") {
        throw new Error("[ERROR] System prompt or user prompt, at least one prompt is required")
    }

    const maxRetries = options.maxRetries === 0 ? 5 : options.maxRetries
    const timeoutMs = options.timeoutMs === 0 ? 60 : options.timeoutMs

    // retrying
    for (let i = 0; i < maxRetries; i++) {
        try {
            const signal = AbortSignal.timeout(timeoutMs)

            // send generation req
            const res = await client.generate({
                model: options.model,
                signal: signal,
                systemPrompt: options.systemPrompt,
                userPrompt: options.userPrompt,
                temperature: 0.2,
                requiredFieldsInResponse: options.requiredFieldsInResponse,
            })

            const output = res.content
            if (output.trim() === "") {
                throw new Error("[ERROR] LLM output generation has been failed")
            }

            // parse the generation
            let parsedContent: unknown;
            try {
                parsedContent = JSON.parse(output)
            } catch (error) {
                throw new Error("[ERROR] LLM generated output parsing has been failed")
            }

            // validate parsed output
            const validatedOutput = schema.safeParse(parsedContent)
            if (!validatedOutput.success) {
                throw new Error(`[ERROR] Output validation is failed: ${validatedOutput.error}`)
            }

            return validatedOutput.data
        } catch (error) {
            // circuit break
            if (i >= maxRetries) {
                throw new Error("[ERROR] Failed to generate valid output agent")
            }

            // exponential backoff
            const delay = Math.min(1000 * 2 ** (i), 8000) // max waiting time: 8s

            await new Promise(resolve => setTimeout(resolve, delay))
        }
    }

    throw new Error("Generation failed unexpectedly")
}