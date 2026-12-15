import { readFile } from "node:fs/promises";

export const toolReadFile = async (path: string): Promise<string> => {
    const content = await readFile(path, "utf-8");
    return content
}