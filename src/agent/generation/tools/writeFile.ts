import { writeFile } from "node:fs/promises"

export const toolWriteFile = async (path: string, content: string) => {
    await writeFile(path, content, "utf-8");
}