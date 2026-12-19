import { Annotation } from "@langchain/langgraph";
import { DockerReqType, DockerResponse, ProjectContextType, RequiredTool, ToolOutputType } from "../../generation/schema";

export const DockuState = Annotation.Root({
    userRequest: Annotation<DockerReqType>(),

    // raw response 
    llmResponse: Annotation<{
        layer: string,
        response: DockerResponse
    }>(),

    // extracted
    requiredTools: Annotation<RequiredTool[]>(),
    generationResponse: Annotation<{
        dockerfile: string,
        composeFile: string,
    }>(),

    // tool
    directoryTree: Annotation<object>(),
    toolsOutput: Annotation<ToolOutputType[]>(),

    errors: Annotation<string[]>({
        reducer: (current, update) => [
            ...current,
            ...update
        ],
        default: () => []
    })
})