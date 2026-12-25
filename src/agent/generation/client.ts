import { configDotenv } from "dotenv";
import { GroqClient, OllamaClient, UniversalRateLimiter } from "../../llm/client";

// ---> Initializing LLM
export const ollamaLLMClient = new OllamaClient()

configDotenv({ path: "./.env" });

const apiKey = process?.env?.GROQ_API_KEY || ""
if (!apiKey) {
    throw new Error("❌  API Key not found")
}

export const cloudLLMClient = new GroqClient(apiKey)

// ---> Initializing rate limitter
export const cloudRateLimitter = new UniversalRateLimiter(8)