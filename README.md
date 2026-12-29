# **Docku** - Autonomous Docker Agent

![Docku Logo](images/logo.png)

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

## Key Features

- **Dockerfile Generation:** Automatically generates Dockerfiles tailored to your project.
- **Docker Compose Generation:** Generates Docker Compose configurations based on project requirements.
- **Custom Docker Specifications:** Supports `DOCKU.md` for defining required services and configurations, ensuring generated Compose files follow your specifications.
- **Multi-Language Support:** Supports Node.js and Golang projects.
- **Node-Specific Model Selection:** Allows different LLM models to be configured for individual agent nodes.
- **Multiple LLM Providers:** Supports Ollama and OpenAI-compatible APIs, including Groq.

## Architecture Diagram

![Architecture Diagram](images/arc1.png)

## LLM Execution and Harness

![LLM Execution and Harness](images/arc2.png)

## File structure

```
docku
├──.env
├──.env.example
├──docker-compose.yml
└──logs/
├──package-lock.json
├──package.json
├──README.md
└──src
│   └──agent
│   │   └──agent-runtime/
│   │   └──agent-tools/
│   │   └──cli/
│   │   └──generation
│   │   │   └──phase/
│   │   │   └──prompts/
│   │   └──graph/
│   │   │   └──generation/
│   │   │   │   └──nodes/
│   ├──config.ts
│   ├──index.ts
│   └──llm/
│   └──utils/
└──tsconfig.json
```

## Installation Guide

```shell
git clone https://github.com/incodi404/docku.git
cd docku
npm install
npx tsx src/index.ts generate -p C:\my-project -t node -f dockerfile

◇ injected env (1) from .env
◇ injected env (0) from .env

        ██████╗  ██████╗  ██████╗██╗  ██╗██╗   ██╗
        ██╔══██╗██╔═══██╗██╔════╝██║ ██╔╝██║   ██║
        ██║  ██║██║   ██║██║     █████╔╝ ██║   ██║
        ██║  ██║██║   ██║██║     ██╔═██╗ ██║   ██║
        ██████╔╝╚██████╔╝╚██████╗██║  ██╗╚██████╔╝
        ╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝ ╚═════╝

               DOCKER AUTONOMOUS AGENT

        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        VERSION     0.1.0
        AUTHOR      Dipankar Chowdhury
        GITHUB      github.com/incodi404/docku

        GENERATE  •  BUILD  •  RUN  •  FIX

        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

## Environment variables setup

- **GROQ_API_KEY**: Put your Groq/OpenAI API key here.

## CLI Guide

- **-p**: Path of your project
- **-t**: Type of your project. It should be either `node` or `golang`.
- **-f**: Type of config file you want. Select either `dockerfile` or `docker-compose`.

## Model Configuration

Docku supports flexible LLM configuration, allowing you to assign different models to individual agent nodes.

- **Node-Specific Model Selection:** Configure separate models for Planner, Generator, and other agent nodes.
- **Multiple LLM Providers:** Switch between Ollama and OpenAI-compatible API providers such as Groq.

This allows you to choose models based on the specific requirements and responsibilities of each agent node.

## DOCKU.md

Add `DOCKU.md` in the root of your project and define your requirements here. The agent will analyze it and generate the `docker-compose.yml` according to it.

```markdown
# DOCKU Configuration

## 1. Required Services

List every external service or infrastructure dependency
that the project requires.

- PostgreSQL
- Redis
- RabbitMQ

Use standard configuration for each services.

## 2. Runtime Requirements

- Runtime: Node.js
- Runtime Version: 22
- Package Manager: npm

## 3. Application Configuration

- Backend: Express.js
- Backend Port: 7000

## 4. Infrastructure Requirements

- Containerization: Docker
- Orchestration: Docker Compose
- Persistent Storage: Required
- Health Checks: Required

## 6. Additional Instructions

- Use multi-stage Docker builds.
- Do not expose database ports publicly.
- Use Docker networking for service communication.
- Persist PostgreSQL data using named volumes.
```

## Additional Guide

- **Configurations:** Change agent's configurations (e.g, models, retry counters, URLs etc.) from `/docku/src/config.ts`.
- **DOCKU.md:** Explain your docker requirements here and you will get your docker config as you want. It only works for `docker-compose.yml` generation. For `Dockerfile`, the agent analyzes the project by itself.

## Technology Stack

- **Programming Language**: TypeScript
- **Orchestration and State Management**: LangGraph

## Beta Testing & Feedback

**Docku is currently in its beta stage (v0.1.0).** I'm actively working on improving its functionality, reliability, and overall developer experience.

I'd love for developers to try Docku, experiment with it, and share their feedback.

- Found a bug? Please open an issue.
- Have an idea for a new feature or improvement? Feel free to open a feature request.
- Have suggestions or feedback? I'd love to hear from you.

Your feedback and contributions will help make Docku better!

**Give Docku a try and let me know what you think!**

## Author

**Dipankar Chowdhury** 🇮🇳

- GitHub: [@incodi404](https://github.com/incodi404)
- LinkedIn: [Dipankar Chowdhury](https://www.linkedin.com/in/dipankar-chowdhury/)
- X: [@JS_Guy302](https://x.com/JS_Guy302)

Built with ❤️ by Dipankar Chowdhury.
