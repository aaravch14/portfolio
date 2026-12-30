# Aarav Chaudhary — Portfolio

[View the live portfolio](https://aaravch14-portfolio.rubycurio9.chatgpt.site/)

My responsive frontend portfolio showcases Eat-2-Fit, my technical interests, and ways to contact me.

## Features

- Light and dark themes with a saved preference
- Responsive portrait and animated About Me cards
- Interactive particle artwork with reduced-motion support
- Email link and clipboard shortcut

## Local development

Open `index.html` in a browser or run `python3 -m http.server 8000` and visit http://localhost:8000. The HTML includes the CSS, JavaScript, portrait, and illustrations.

## GitHub Pages

Publish the root of the main branch through Settings → Pages → Deploy from a branch.

## Aarav AI on Vercel

The chat endpoint uses LangChain to search the public portfolio, prepare a grounded prompt, call Cloudflare Workers AI when needed and attach sources. The static GitHub Pages copy uses saved replies when the API is unavailable.

Run `npm ci` and `node --test` with Node.js 22 or newer. The tests use a mock model and local trace collector.

Keep CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN in Vercel's server environment. To enable optional tracing, add LANGSMITH_API_KEY as a sensitive production environment variable and redeploy. The tracer uses the agent portfolio-chatbox-longsmith in Local on https://aws.api.smith.langchain.com. Override with LANGSMITH_AGENT_ID, LANGSMITH_AGENT_ENVIRONMENT and LANGSMITH_ENDPOINT. The explicit agent address takes precedence over LANGSMITH_PROJECT. For EU workspaces also set LANGSMITH_ENDPOINT to https://eu.api.smith.langchain.com. Set LANGSMITH_TRACING=false to disable tracing. Never commit credentials.

Ask “Where does Aarav study?” and open the Aarav AI run in LangSmith. Check the step durations and any errors. Trace inputs and outputs are hidden. The question and previous question are still sent to Cloudflare for generation when search finds a match.

## Public GitHub projects via MCP

In the Vercel chatbot, select **Show GitHub projects** or ask “What is the newest project?” LangChain calls a read-only MCP tool over an in-memory transport in the same function. GitHub receives a fixed public repository query, never the visitor’s text. Project answers are formatted directly from metadata, without sending repository descriptions to the model.

The tool reads up to 500 newest repositories, excludes forks and private entries, and displays up to five results with source links. It refreshes on demand after five minutes per warm instance and backs off for 30 seconds after failures. GitHub's anonymous API limits apply. No GitHub credentials are required.

Add a short description and topics on GitHub to improve the answers for each new public project. The featured work card and static GitHub Pages fallback remain curated separately.
