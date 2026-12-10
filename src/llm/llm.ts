import { LLM_Version, Models_List } from "./types.js";

class LLM_Interact {
    private llm_url: string;
    private model: string;
    private req_timeout: number;
    private max_retry: number;

    constructor(llm_url: string, model: string, req_timeout: number, max_retry: number) {
        this.llm_url = llm_url || "";
        this.model = model;
        this.req_timeout = req_timeout;
        this.max_retry = max_retry;
    }

    async check_llm_version(): Promise<string> {
        try {
            const res = await fetch(`${this.llm_url}/api/version`, {
                signal: AbortSignal.timeout(this.req_timeout)
            })
            if (!res.ok) {
                throw new Error(`HTTP Error: ${res.status}`);
            }

            const version: LLM_Version = await res.json();
            return version.version;

        } catch (error) {
            throw new Error(`[ERROR] Ollama is not running. Failed to fetch the version: ${String(error)}`)
        }
    }

    async is_model_exist(): Promise<boolean> {
        try {
            const res = await fetch(`${this.llm_url}/api/tags`, {
                signal: AbortSignal.timeout(this.req_timeout)
            })
            if (!res.ok) {
                throw new Error(`HTTP Error: ${res.status}`);
            }

            const models: Models_List = await res.json()
            let is_existed = false
            models.models.forEach(mod => {
                if (mod.name === this.model) {
                    is_existed = true
                }
            })

            return is_existed
        } catch (error) {
            throw new Error(`[ERROR] Failed to fetch models: ${String(error)}`)
        }
    }
}

export default LLM_Interact