export const getLastNLines = (output: string): string => {
    return output
        .split("\n")
        .slice(-50) // 50 lines
        .join("\n")
}