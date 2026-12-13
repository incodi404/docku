import { Command } from "commander";
import { UserInput } from "./interfaces";
import { DockerReqType } from "../generation/schema";
import { validatePath } from "../generation/tools/validatePath";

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
            .requiredOption("-t, --project-type <project-type>", "Type of your project, either node or golang")
            .requiredOption("-ft, --file-type <file-type>", "Provide which file you want to generate dockerfile or docker-compose")
            .action((options) => {
                const { projectPath, projectType, fileType } = options;

                // validate path
                if (!validatePath(projectPath)) {
                    throw new Error("[ERROR] Project path is invalid");
                }

                validatedProjectPath = projectPath.trim();
                validatedProjectType = projectType.trim();
                validatedRequirements = {
                    dockerCompose: fileType === "docker-compose",
                    dockerfile: fileType === "dockerfile"
                }
            })

        this.commanderCli.parse(process.argv);

        if (!validatedProjectPath || !validatedProjectType || !validatedRequirements) {
            throw new Error("[ERROR] Failed to parse CLI input");
        }

        // Ensure validatedProjectPath is assigned a value before using it
        if (!validatePath(validatedProjectPath)) {
            throw new Error("[ERROR] Project path is not assigned");
        }

        if (!["node", "golang"].includes(validatedProjectType)) {
            throw new Error("Invalid project type");
        }

        if (!validatedRequirements.dockerCompose && !validatedRequirements.dockerfile) {
            throw new Error("At least one of docker file or docker-compose file is required");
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