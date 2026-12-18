import { Annotation } from "@langchain/langgraph";
import { DockerReqType, DockerResponse, ProjectContextType, RequiredTool } from "../../generation/schema";

export const DockuState = Annotation.Root({
    userRequest: Annotation<DockerReqType>(),
    projectContext: Annotation<ProjectContextType>(),
    toolsOutput: Annotation<{
        functionName: string,
        content: string
    }>(),

    // raw response 
    llmResponse: Annotation<{
        layer: string,
        response: DockerResponse
    }>(),

    // extracted
    planningResponse: Annotation<{
        requiredTools: RequiredTool[],
    }>(),
    generationResponse: Annotation<{
        dockerfile: string,
        composeFile: string,
    }>(),

    // tool
    directoryTree: Annotation<object>(),

    errors: Annotation<string[]>({
        reducer: (current, update) => [
            ...current,
            ...update
        ],
        default: () => []
    })
})