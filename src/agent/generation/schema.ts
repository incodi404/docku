import z from "zod"

export const DockerResSchema = {
    type: "object",
    properties: {
        reqType: {
            type: "string",
            enum: ["build", "error"],
            description: "Request type"
        },
        dockerfile: {
            type: "string",
            description: "Dockerfile content"
        },
        dockerCompose: {
            type: "string",
            description: "Docker Compose content"
        },
        commands: {
            type: "array",
            items: {
                type: "string"
            },
            description: "Build commands"
        },
        explanation: {
            type: "string"
        },
        warnings: {
            type: "array",
            items: {
                type: "string"
            }
        },
    },
    required: ["buildCommand", "explanation", "warnings"],
    additionalProperties: false
}

export const DockerReqZSchema = z.object({
    reqType: z.enum(["build", "error"]),
    projectPath: z.string(),
    projectType: z.enum([
        "node",
        "golang",
    ]),
    requirements: z.object({
        dockerfile: z.boolean(),
        dockerCompose: z.boolean(),
        buildCommands: z.boolean(),
    }),
})

export type DockerReqType = z.infer<typeof DockerReqZSchema>

export const ProjeectContextZSchema = z.object({
    projectMetadata: z.object({
        jsMetadata: z.array(
            z.object({
                filenmae: z.string(),
                fileData: z.object()
            })
        ).optional(),
        goMetadata: z.array(
            z.object({
                filenmae: z.string(),
                fileData: z.object(),
            })
        ).optional()
    }),
    dirStructure: z.array(
        z.string()
    ),
    env: z.array(z.string())
})

export type ProjectContextType = z.infer<typeof ProjeectContextZSchema>