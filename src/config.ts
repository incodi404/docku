/**
 * LLM Provider Endpoints
 *
 * Base URLs for the supported LLM providers.
 * These endpoints are used by the LLM client to send inference requests.
 */
export const API_URL: string = "http://localhost:11434";
export const GROQ_API_URL: string = "https://api.groq.com/openai/v1";

/**
 * LLM Model Configuration
 *
 * Defines the models used by Docku for different inference tasks.
 * Each provider can use a different model depending on the task's
 * complexity, performance requirements, and resource availability.
 */
export const OLLAMA_MODEL: string = "qwen3.5:4b";
export const GROQ_MODEL: string = "qwen/qwen3.8-27b";

/**
 * Maximum Orchestrator Retry Attempts
 *
 * Defines the maximum number of retry attempts performed by the
 * LangGraph orchestration layer when a node execution fails.
 *
 * This helps recover from transient execution failures without
 * immediately terminating the agent workflow.
 */
export const MAX_RETRY_LOOP: number = 5;

/**
 * Maximum LLM Response Validation Attempts
 *
 * Defines the maximum number of attempts allowed when an LLM
 * response fails schema or structural validation.
 *
 * On validation failure, the agent can retry the inference request,
 * allowing the LLM to correct its response before the workflow
 * proceeds or reports a failure.
 */
export const MAX_RETRY_ON_VALIDATION_FAILURE: number = 5;


/**
 * Node-Level LLM Provider Configuration
 *
 * Defines which LLM provider is used by each agent node.
 *
 * Providers can be configured independently based on task complexity,
 * response quality, inference speed, and resource requirements.
 *
 * Supported providers:
 * - OLLAMA: Runs models locally through the Ollama API.
 * - GROQ: Uses remotely hosted models through the Groq API.
 *
 * Change these values to switch the LLM provider for a specific node
 * without modifying the node's implementation.
 */
export const PLANNER_NODE_LLM: "OLLAMA" | "GROQ" = "GROQ";
export const GENERATOR_NODE_LLM: "OLLAMA" | "GROQ" = "GROQ";

/**
 * Directories excluded from recursive project scanning by default.
 *
 * This prevents unnecessary filesystem traversal and reduces the amount
 * of project context passed to the LLM.
 *
 * Blacklisted directories are still represented in the project structure.
 * If additional context is required, the LLM can explicitly request their
 * contents through the available filesystem tools.
 */
export const BLACKLIST_DIRECTORIES_FROM_READ: string[] = [
    // backend folders
    "tmp",
    "utils",
    "controllers",
    "routes",
    "class",
    "middlewares",
    "models",
    "templates",

    // frontend folders
    "frontend/src/app",
    "frontend/src/assets",
    "frontend/src/components",
    "frontend/src/data",
    "frontend/src/lib",
    "frontend/src/redux",
]