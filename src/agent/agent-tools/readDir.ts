import { readdir } from "node:fs/promises";
import { validatePath } from "./validatePath";
import { Dirent } from "node:fs";
import { join } from "node:path";

const blacklist = [
    ".git",
    "node_modules",
    ".github"
]

type FileNode = {
    name: string,
    path: string,
    type: "file"
}

export type DirectoryNode = {
    name: string,
    path: string,
    type: "directory"
    children: FileSystemNode[]
}

type FileSystemNode = FileNode | DirectoryNode

export const readDir = async (path: string, filename?: string): Promise<DirectoryNode | null> => {
    // console.log("Path: ", path)
    if (!validatePath(path)) {
        throw new Error("Path is invalid")
    }

    let entries: Dirent[]

    try {
        entries = await readdir(path, { withFileTypes: true })
    } catch (error) {
        return null
    }

    let projectStructure: DirectoryNode = {
        name: filename || path,
        path: (path).replace(/\\/g, "/"),
        type: "directory",
        children: []
    }

    for (let e of entries) {
        if (!blacklist.includes(e.name)) {
            if (e.isDirectory()) {
                const returedDir = await readDir(join(path, e.name), e.name)
                if (returedDir) {
                    projectStructure.children.push(returedDir)
                }
            } else {
                projectStructure.children.push({
                    name: e.name,
                    path: join(path, e.name).replace(/\\/g, "/"),
                    type: "file",
                })
            }
        }
    }

    return projectStructure
}

export const findSpecificFile = (node: DirectoryNode, filename: string): FileSystemNode | null => {
    if (filename.trim() === "") {
        throw new Error("❌  Filename is required")
    }

    let isExist: FileSystemNode | null = null
    if (node.type === "directory") {
        for (let child = 0; child < node.children.length; child++) {
            let childNode = node.children[child]

            if (childNode.type === "directory") {
                isExist = findSpecificFile(childNode, filename)
            } else {
                if (childNode.name === filename) {
                    isExist = childNode
                }
            }

            if (isExist) {
                break
            }
        }
    }

    return isExist
}

export const formatTree = (node: DirectoryNode, prefix: string = "", depth: number = 0): string => {
    let res = prefix + node.name + "\n"
    if (node.type === "directory") {
        for (let child = 0; child < node.children.length; child++) {
            let childNode = node.children[child]
            let isLast = child === node.children.length - 1

            if (childNode.type === "directory") {
                res += formatTree(childNode, prefix + isLast ? "│   ".repeat(depth) + "└──" : "│   ".repeat(depth) + "├──", depth + 1)
            } else {
                res += (isLast ? ("│   ".repeat(depth) + "└──") : ("│   ".repeat(depth) + "├──")) + childNode.name + "\n"
            }
        }
    }

    return res
}

// readDir(process.argv[2], "docku").then(projectStructure => {
//     if (projectStructure) {
//         console.log(findSpecificFile(projectStructure, "executort.ts"))
//     }
// })