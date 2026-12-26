import { RequiredTool } from "../generation/schema";
import { getToolRegistryValidator, Tool } from "../generation/tool-registry";
import { responseValidator } from "./response.validator";

export const toolValidator = (
    requiredTools: RequiredTool[],
    toolRegistry: Tool[]
): { status: boolean, message: string } => {

    // cheecking tool registry
    if (toolRegistry.length === 0) {
        throw new Error("❌  Tool registry is required in toolValidator()")
    }

    if (requiredTools.length === 0) {
        return {
            status: false,
            message: "No tools are called. Call at least 1 tool from <ToolRegistry> to execute any action."
        }
    }

    // generate validator object
    const toolValidatorObj = getToolRegistryValidator(toolRegistry)
    let combinedErrors: string = "" // errors as prompt

    // validating
    for (let tool of requiredTools) {
        // check if the tool exists
        let existedTool = null;

        existedTool = toolValidatorObj[tool.functionName]
        // Check if validator exists
        if (!existedTool) {
            combinedErrors +=
                `- Function: ${tool.functionName}, Message: Function does not exist in tool registry\n`;

            continue;
        }

        // validating tool
        const validationResult = existedTool.safeParse(tool.parameters)
        if (!validationResult.success) {
            validationResult.error.issues.map(issue => {
                combinedErrors += `- Parameter: ${issue.path}, Function: ${tool.functionName}, Message: ${issue.message}`
            })
        }
    }

    if (combinedErrors.length > 0) {
        return {
            status: false,
            message: combinedErrors
        }
    }

    return {
        status: true,
        message: "Validated"
    }
}

