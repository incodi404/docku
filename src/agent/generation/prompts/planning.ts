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