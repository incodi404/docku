export const toolRegistry = [
    {
        functionName: "writeFile",
        description: "Write a file to the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file."
                },
                content: {
                    type: "string",
                    description: "Content to write to the file."
                }
            },
            required: ["path", "content"]
        }
    },
    {
        functionName: "readFile",
        description: "Read the contents of a file from the specified",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                }
            },
            required: ["path"]
        }
    },
    {
        functionName: "writeDir",
        description: "Write a directory to the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                }
            }
        }
    },
    {
        functionName: "readDir",
        description: "Read the contents of a directory from the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                },
                recursive: {
                    type: "boolean",
                    description: "Whether to read the directory"
                }
            }
        }
    },
    {
        functionName: "dockerRun",
        description: "Execute docker commands",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Project directory path"
                },
                cmd: {
                    type: "string",
                    description: "Command that will be executed"
                }
            }
        }
    }
]

export const toolRegistryForPlanning = [
    {
        functionName: "readFile",
        description: "Read the contents of a file from the specified",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                }
            },
            required: ["path"]
        }
    },
    {
        functionName: "readDir",
        description: "Read the contents of a directory from the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                },
                recursive: {
                    type: "boolean",
                    description: "Whether to read the directory"
                }
            }
        }
    },
    // {
    //     functionName: "dockerRun",
    //     description: "Execute docker commands",
    //     parameters: {
    //         type: "object",
    //         properties: {
    //             path: {
    //                 type: "string",
    //                 description: "Project directory path"
    //             },
    //             cmd: {
    //                 type: "string",
    //                 description: "Command that will be executed"
    //             }
    //         }
    //     }
    // }
]

export const toolRegistryForGeneration = [
    {
        functionName: "writeFile",
        description: "Write a file to the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file."
                },
                content: {
                    type: "string",
                    description: "Content to write to the file."
                }
            },
            required: ["path", "content"]
        }
    },
    {
        functionName: "writeDir",
        description: "Write a directory to the specified path.",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Absolute or relative path to the file"
                }
            }
        }
    },
    {
        functionName: "dockerRun",
        description: "Execute docker commands",
        parameters: {
            type: "object",
            properties: {
                path: {
                    type: "string",
                    description: "Project directory path"
                },
                cmd: {
                    type: "string",
                    description: "Command that will be executed"
                }
            }
        }
    }
]