import { readDir } from "../../../agent-tools/readDir";
import { toolReadFile } from "../../../agent-tools/readFile";
import { validatePath } from "../../../agent-tools/validatePath";
import { writeDir } from "../../../agent-tools/writeDir";
import { toolWriteFile } from "../../../agent-tools/writeFile";
import { Phases, ToolOutputType } from "../../../generation/schema";
import { DockuState } from "../state";

export const executor = async (state: typeof DockuState.State) => {
    console.log("[INFO] Executor node is started...")
    let nextPhase: Phases;

    const requiredTools = state.requiredTools
    if (requiredTools.length === 0) {
        return {
            errors: ["No tools are defined to call"]
        }
    }

    const totalTools = requiredTools.length
    let isAnyErrorOccurred: boolean = false

    // output
    let toolsOutputArr: ToolOutputType[] = [] // only those output that are required like reading some files etc.

    for (let i = 0; i < totalTools; i++) {
        const tool = requiredTools[i]

        switch (tool.functionName) {
            case "writeFile": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    const content: string = tool.parameters["content"]
                    if (path.trim() === "" || content.trim() === "") {
                        throw new Error("[ERROR] Path and content are required parameters\n")
                    }

                    await toolWriteFile(path, content)
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `[ERROR] Error writing a file: ${String(error)}`
                    })
                    isAnyErrorOccurred = true
                    throw new Error(`[ERROR] Error writing a file: ${error}\n`)
                }

                break
            }

            case "readFile": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "" || !validatePath(path)) {
                        throw new Error("[ERROR] Path is required parameters\n")
                    }

                    const fileContent = await toolReadFile(path)
                    toolsOutputArr.push({
                        content: fileContent,
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "SUCCESS",
                        error: ""
                    })
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `[ERROR] Error reading a file: ${String(error)}`
                    })
                    isAnyErrorOccurred = true
                    throw new Error(`[ERROR] Error reading a file: ${error}\n`)
                }

                break
            }

            case "writeDir": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "") {
                        throw new Error("[ERROR] Path is required parameters\n")
                    }

                    await writeDir(path)
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `[ERROR] Error write a dir: ${String(error)}`
                    })
                    isAnyErrorOccurred = true
                    throw new Error(`[ERROR] Error writing a dir: ${error}\n`)
                }

                break
            }

            case "readDir": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "" || !validatePath(path)) {
                        throw new Error("[ERROR] Path is required parameters\n")
                    }

                    const dirContent = await readDir(path)
                    toolsOutputArr.push({
                        content: JSON.stringify(dirContent, null, 2),
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "SUCCESS",
                        error: ""
                    })
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `[ERROR] Error reading a dir: ${String(error)}`
                    })
                    isAnyErrorOccurred = true
                    throw new Error(`[ERROR] Error reading a dir: ${error}\n`)
                }

                break
            }
        }
    }

    // if (isAnyErrorOccurred) {
    //     nextPhase = "PLANNER"
    // } else {
    //     nextPhase = "GENERATOR"
    // }
    // nextPhase = "END"

    console.log("[INFO] Executor node is done...")

    return {
        toolsOutput: toolsOutputArr,
    }
}