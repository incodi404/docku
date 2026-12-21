import { readDir } from "../../../agent-tools/readDir";
import { toolReadFile } from "../../../agent-tools/readFile";
import { validatePath } from "../../../agent-tools/validatePath";
import { writeDir } from "../../../agent-tools/writeDir";
import { toolWriteFile } from "../../../agent-tools/writeFile";
import { Phases, ToolOutputType } from "../../../generation/schema";
import { DockuState } from "../state";

export const executor = async (state: typeof DockuState.State) => {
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
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `[ERROR] Error writing a file: ${String(error)}`
                    })
                    isAnyErrorOccurred = true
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
                    throw new Error("[ERROR] Error reading a file\n")
                }
            }

            case "writeDir": {
                // ---> parameters
                const path: string = tool.parameters["path"]
                if (path.trim() === "") {
                    throw new Error("[ERROR] Path is required parameters\n")
                }

                // calling the parameter
                try {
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
                    throw new Error("[ERROR] Error writing a dir\n")
                }
            }

            case "readDir": {
                // ---> parameters
                const path: string = tool.parameters["path"]
                if (path.trim() === "" || !validatePath(path)) {
                    throw new Error("[ERROR] Path is required parameters\n")
                }

                // calling the parameter
                try {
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
                    throw new Error("[ERROR] Error reading a dir\n")
                }
            }
        }
    }

    // if (isAnyErrorOccurred) {
    //     nextPhase = "PLANNER"
    // } else {
    //     nextPhase = "GENERATOR"
    // }
    // nextPhase = "END"

    return {
        toolsOutput: toolsOutputArr,
        nextPhase: "END"
    }
}