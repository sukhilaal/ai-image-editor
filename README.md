# AI Image Editor

<p align="center">
  <strong>A considered little workspace for editing and transforming images.</strong>
</p>

<p align="center">
  <a href="https://ai-image-editor-inky.vercel.app/"><img src="https://img.shields.io/badge/LIVE%20APP-AI--IMAGE--EDITOR--INKY.VERCEL.APP-1B6847?style=for-the-badge&logo=vercel&logoColor=white" alt="Open the live AI Image Editor app" /></a>
  <a href="https://github.com/sukhilaal/Ai-Image-Editor"><img src="https://img.shields.io/badge/GITHUB-AI--IMAGE--EDITOR-242526?style=for-the-badge&logo=github&logoColor=white" alt="View the AI Image Editor source on GitHub" /></a>
  <a href="https://github.com/sukhilaal/Ai-Image-Editor/actions/workflows/llm-evals.yml"><img src="https://img.shields.io/github/actions/workflow/status/sukhilaal/Ai-Image-Editor/llm-evals.yml?label=LLM%20evals" alt="LLM evaluation workflow status" /></a>
</p>

## LLM evals score board

The image-edit model is scored on prompt adherence, preservation of unrelated details, and visual quality. Each dimension uses a 1–5 Gemini judge rating across three fixed prompts. A case passes at an average score of at least 4/5. This is an LLM-as-judge benchmark, not a human rating.

<!-- LLM-EVALS:START -->
No measured run yet. In repository Settings, add `GEMINI_API_KEY` under **Secrets and variables → Actions**. Then run **LLM image-edit evaluations** from the GitHub Actions tab. The workflow updates this table after each run.
<!-- LLM-EVALS:END -->

Cases and scoring code live in [`evals/`](evals/). The default run compares the app's `gemini-3.1-flash-image` against `gemini-nano-banana-3`. Run the benchmark locally after setting `GEMINI_API_KEY` in your shell. The image model list can be changed with `GEMINI_EVAL_MODELS`, using comma-separated model IDs for a side-by-side score board. The default judge is `gemini-3.5-flash-lite`. See the [Gemini image editing API](https://ai.google.dev/gemini-api/docs/image-generation#gemini-image-editing) and [model list](https://ai.google.dev/gemini-api/docs/models) for current API and model details.

## Tech stack

<p>
  <img src="https://img.shields.io/badge/REACT-202A35?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/VITE-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/JAVASCRIPT-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111" alt="JavaScript" />
  <img src="https://img.shields.io/badge/THREE.JS-16191B?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/NODE.JS-398348?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/EXPRESS-242526?style=for-the-badge&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/MONGODB-168D4B?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/GOOGLE%20GEMINI-3978E8?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/SHARP-C5E86C?style=for-the-badge&logo=sharp&logoColor=171914" alt="Sharp" />
</p>

## What it includes

- A responsive image workspace with upload, preview, replace, and download.
- Image resizing, compression, format conversion, and a filter preset.
- Prompt based image editing through the Gemini API.
- A Three.js animated hero scene with looping mountain, beach, forest, desert, city, and snow prompts.
- An Express API for image transforms and optional MongoDB, Google sign-in, Gemini, and remove.bg integrations.
- An animated sunny street scene with vegetable, barber, and flower shops; a visitor pauses at the Pixelroom gate, opens it, and walks inside. The loading scene remains for three seconds after entry so visitors can read the creator credit and LinkedIn link.
- A repeatable Gemini image-edit evaluation suite with a GitHub Actions score board.

## Run locally

Requirements: Node.js 20 or newer.

```bash
npm install
cp server/.env.example server/.env
npm run server
```

In another terminal, start the client:

```bash
npm run dev
```

The client runs at `http://localhost:5173`; the API runs at `http://localhost:4000`.

Add provider credentials to `server/.env` for the features that need them. Never commit `.env` files or API keys. For Vercel, configure production credentials in the project’s Environment Variables.

## Google sign-in setup

Google sign-in uses Google Identity Services. Create an OAuth client with application type **Web application**, then allow these JavaScript origins:

- `https://ai-image-editor-inky.vercel.app`
- `http://localhost:5173` for local development

Set its client ID as `GOOGLE_CLIENT_ID` in the Vercel production environment (and `server/.env` locally). This ID-token flow does not use a client secret. MongoDB is optional for verifying a sign-in; add `MONGODB_URI` to persist account records and credits.

## Environment variables

See [`server/.env.example`](server/.env.example) for the supported variable names, including `GEMINI_API_KEY`, `MONGODB_URI`, and `REMOVEBG_API_KEY`.
