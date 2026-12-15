import { mkdir } from "node:fs/promises"

export const writeDir = async (path: string) => {
    await mkdir(path, { recursive: true })
}