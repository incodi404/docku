import fs from "fs"

export function validatePath(path: string): boolean {
    try {
        // Check if the file path exists
        const filePath = path;
        if (!fs.existsSync(filePath)) {
            return false;
        }

        return true;
    } catch (error) {
        return false;
    }
}