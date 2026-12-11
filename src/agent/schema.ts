import { z } from "zod";

// Define the Task type
export type Task = {
    id: string;
    name: string;
    description: string;
    path: string;
};

// Define the Task schema using zod.create
export const taskSchema = z.object({
    id: z.string(),
    name: z.string(),
    description: z.string(),
    path: z.string().min(1, "Path must be at least one character long").refine(path => {
        const isAbsolute = path.startsWith("/");
        const isRelative = !isAbsolute;
        const isFile = path.includes("."); // Check for file extension

        if (isAbsolute) {
            // Validate absolute path
            return /^[a-zA-Z0-9_\-/\\]+$/u.test(path);
        }

        if (isRelative) {
            // Validate relative path
            return /^[a-zA-Z0-9_\-/\\]+$/u.test(path);
        }

        // If path is neither absolute nor relative, it's not valid
        return false;
    }, "Path must be either absolute or relative with a file extension"),
});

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
