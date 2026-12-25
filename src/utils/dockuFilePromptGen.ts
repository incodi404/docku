export const dockuFilePromptGen = (dockuMd: string): string => {
    return `
    <DOCKU.md>
    ${dockuMd}
    </DOCKU.md>
    `
}