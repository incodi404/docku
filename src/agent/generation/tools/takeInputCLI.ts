import { Task, taskSchema } from "../../schema";
import fs from "fs";

export function validateTask(input: string): Task | null {
    try {
        const parsedTask = taskSchema.parse(JSON.parse(input));

        // Check if the file path exists
        const filePath = parsedTask.path;
        if (!fs.existsSync(filePath)) {
            console.error(`File path does not exist: ${filePath}`);
            return null;
        }

        return parsedTask;
    } catch (error) {
        console.error("Error validating task:", error);
        return null;
    }
}