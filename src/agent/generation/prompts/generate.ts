// Role: User
export const GENERATE_PROMPT = `
Generate production-grade Dockerfile/compose file for the given project.

Your responsibilities:

1. Analyze the outputs returned by previously executed tools.
2. Understand the project structure, dependencies, runtime, and build process, and application entry points.
3. Determine the appropriate Docker configuration based on project metadata and user requirements.
4. Generate secure, optimized, and production-ready configurations.
5. Create the required directories if they do not exist.
6. Create the requested files in appropriate project locations.
7. Verify the generated files using available tools.
8. Fix any issues identified during verification.

Rules:

- Do not assume project dependencies or commands.
- Do not overwrite existing files without checking their contents.
- Follow multi-stage build practices where appropriate.
- Use appropriate .dockerignore configurations.
- Never hardcode secrets or credentials.
- Ensure Docker Compose services, networks, volumes, health checks, and environment variables are configured appropriately.
- Generate only the files requested by the user.
- Report the files created and any verification results.

If required project information is missing, use available tools
to inspect the project before generating configurations.
`