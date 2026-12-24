import { Command, Option } from "commander";
import { UserInput } from "./interfaces";
import { DockerReqType } from "../generation/schema";
import { validatePath } from "../agent-tools/validatePath";

class UserInputCLI implements UserInput {
    private readonly commanderCli: Command;

    constructor() {
        // initialization
        this.commanderCli = new Command()

        // project information
        this.commanderCli
            .name("docku")
            .version("1.0.0")
            .description("An AI Agent that scans project repo and generates production-grade Dockerfile and Docker Compose file. It genertes a Dockerfile and Docker Compose file based on the project requirements and environment variables. Not only generation but run entire project, capture logs, detect error and automatically fix errors.")
    }

    userInputGeneratefileCli(): DockerReqType {
        // input values
        let validatedProjectPath: string | undefined;
        let validatedProjectType: "node" | "golang" | undefined;
        let validatedRequirements: {
            dockerCompose: boolean;
            dockerfile: boolean;
        } | undefined;

        // getting inputs
        this.commanderCli
            .command("generate") // command: 1
            .requiredOption("-p, --project-path <project-path>", "Path to the project directory")
            .addOption(
                new Option("-t, --project-type <type>", "Type of project")
                    .choices(["node", "golang"] as const)
                    .makeOptionMandatory()
            )
            .addOption(
                new Option("-f, --file-type <file>", "File(s) to generate")
                    .choices(["dockerfile", "docker-compose", "both"] as const)
                    .makeOptionMandatory()
            )
            .action((options) => {
                const { projectPath, projectType, fileType } = options;

                validatedProjectPath = projectPath.trim();
                validatedProjectType = projectType.trim();
                validatedRequirements = {
                    dockerCompose: fileType === "docker-compose",
                    dockerfile: fileType === "dockerfile"
                }
            })

        this.commanderCli.parse(process.argv);

        if (!validatedProjectPath || !validatedProjectType || !validatedRequirements) {
            throw new Error("❌ [ERROR] Failed to parse CLI input\n");
        }

        // Ensure validatedProjectPath is assigned a value before using it
        if (!validatePath(validatedProjectPath)) {
            throw new Error("❌ [ERROR] Project path is not assigned\n");
        }

        if (!["node", "golang"].includes(validatedProjectType)) {
            throw new Error("❌ [ERROR] Invalid project type\n");
        }

        if (!validatedRequirements.dockerCompose && !validatedRequirements.dockerfile) {
            throw new Error("❌ [ERROR] At least one of docker file or docker-compose file is required\n");
        }

        return {
            projectPath: validatedProjectPath,
            projectType: validatedProjectType,
            requirements: {
                dockerCompose: validatedRequirements.dockerCompose,
                dockerfile: validatedRequirements.dockerfile
            }
        }
    }
}

export const userInputCli = new UserInputCLI();