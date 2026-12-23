import { ToolOutputType } from "../agent/generation/schema";

export const toolsOutputPromptGen = (output: ToolOutputType[]): string => {
    let toolsOutputPrompt = "<ToolsOutput>\n"
    for (let tool of output) {
        const formatOutput = `
            Function name: ${tool.functionName}
            Function metadata: ${JSON.stringify(tool.functionMetadata, null, 2)}
            Output: ${tool.content}
            Status: ${tool.status}
            Error: ${tool.error.trim() === "" ? "None" : tool.error}
            \n\n
            `

        toolsOutputPrompt += formatOutput
    }
    toolsOutputPrompt += "</ToolsOutput>"

    return toolsOutputPrompt
}