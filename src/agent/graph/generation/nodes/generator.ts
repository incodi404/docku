import { DockuState } from "../state"

export const generator = (state: typeof DockuState) => {
    try {

    } catch (error) {
        throw new Error(`[ERROR] Error occurend in generator node: ${error}\n`)
    }

    return {
        errors: []
    }
}