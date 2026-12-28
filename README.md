# **Docku** - Autonomous Docker Agent

![Docku Logo](logo.png)

<div align="center">

[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-1C3C3C?style=for-the-badge)](https://www.langchain.com/langgraph)
[![Ollama](https://img.shields.io/badge/Ollama-000000?style=for-the-badge&logo=ollama&logoColor=white)](https://ollama.com/)
[![Groq](https://img.shields.io/badge/Groq-F55036?style=for-the-badge)](https://groq.com/)
[![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

**Generate and debug production-grade Dockerfiles and Docker Compose configurations using Docku.**

</div>

## What is Docku?

Docku is an autonomous AI agent that analyzes your project's structure, understands your requirements, and generates production-ready Docker configurations. It then builds and runs your project, captures execution errors, intelligently refines its configurations based on the feedback, and iteratively retries until your project runs successfully.

## Why Docku?

Docku is an autonomous AI agent purpose-built for Docker. Unlike tools that simply generate configuration files, Docku analyzes your project structure, understands your requirements, generates production-ready Docker configurations, and actually runs your project.

It doesn't stop at generation. Docku captures runtime errors, analyzes failures, refines its configurations, and iteratively rebuilds and reruns your project until it works successfully.

**Built with controlled execution in mind:** Docku only executes Docker-related commands in your terminal. It does not take unrestricted control of your terminal or execute arbitrary shell commands.

## Architecture Diagram

```mermaid
flowchart TD
    A([User]) --> B[Docku CLI]
    B --> C[Initialize Agent]
    C --> D[Analyze Project Structure]
    D --> E[Planning Node]

    E --> F[Executor Node]
    F --> G[Generator Node]
    G --> F

    F --> H[Docker Configuration]
    H --> I[Build & Run Project]
    I --> J{Execution Successful?}

    J -->|No| K[Capture & Analyze Errors]
    K --> E

    J -->|Yes| L([Project Running Successfully])

    style L fill:#166534,color:#fff,stroke:#166534
    style J fill:#854d0e,color:#fff,stroke:#854d0e
```

### LLM Call and Validation

```mermaid
flowchart TD
A([Agent Node]) --> B[	LLM Inference]
B --> C{API Response Status}
C --> D((API Failure))
C --> E([API Response Received])
subgraph validation["Agent Harness"]
    G[Output Schema Validation]
    H[Tool Call Validation]
    G --> H
end
E --> validation
validation --> I{Validation Result}
I --> J((Failed))
I --> K([Success])
K --> M[Continue Agent Execution]
J --> B

style A fill:#304B8E,color:#fff,stroke:#304B8E
style J fill:#c10007,color:#fff,stroke:#c10007
style D fill:#c10007,color:#fff,stroke:#c10007
style K fill:#008236,color:#fff,stroke:#008236
style E fill:#008236,color:#fff,stroke:#008236
style C fill:#854d0e,color:#fff,stroke:#854d0e
style I fill:#854d0e,color:#fff,stroke:#854d0e
```

## File structure

```
docku
├──.env
├──.gitignore
├──docker-compose.yml
├──logo.png
└──logs
│   ├──docku_2026-12-27_17-11-06.log
│   ├──docku_2026-12-27_17-15-59.log
│   ├──docku_2026-12-27_17-16-20.log
│   ├──docku_2026-12-27_17-17-01.log
│   ├──docku_2026-12-27_17-17-22.log
│   └──docku_2026-12-27_17-55-15.log
├──package-lock.json
├──package.json
├──README.md
└──src
│   └──agent
│   │   └──agent-runtime
│   │   │   ├──agentCall.ts
│   │   │   ├──logger.ts
│   │   │   ├──response.validator.ts
│   │   │   └──tool.validator.ts
│   │   └──agent-tools
│   │   │   ├──docker.ts
│   │   │   ├──readDir.ts
│   │   │   ├──readFile.ts
│   │   │   ├──validatePath.ts
│   │   │   ├──writeDir.ts
│   │   │   └──writeFile.ts
│   │   └──cli
│   │   │   ├──input.ts
│   │   │   └──interfaces.ts
│   │   └──generation
│   │   │   ├──client.ts
│   │   │   └──phase
│   │   │   │   └──start.ts
│   │   │   └──prompts
│   │   │   │   ├──common.ts
│   │   │   │   ├──errorResolve.ts
│   │   │   │   ├──generate.ts
│   │   │   │   └──planning.ts
│   │   │   ├──schema.ts
│   │   │   ├──tool-registry.ts
│   │   │   └──types.ts
│   │   └──graph
│   │   │   └──generation
│   │   │   │   └──nodes
│   │   │   │   │   ├──executor.ts
│   │   │   │   │   ├──generator.ts
│   │   │   │   │   └──planner.ts
│   │   │   │   ├──orchestrate.ts
│   │   │   │   └──state.ts
│   ├──config.ts
│   ├──index.ts
│   └──llm
│   │   ├──client.ts
│   │   ├──interfaces.ts
│   │   └──types.ts
│   └──utils
│   │   ├──dockuFilePromptGen.ts
│   │   ├──getDockuConfig.ts
│   │   └──toolsOutputPromptGen.ts
└──tsconfig.json
```
