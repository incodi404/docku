import { DirectoryNode, findSpecificFile } from "../agent/agent-tools/readDir";
import { toolReadFile } from "../agent/agent-tools/readFile";

export const getDockuConfig = async (dirNode: DirectoryNode): Promise<string | null> => {
    const dockuMd = findSpecificFile(dirNode, "DOCKU.md")
    if (!dockuMd) return null

    const getFile = await toolReadFile(dockuMd.path)
    return getFile
}