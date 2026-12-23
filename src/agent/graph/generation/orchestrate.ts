import { END, START, StateGraph } from "@langchain/langgraph";
import { DockuState } from "./state";
import { planner } from "./nodes/planner";
import { executor } from "./nodes/executor";
import { generator } from "./nodes/generator";

const builder = new StateGraph(DockuState)

// wiring up everything
builder
    .addNode("planner", planner)
    .addNode("executor", executor)
    .addNode("generator", generator)

    .addEdge(START, "planner")
    .addEdge("planner", "executor")
    .addConditionalEdges("executor", (state) => {
        console.log(state.nextPhase)
        if (state.nextPhase === "GENERATOR") return "generator";
        if (state.nextPhase === "END") return END;
        return "planner";
    })
    .addEdge("generator", "executor")

// .addEdge(START, "planner")
// .addEdge("planner", "executor")
// .addEdge("executor", "generator")
// .addEdge("generator", END)

export const dockuGraph = builder.compile()