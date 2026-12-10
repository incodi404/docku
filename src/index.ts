import { API_URL, MAX_RETRY, MODEL, REQ_TIMEOUT } from "./constant";
import LLM_Interact from "./llm/llm";

const llm_interact = new LLM_Interact(
    API_URL, MODEL, REQ_TIMEOUT, MAX_RETRY
)

async function main() {
    // inital checking
    try {
        // getting LLM version
        const version = await llm_interact.check_llm_version()
        console.log("Version: ", version)

        // checking if model existed
        const is_model_exist = await llm_interact.is_model_exist()
        console.log(`Model: ${MODEL} ${is_model_exist ? "(Found)" : "(Not Found)"}`)
    } catch (error) {
        console.log(error)
        return
    }
}

main()