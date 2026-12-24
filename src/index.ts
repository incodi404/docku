import { configDotenv } from "dotenv";
import { startDocku } from "./agent/generation/phase/start";

configDotenv({
    path: "./.env"
})

async function main() {
    // ----- Info -----
    const banner = `
        ██████╗  ██████╗  ██████╗██╗  ██╗██╗   ██╗
        ██╔══██╗██╔═══██╗██╔════╝██║ ██╔╝██║   ██║
        ██║  ██║██║   ██║██║     █████╔╝ ██║   ██║
        ██║  ██║██║   ██║██║     ██╔═██╗ ██║   ██║
        ██████╔╝╚██████╔╝╚██████╗██║  ██╗╚██████╔╝
        ╚═════╝  ╚═════╝  ╚═════╝╚═╝  ╚═╝ ╚═════╝

            AI-POWERED DOCKER AUTOMATION ENGINE

        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

        VERSION     1.0.0
        AUTHOR      Dipankar Chowdhury
        GITHUB      github.com/incodi404/docku

        GENERATE  •  BUILD  •  RUN  •  FIX

        ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `;

    console.log(banner);

    // entrypoint
    await startDocku()
}

main()