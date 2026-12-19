import { toolWriteFile } from "../../../agent-tools/writeFile";
import { ToolOutputType } from "../../../generation/schema";
import { DockuState } from "../state";

export const executor = (state: typeof DockuState.State) => {
    console.log("Executor node is running")
    // console.log(JSON.stringify(state, null, 2))

    const requiredTools = state.requiredTools
    if (requiredTools.length === 0) {
        return {
            errors: ["No tools are defined to call"]
        }
    }

    const totalTools = requiredTools.length

    // output
    let toolsOutputArr: ToolOutputType[] = [] // only those output that are required like reading some files etc.

    for (let i = 0; i < totalTools; i++) {
        const tool = requiredTools[i]

        switch (tool.functionName) {
            case "writeFile": {
                // ---> parameters
                const path: string = tool.parameters["path"]
                const content: string = tool.parameters["content"]

                if (path.trim() === "" || content.trim() === "") {
                    throw new Error("[ERROR] Path and content are required parameters\n")
                }

                // calling the parameter
                try {
                    toolWriteFile(path, content)
                } catch (error) {
                    throw new Error("[ERROR] Error writing a file\n")
                }
            }

            case "readFile": {

            }
        }
    }

    return {
        errors: []
    }
}