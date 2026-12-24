import { dockerRun } from "../../../agent-tools/docker";
import { readDir } from "../../../agent-tools/readDir";
import { toolReadFile } from "../../../agent-tools/readFile";
import { validatePath } from "../../../agent-tools/validatePath";
import { writeDir } from "../../../agent-tools/writeDir";
import { toolWriteFile } from "../../../agent-tools/writeFile";
import { DockerExecutionOutputType, Phases, ToolOutputType } from "../../../generation/schema";
import { DockuState } from "../state";

export const executor = async (state: typeof DockuState.State) => {
    console.log("ℹ️  [INFO] Executor node is started.")
    let nextPhase: Phases = "GENERATOR";

    const requiredTools = state.requiredTools
    if (requiredTools.length === 0) {
        return {
            errors: ["No tools are defined to call"]
        }
    }

    const totalTools = requiredTools.length
    let isAnyErrorOccurred: boolean = false
    let retryCounter: number = state.retryCounter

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
                        throw new Error("❌ [ERROR] Path and content are required parameters\n")
                    }

                    console.log("ℹ️  [INFO] Writing a file at ", path)

                    await toolWriteFile(path, content)
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `❌ [ERROR] Error writing a file: ${String(error)}`
                    })
                    throw new Error(`❌ [ERROR] Error writing a file: ${error}\n`)
                }

                break
            }

            case "readFile": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "" || !validatePath(path)) {
                        throw new Error("❌ [ERROR] Path is required parameters\n")
                    }

                    console.log("ℹ️  [INFO] Reading a file at ", path)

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
                        error: `❌ [ERROR] Error reading a file: ${String(error)}`
                    })
                    throw new Error(`❌ [ERROR] Error reading a file: ${error}\n`)
                }

                break
            }

            case "writeDir": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "") {
                        throw new Error("❌ [ERROR] Path is required parameters\n")
                    }

                    console.log("ℹ️  [INFO] Writing a dir at ", path)

                    await writeDir(path)
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `❌ [ERROR] Error write a dir: ${String(error)}`
                    })
                    throw new Error(`❌ [ERROR] Error writing a dir: ${error}\n`)
                }

                break
            }

            case "readDir": {
                // calling the parameter
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "" || !validatePath(path)) {
                        throw new Error("❌ [ERROR] Path is required parameter\n")
                    }

                    console.log("ℹ️  [INFO] Reading a dir at ", path)

                    const dirContent = await readDir(path)
                    toolsOutputArr.push({
                        content: JSON.stringify(dirContent, null, 2),
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "SUCCESS",
                        error: ""
                    })

                    nextPhase = "END"
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `❌ [ERROR] Error reading a dir: ${String(error)}`
                    })
                    throw new Error(`❌ [ERROR] Error reading a dir: ${error}\n`)
                }

                break
            }

            case "dockerRun": {
                try {
                    // ---> parameters
                    const path: string = tool.parameters["path"]
                    if (path.trim() === "" || !validatePath(path)) {
                        throw new Error("❌ [ERROR] Path is required parameter\n")
                    }

                    const cmd: string = tool.parameters["cmd"]
                    if (path.trim() === "") {
                        throw new Error("❌ [ERROR] Command is required\n")
                    }

                    console.log("ℹ️  [INFO] Executing docker: ", cmd)

                    const executionOutput: DockerExecutionOutputType = await dockerRun(cmd, path)
                    const isErrored = executionOutput.exitCode === null || executionOutput.exitCode > 0 ? true : false
                    toolsOutputArr.push({
                        content: JSON.stringify(executionOutput, null, 2),
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: isErrored ? "FAILED" : "SUCCESS",
                        error: executionOutput.stderr + "\n\n" + executionOutput.stdout + "\n\n" + executionOutput.processErr
                    })

                    // selecting next phase
                    if (isErrored) {
                        nextPhase = "PLANNER"
                        retryCounter += 1

                        console.log("❌ [ERROR] Docker execution is failed")
                        console.log("ℹ️  [INFO] Retrying: ", retryCounter)
                    } else {
                        nextPhase = "END"
                        console.log("✅ [ERROR] Docker execution is successful")
                    }

                    isAnyErrorOccurred = isErrored
                } catch (error) {
                    toolsOutputArr.push({
                        content: "",
                        functionMetadata: tool.parameters,
                        functionName: tool.functionName,
                        status: "FAILED",
                        error: `❌ [ERROR] Error running a docker: ${String(error)}`
                    })
                    throw new Error(`❌ [ERROR] Error running a docker: ${error}\n`)
                }

                break
            }
        }
    }

    console.log("✅ [INFO] Executor node is done.")

    return {
        toolsOutput: toolsOutputArr,
        nextPhase: nextPhase,
        isErrorOccurredAtExecution: isAnyErrorOccurred,
        retryCounter: retryCounter
    }
}