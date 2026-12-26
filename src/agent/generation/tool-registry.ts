// for LLM
import { z } from "zod"
import { RequiredTool } from "./schema"

export type Tool = {
    functionName: string,
    description: string,
    parameters: {
        type: string,
        properties: Record<string, {
            type: string,
            description: string
        }>,
        required: string[]
    }
}

export const toolRegistry: Tool[] = [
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
            },
            required: ["path"]
        },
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
                }
            },
            required: ["path"]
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
            },
            required: ["path", "cmd"]
        }
    }
]

export const toolRegistryForPlanning: Tool[] = [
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
                }
            },
            required: ["path"]
        }
    },
]

export const toolRegistryForGeneration: Tool[] = [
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
            },
            required: ["path"]
        },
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
            },
            required: ["path", "cmd"]
        }
    }
]

// validator
export const getToolRegistryValidator = (toolRegistry: Tool[]): Record<string, z.ZodType> => {
    let registryObj: Record<string, z.ZodType> = {}

    for (let tool of toolRegistry) {
        const name = tool.functionName
        const shape: Record<string, z.ZodType> = {};

        for (const [key, value] of Object.entries(tool.parameters.properties)) {
            let fieldSchema: z.ZodType;

            switch (value.type) {
                case "string":
                    fieldSchema = z.string().min(1, "This field is required");
                    break;

                case "number":
                    fieldSchema = z.number();
                    break;

                case "boolean":
                    fieldSchema = z.boolean();
                    break;

                default:
                    fieldSchema = z.unknown();
            }

            if (!tool.parameters.required.includes(key)) {
                fieldSchema = fieldSchema.optional();
            }

            shape[key] = fieldSchema;
        }

        registryObj[name] = z.object(shape).strict();
    }

    return registryObj
}