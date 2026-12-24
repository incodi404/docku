import { configDotenv } from "dotenv";
import { GroqClient, OllamaClient } from "../../llm/client";

// ---> Initializing LLM
export const ollamaLLMClient = new OllamaClient()

configDotenv({ path: "./.env" });

const apiKey = process?.env?.GROQ_API_KEY || ""
if (!apiKey) {
    throw new Error("❌ [ERROR] API Key not found")
}

export const cloudLLMClient = new GroqClient(apiKey)
