# PromptAI – AI Prompt & Answer System

A friendly, responsive AI chatbot built as a Prompt Engineering Laboratory mini-project. PromptAI lets users ask questions, continue conversations, and revisit previous chats through a soft pastel interface. Answers are generated with Google's Gemini API through a Node.js backend.

> **Important:** PromptAI needs a Gemini API key and an internet connection to generate AI answers. The API key belongs in the backend `.env` file only. Never publish your real key on GitHub.

## Project preview

### Landing page

![PromptAI landing page preview](screenshots/01-homepage-preview.png)

### Chat workspace

![PromptAI chat workspace preview](screenshots/02-chat-workspace-preview.png)

*These are interface preview illustrations of the included design. The answer text shown in the chat preview is sample content; live responses come from the Gemini API.*

## Features

- Responsive pastel lavender-and-blue landing page.
- Friendly robot illustration made with CSS.
- Popup chat workspace with a conversation sidebar.
- Gemini-powered question and answer generation.
- Multi-turn conversation context (recent messages are sent with the next prompt).
- Chat history saved in the browser using `localStorage`.
- Start a new chat, reopen an earlier chat, delete a chat, or clear chat history.
- Suggested prompts to help first-time users get started.
- Loading feedback and readable error messages.
- Backend health-check endpoint.
- Gemini API key kept on the server, not exposed in browser JavaScript.

## Technology stack

| Part | Technology |
|---|---|
| Frontend | HTML5, CSS3, JavaScript |
| Backend | Node.js, Express.js |
| AI integration | Google Gemini API using `@google/genai` |
| Configuration | dotenv (`.env`) |
| Basic security headers | Helmet |
| Chat history | Browser `localStorage` |

## How it works

1. The user enters a prompt in the browser chat window.
2. The frontend sends the prompt and recent conversation context to the local Express endpoint `POST /api/ask`.
3. The backend reads `GEMINI_API_KEY` from the private `.env` file and sends the request to the configured Gemini model.
4. Gemini returns a response to the backend.
5. The backend returns the answer to the browser, where it is displayed and saved in local chat history.

```text
User
  │
  ▼
PromptAI frontend (HTML, CSS, JavaScript)
  │  POST /api/ask
  ▼
Node.js + Express backend
  │  Gemini API key from .env
  ▼
Google Gemini API
  │  Generated answer
  ▼
Express backend → Browser chat window
```

## Requirements

Install these before starting:

- **Node.js 20 or later** (npm is included with Node.js).
- A modern browser (Chrome, Edge, Firefox, etc.).
- Internet connection.
- A Gemini API key created in Google AI Studio.
- Git (only if you want to clone or upload the repository using Git commands).

Check Node.js and npm versions:

```bash
node --version
npm --version
```

If either command is not recognised, install Node.js and reopen your terminal.

## Installation and local setup

Follow these steps to run PromptAI on your own computer.

### 1. Download the project

**Option A – Download ZIP**

1. Open this GitHub repository.
2. Click **Code → Download ZIP**.
3. Extract the ZIP file.
4. Open the extracted `PromptAI_Pastel_UI_Project` folder in VS Code or a terminal.

**Option B – Clone with Git**

```bash
git clone YOUR_REPOSITORY_URL
cd PromptAI_Pastel_UI_Project
```

Replace `YOUR_REPOSITORY_URL` with the HTTPS URL of your GitHub repository. If your repository folder has a different name, change the `cd` command accordingly.

### 2. Install dependencies

Open a terminal in the folder that contains `package.json` and run:

```bash
npm install
```

This installs the required packages from `package.json`. You normally only need to run this once after downloading or cloning the project.

### 3. Create a Gemini API key

