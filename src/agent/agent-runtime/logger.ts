import { toolWriteFile } from "../agent-tools/writeFile"

export const logger = async (content: string) => {
    const timestamp = new Date()
        .toISOString()
        .replace(/T/, "_")
        .replace(/:/g, "-")
        .replace(/\..+/, "");

    await toolWriteFile(
        `${process.cwd()}/logs/docku_${timestamp}.log`,
        content
    );
}