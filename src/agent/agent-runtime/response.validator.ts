import { DockerResponse } from "../generation/schema";

export const responseValidator = (llmContent: DockerResponse): { status: boolean, message: string } => {
    // because we only need tools to go further
    const requiredToolsToCall = llmContent.requiredToolsToCall

    if (requiredToolsToCall?.length === 0) {
        return {
            status: false,
            message: "No tools are called. Call at least 1 tool from <ToolRegistry> to execute any action."
        }
    }

    return {
        status: true,
        message: "Validated"
    }
}