import { DockuState } from "../state";

export const executor = (state: typeof DockuState.State) => {
    console.log("Executor node is running")
    console.log(state)

    return {
        errors: []
    }
}