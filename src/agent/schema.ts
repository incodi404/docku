import { z } from "zod"

export const AgentPlanSchema = z.object({
    objecctive: z.string(),
    steps: z.array(
        z.object({
            action: z.string(),
            description: z.string()
        })
    ),
    requireManualConfirmation: z.boolean()
})

export type AgentPlanType = z.infer<typeof AgentPlanSchema>