import { toolReadFile } from "../../../agent-tools/readFile";
import { validatePath } from "../../../agent-tools/validatePath";
import { toolWriteFile } from "../../../agent-tools/writeFile";
import { ToolOutputType } from "../../../generation/schema";
import { DockuState } from "../state";

export const executor = async (state: typeof DockuState.State) => {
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
                    await toolWriteFile(path, content)
                } catch (error) {
                    throw new Error("[ERROR] Error writing a file\n")
                }
            }

            case "readFile": {
                // ---> parameters
                const path: string = tool.parameters["path"]
                if (path.trim() === "" || !validatePath(path)) {
                    throw new Error("[ERROR] Path is required parameters\n")
                }

                // calling the parameter
                try {
                    const fileContent = await toolReadFile(path)
                    toolsOutputArr.push({
                        content: fileContent,
                        functionMetadata: {
                            parameters: tool.parameters
                        },
                        functionName: tool.functionName
                    })
                } catch (error) {
                    throw new Error("[ERROR] Error reading a file\n")
                }
            }

            case "": { }
        }
    }

    return {
        errors: []
    }
}