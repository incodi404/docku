// Role: User
export const PLANNING_PROMPT = `
Generate a production-grade Docker configuration for the given project.

Your task is to:
1. Analyze the provided project metadata and requirements.
2. Identify the required Docker configurations.
3. Plan a workflow for generating those configurations.
4. Identify the tools required for each step.
5. Define the expected output of each step.
6. Identify dependencies between steps.

Return a detailed, structured execution plan.
`