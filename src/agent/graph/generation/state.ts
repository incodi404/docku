import { Annotation } from "@langchain/langgraph";
import { DockerReqType, DockerResponse, LLMResponseType, Phases, ProjectContextType, RequiredTool, ToolOutputType } from "../../generation/schema";
import { DirectoryNode } from "../../agent-tools/readDir";

export const DockuState = Annotation.Root({
    userRequest: Annotation<DockerReqType>(),

    // raw response 
    llmResponse: Annotation<LLMResponseType[]>({
        reducer: (current, update) => [
            ...current,
            ...update
        ],
        default: () => [],
    }),

    // extracted
    requiredTools: Annotation<RequiredTool[]>(),
    generationResponse: Annotation<{
        dockerfile: string,
        composeFile: string,
    }>(),

    // tool
    directoryTree: Annotation<DirectoryNode>(),
    toolsOutput: Annotation<ToolOutputType[]>({
        value: (_, update) => update,
        default: () => []
    }),

    // DOCKU.md
    dockuMdFile: Annotation<string | null>(),

    // error
    isErrorOccurredAtExecution: Annotation<boolean>({
        value: (_, update) => update,
        default: () => false
    }),

    // retry
    totalRetry: Annotation<number>({
        value: (_, update) => update,
        default: () => 0
    }),
    retryCounter: Annotation<number>({
        value: (_, update) => update,
        default: () => 0
    }),

    // next phase for executor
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