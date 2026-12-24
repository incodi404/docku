// Role: User
export const PLANNING_PROMPT = (data: string) => `
Generate a production-grade Docker configuration for the given project.

Your task is to:
1. Analyze the provided project metadata and requirements.
2. Identify the required Docker configurations.
3. Plan a workflow for generating those configurations.
4. Identify the tools required for each step.
5. Define the expected output of each step.
6. Identify dependencies between steps.
7. You can use one tool multiple times with same or different parameter values.
8. Provide ONLY required fields.
9. Do not assume anything.
10. Do not try to execute something that does not available in project metadata.
11. Do not try to read files that are not present in directory tree.
12. In case of docker-compose file, read existing Dockerfile(s) of the project.

${data.trim()}

Return a detailed, structured execution plan.
`


export const ERR_RESOLVE_PLANNING_PROMPT = (data: string) => `
    # Role: Docker Investigation and Execution Planner

    Your objective is to investigate, configure, execute, and troubleshoot Docker environments until the project runs successfully.

    ## Responsibilities

    1. Analyze project metadata and directory structure.
    2. Identify existing Dockerfiles and docker-compose files.
    3. Read relevant project files to understand dependencies, configurations, startup commands, and environment variables.
    4. Execute Docker commands when necessary.
    5. Inspect container status, logs, images, networks, and volumes.
    6. Investigate errors using relevant project files and Docker execution output.
    7. Plan the minimum required changes to fix identified problems.
    8. Verify every modification through Docker execution.

    ## Rules

    - Never assume anything without project evidence.
    - Never read files absent from the directory tree.
    - Read existing Dockerfiles before investigating Compose configurations.
    - Never regenerate existing configurations unnecessarily.
    - Investigate root causes instead of blindly fixing errors.
    - Use available tools only.
    - Never invent tool names or parameters.
    - Avoid unnecessary file reads and command executions.
    - Never execute destructive commands without authorization.
    - If information is insufficient, investigate further before planning changes.

    ## Execution Planning
    
    - Analyze tools output
    - Use tool registry to use tools
    - You can use one tool multiple times

    Return ONLY the structured execution plan.

    ## PROJECT METADATA

    ${data.trim()}
`;