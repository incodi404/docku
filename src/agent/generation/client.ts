import { API_URL } from "../../constant";
import { OllamaClient } from "../../llm/client";

// ---> Initializing LLM
export const llmClient = new OllamaClient(API_URL)
