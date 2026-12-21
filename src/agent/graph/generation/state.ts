import { Annotation } from "@langchain/langgraph";
import { DockerReqType, DockerResponse, Phases, ProjectContextType, RequiredTool, ToolOutputType } from "../../generation/schema";
import { DirectoryNode } from "../../agent-tools/readDir";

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
    directoryTree: Annotation<DirectoryNode>(),
    toolsOutput: Annotation<ToolOutputType[]>(),

    // next phase
    nextPhase: Annotation<Phases>(),
    currentPhase: Annotation<Phases>(),

    errors: Annotation<string[]>({
        reducer: (current, update) => [
            ...current,
            ...update
        ],
        default: () => []
    }),

    status: Annotation<"COMPLETED" | "PENDING">()
})

/**
 * Executor - planner
 * planner - executor
 * executor - S(generator) | F(planner)
 * executor - END
 */