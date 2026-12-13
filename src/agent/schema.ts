import { z } from "zod";

// Append new code here
// plan schema
export const AgentPlanSchema = z.object({
    objective: z.string(),
    steps: z.array(
        z.object({
            action: z.string(),
            description: z.string()
        })
    ),
    requireManualConfirmation: z.boolean()
})

export type AgentPlanType = z.infer<typeof AgentPlanSchema>;
