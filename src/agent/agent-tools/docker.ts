import { spawn } from "child_process"
import { validatePath } from "./validatePath"
import { DockerExecutionOutputType } from "../generation/schema"

export const dockerRun = (cmd: string, path: string): Promise<DockerExecutionOutputType> => {
    return new Promise((resolve, reject) => {
        let cmdArr = cmd.split(" ")

        if (cmdArr[0] !== "docker") {
            return reject(new Error("❌ [ERROR] Only docker command is allowed to run\n"))
        }
        if (!validatePath(path)) {
            return reject(new Error("❌ [ERROR] Path is invalid"))
        }

        // remove "docker" from the command
        cmdArr = cmdArr.slice(1)

        // outputs
        let executionOutput: DockerExecutionOutputType = {
            command: cmd,
            exitCode: null,
            stderr: "",
            stdout: "",
            path: path,
            processErr: ""
        }

        // spawn
        const execution = spawn("docker", cmdArr, {
            cwd: path,
            shell: false
        })

        execution.stdout.on("data", (data) => {
            executionOutput.stdout += `[STDOUT]: ${data}\n`
            console.log(`[DOCKER]: ${data}`);
        });

        execution.stderr.on("data", (data) => {
            executionOutput.stdout += `[STDERR]: ${data}\n`
            console.error(`[DOCKER ERROR]: ${data}`);
        });

        execution.on("close", (code) => {
            executionOutput.exitCode = code
            console.log("[DOCKER] Docker process exited with code:", code);
            resolve(executionOutput)
        });

        execution.on("error", (error) => {
            executionOutput.processErr += `[PROCESS ERR] Failed to start Docker: ${error}`
            console.error("[PROCESS ERR] Failed to start Docker:", error);
            resolve(executionOutput)
        });

        return executionOutput
    })
}

// dockerRun("docker compose up -d", `F:/testypi`).then(data => console.log(data)).catch(err => console.log("Error: ", err))