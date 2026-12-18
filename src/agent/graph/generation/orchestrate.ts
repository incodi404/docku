import { END, START, StateGraph } from "@langchain/langgraph";
import { DockuState } from "./state";
import { planner } from "./nodes/planner";
import { executor } from "./nodes/executor";

const builder = new StateGraph(DockuState)

// wiring up everything
builder
    .addNode("planner", planner)
    .addNode("executor", executor)

    .addEdge(START, "planner")
    .addEdge("planner", "executor")
    .addEdge("executor", END)

export const dockuGraph = builder.compile()