1. Open [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Sign in with your Google account.
3. Create an API key for a project.
4. Copy the key and keep it private.

API access, model availability, quotas, and billing conditions are controlled by Google and can vary by account or project. Review Google's [Gemini API documentation](https://ai.google.dev/gemini-api/docs) if you need help.

### 4. Configure environment variables

In the project root, make a copy of `.env.example` and name the copy `.env`.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open `.env` in a text editor and replace the placeholder with your own key:

```env
GEMINI_API_KEY=PASTE_YOUR_REAL_API_KEY_HERE
GEMINI_MODEL=gemini-3.8-flash
PORT=3000
```

- `GEMINI_API_KEY`: your private key from Google AI Studio.
- `GEMINI_MODEL`: the Gemini model ID to request. The example is a configurable starting value; model availability can change. Check the models available to your project in Google's documentation or AI Studio.
- `PORT`: local port used by the Express server. You can change it if port `3000` is already occupied.

**Do not add quotation marks around the values unless your value requires them. Do not commit `.env`.** The repository includes `.gitignore` rules to keep it out of Git commits.

### 5. Start PromptAI

```bash
npm start
```

When the server starts, the terminal should show a message similar to:

```text
PromptAI is running at http://localhost:3000
Gemini API key: configured
Gemini model: gemini-3.8-flash
```

### 6. Open the application

Open this address in your browser:

```text
http://localhost:3000
```

Click **Start chatting** or **Let's chat**, then choose a suggested prompt or type your own question.

### 7. Check the backend (optional)

Open:

```text
http://localhost:3000/api/health
```

A healthy local server returns JSON similar to:

```json
{
  "status": "ok",
  "apiKeyConfigured": true,
  "model": "gemini-3.8-flash"
}
```

This checks that the Express server is running and that an API key value is configured. It does **not** guarantee that Google's API is currently available or that the key has permission to use the selected model.

## Run it next time

After the first installation and `.env` setup, open a terminal in the project folder and run:

```bash
npm start
```

Then visit `http://localhost:3000`. You do not need to run `npm install` again unless dependencies have changed or `node_modules` has been removed.

To stop the server, focus the terminal and press `Ctrl + C`.

## Project structure

```text
PromptAI_Pastel_UI_Project/
├── public/
│   ├── index.html       # Page structure and chat interface
│   ├── style.css        # Layout, colours, responsive styling
│   └── app.js           # Browser-side chat and local history logic
├── screenshots/
│   ├── 01-homepage-preview.png
│   ├── 01-homepage-preview.svg
│   ├── 02-chat-workspace-preview.png
│   └── 02-chat-workspace-preview.svg
├── server.js            # Express server and Gemini API integration
├── package.json         # Project metadata and dependencies
├── .env.example         # Safe environment-variable template
├── .gitignore           # Excludes secrets and generated dependencies
└── README.md            # Setup and project documentation
```

## API endpoint

### `GET /api/health`

Returns the server status, whether a Gemini API key is configured, and the configured model name.

### `POST /api/ask`

Accepts a JSON request containing a prompt and optional recent chat history.

Example request:

```json
{
  "prompt": "Explain prompt engineering in simple words.",
  "history": [
    { "role": "user", "text": "What is an AI model?" },
    { "role": "model", "text": "An AI model is a system trained to recognise patterns and generate useful outputs." }
  ]
}
```

Successful response:

```json
{
  "answer": "Prompt engineering is the process of writing clear instructions..."
}
```

## Troubleshooting

| Problem | What to check |
|---|---|
| `node` or `npm` is not recognised | Install Node.js 20+ and reopen VS Code or the terminal. |
| `npm install` fails | Check your internet connection and run `npm install` again. Read the first error shown in the terminal. |
| `apiKeyConfigured` is `false` | Confirm `.env` is in the same folder as `server.js`, is named exactly `.env`, and contains `GEMINI_API_KEY=...`. Restart the server after editing it. |
| API key or permission error (401/403) | Create/check the key in Google AI Studio, verify it has Gemini API access, and make sure no extra spaces were copied. Never paste your key into a public issue. |
| Model not found (404) | The model ID may not be available to your project anymore. Update `GEMINI_MODEL` to a model currently listed as available for your API key. Restart the server. |
| Gemini returns `503 UNAVAILABLE` | This usually indicates temporary service unavailability or high demand. Wait and retry later. Changing the model may help only if another model is available; it cannot guarantee uninterrupted service. |
| API quota or rate limit (429) | Check your project's Gemini API usage and quota in Google AI Studio. Wait for the quota window to reset or follow Google's quota guidance. |
| Port 3000 is already in use | Change `PORT=3001` in `.env`, restart the server, and open `http://localhost:3001`. |
| Changes to `.env` do not take effect | Stop the server with `Ctrl + C` and run `npm start` again. Environment variables are read when the server starts. |
| Chat history is missing | History is stored in the current browser's `localStorage`. It is not synced to other browsers or computers and may be cleared with browser data. |

## Security and privacy notes

- Keep the real API key in `.env` on your own machine.
- Never paste the key into `public/app.js`, `public/index.html`, screenshots, README files, or GitHub issues.
- Never commit `.env`. Commit `.env.example` only; it contains a placeholder.
- If a real key was ever committed or shared publicly, revoke/rotate it in Google AI Studio immediately. Removing it in a later commit does not make the exposed key safe again.
- Chat history is stored locally in the user's browser using `localStorage`; this project does not provide cloud chat synchronisation or a traditional database.
- Avoid entering confidential or sensitive information into an AI chatbot.

## Upload this project to GitHub

If you are creating a new GitHub repository:

1. Sign in to GitHub and create a **New repository**.
2. Give it a name such as `PromptAI`.
3. Choose Public or Private as appropriate.
4. Do not add a separate README if you already have this project README locally (to avoid a first-push conflict).
5. Open a terminal in the project folder and run:

```bash
git init
git add .
git status
git commit -m "Initial commit: PromptAI chatbot project"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with the repository URL shown by GitHub. For example, it has the form `https://github.com/USERNAME/REPOSITORY.git`.

Before running `git commit`, check `git status` and make sure `.env` and `node_modules` are **not** listed. If `.env` appears, stop and check `.gitignore` before pushing. Do not upload API keys, passwords, or private credentials.

## Limitations and possible future improvements

- Requires an active Gemini API connection to generate answers.
- Model availability, response speed, usage limits, and pricing depend on Google's API and the selected project/model.
- Chat history is browser-local and is not shared between devices.
- The current application focuses on text prompts and text responses.
- Possible future improvements include Markdown/code formatting, response streaming, exportable conversations, user accounts, a database for synced history, and additional model-provider support.

## Credits

- AI responses: Google Gemini API.
- Backend SDK: [`@google/genai`](https://www.npmjs.com/package/@google/genai).
- Backend framework: [Express](https://expressjs.com/).
- Security headers: [Helmet](https://helmetjs.github.io/).

---

**PromptAI – Prompt Engineering Laboratory Mini Project**  
Built for learning, exploring, and creating with AI.
