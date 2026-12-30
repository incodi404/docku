import { getDockuConfig } from "../../../utils/getDockuConfig"
import { DirectoryNode, readDir } from "../../agent-tools/readDir"
import { userInputCli } from "../../cli/input"
import { dockuGraph } from "../../graph/generation/orchestrate"
import { cloudLLMClient, ollamaLLMClient } from "../client"

export const startDocku = async () => {
    try {
        const userReq = userInputCli.userInputGeneratefileCli()

        // checking LLM
        const version: string = await ollamaLLMClient.checkLLMVersion()
        console.log("ℹ️   Local Inference Version: ", version)

        const cloudVersion: string = await cloudLLMClient.checkLLMVersion()
        console.log("ℹ️   Cloud Inference Version: ", cloudVersion)

        // directory tree
        const directoryTree: DirectoryNode | null = await readDir(userReq.projectPath, "", true)
        if (!directoryTree) {
            throw new Error("❌  Directory tree creation has been failed")
        }

        // get DOCKU.md
        const dockuMdFile = await getDockuConfig(directoryTree)
        if (dockuMdFile) {
            console.log("✅  DOCKU.md found")
        } else {
            console.log("ℹ️   DOCKU.md not found")
        }

        const result = await dockuGraph.invoke({
            userRequest: userReq,
            directoryTree: directoryTree,
            dockuMdFile: dockuMdFile
        })

        console.log("✅  Docku has completed its work")

        // console.log(result)
        // console.log(userReq)
    } catch (error) {
        console.error("❌  Error starting Docku: \n", error);
        process.exitCode = 1;
    }
}