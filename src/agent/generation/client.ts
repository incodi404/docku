import { API_URL, GROQ_API_KEY } from "../../constant";
import { GroqClient, OllamaClient } from "../../llm/client";

// ---> Initializing LLM
export const ollamaLLMClient = new OllamaClient()
export const cloudLLMClient = new GroqClient(GROQ_API_KEY)
