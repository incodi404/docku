import { userInputCli } from "../../cli/input"
import { dockuGraph } from "../../graph/generation/orchestrate"
import { llmClient } from "../client"

export const startDocku = async () => {
    try {
        const userReq = userInputCli.userInputGeneratefileCli()

        // checking LLM
        const version: string = await llmClient.checkLLMVersion()
        console.log("[INFO] Inference Version: ", version)

        const result = await dockuGraph.invoke({
            userRequest: userReq
        })

        // console.log(result)
        // console.log(userReq)
    } catch (error) {
        console.error("[ERROR] Error starting Docku: \n", error);
        process.exitCode = 1;
    }
}