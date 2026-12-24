import { DirectoryNode, readDir } from "../../agent-tools/readDir"
import { userInputCli } from "../../cli/input"
import { dockuGraph } from "../../graph/generation/orchestrate"
import { cloudLLMClient, ollamaLLMClient } from "../client"

export const startDocku = async () => {
    try {
        const userReq = userInputCli.userInputGeneratefileCli()

        // checking LLM
        const version: string = await ollamaLLMClient.checkLLMVersion()
        console.log("ℹ️  [INFO] Local Inference Version: ", version)

        const cloudVersion: string = await cloudLLMClient.checkLLMVersion()
        console.log("ℹ️  [INFO] Cloud Inference Version: ", cloudVersion)

        // directory tree
        const directoryTree: DirectoryNode | null = await readDir(userReq.projectPath)
        if (!directoryTree) {
            throw new Error("❌ [ERROR] Directory tree creation has been failed")
        }

        const result = await dockuGraph.invoke({
            userRequest: userReq,
            directoryTree: directoryTree
        })

        console.log("✅ Docku has completed its work")

        // console.log(result)
        // console.log(userReq)
    } catch (error) {
        console.error("❌ [ERROR] Error starting Docku: \n", error);
        process.exitCode = 1;
    }
}