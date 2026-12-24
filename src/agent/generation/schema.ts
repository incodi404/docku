import z from "zod";
import { RequiredFieldsInResponse } from "./types";

export const ollamaDockerResSchema = (
    required: RequiredFieldsInResponse
) => {
    return {
        type: "object",
        properties: {
            reqType: {
                type: "string",
                enum: ["build", "error"],
                description: "Request type",
            },
            dockerfile: {
                type: "string",
                description: "Dockerfile content",
            },
            dockerCompose: {
                type: "string",
                description: "Docker Compose content",
            },
            commands: {
                type: "array",
                items: {
                    type: "string",
                },
                description: "Build commands",
            },
            requiredToolsToCall: {
                type: "array",
                items: {
                    functionName: "string",
                    description: "string",
                    parameters: {
                        type: "object",
                    },
                },
                description: "Read tool-registry and return required tools to call with appropriate parameters",
            },
            explanation: {
                type: "string",
            },
            warnings: {
                type: "array",
                items: {
                    type: "string",
                },
            },
        },
        required: [...required, "explanation", "warnings"],
        additionalProperties: false,
    };
};

// this is for groq
export const groqDockerResSchema = (
    required: RequiredFieldsInResponse
) => {
    return {
        type: "json_schema" as const,
        json_schema: {
            name: "docker_response",
            strict: false,
            schema: {
                type: "object",
                properties: {
                    reqType: {
                        type: "string",
                        enum: ["build", "error"],
                        description: "Request type",
                    },
                    dockerfile: {
                        type: "string",
                    },
                    dockerCompose: {
                        type: "string",
                    },
                    commands: {
                        type: "array",
                        items: {
                            type: "string",
                        },
                    },
                    requiredToolsToCall: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                functionName: {
                                    type: "string",
                                },
                                parameters: {
                                    type: "object",
                                    additionalProperties: true,
                                },
                            },
                            required: [
                                "functionName",
                                "parameters",
                            ],
                            additionalProperties: false,
                        },
                        description:
                            "Read the tool registry and return required tools with appropriate parameters.",
                    },
                    warnings: {
                        type: "array",
                        items: {
                            type: "string",
                        },
                    },
                },
                required: [
                    ...required,
                    "warnings",
                ],
                additionalProperties: false,
            },
        },
    };
};

export type RequiredTool = {
    functionName: string;
    description: string;
    parameters: Record<string, string>
};

export type RequestType = "build" | "error";

export type DockerResponse = {
    reqType?: RequestType;
    dockerfile?: string;
    dockerCompose?: string;
    commands?: string[];
    requiredToolsToCall?: RequiredTool[];
    explanation: string;
    warnings: string[];
};

export const UserReqZSchema = z.object({
    projectPath: z.string(),
    projectType: z.enum([
        "node",
        "golang",
    ]),
    requirements: z.object({
        dockerfile: z.boolean(),
        dockerCompose: z.boolean(),
    }),
});
export type DockerReqType = z.infer<typeof UserReqZSchema>;

export const ProjectContextZSchema = z.object({
    reqType: z.enum(["build", "error"]),
    projectMetadata: z.object({
        jsMetadata: z.array(
            z.object({
                filenmae: z.string(),
                fileData: z.object(),
            })
        ).optional(),
        goMetadata: z.array(
            z.object({
                filenmae: z.string(),
                fileData: z.object(),
            })
        ).optional(),
    }),
    dirStructure: z.array(z.string()),
    env: z.array(z.string()),
});
export type ProjectContextType = z.infer<typeof ProjectContextZSchema>;

export type ToolOutputType = {
    functionName: string,
    functionMetadata: Record<string, any>,
    content: string,
    status: "SUCCESS" | "FAILED",
    error: string
}

export type Phases = "START" | "EXECUTOR" | "PLANNER" | "GENERATOR" | "END"

export type LLMResponseType = {
    layer: string,
    response: DockerResponse
}

export type DockerExecutionOutputType = {
    command: string,
    exitCode: number | null,
    stdout: string;
    stderr: string;
    path: string;
    processErr: string
}