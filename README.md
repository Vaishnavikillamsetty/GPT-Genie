# GPT-Genie

A small web chat page that sends your prompt to Google's Gemini API and shows the reply.

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini%20API-4285F4?style=flat&logo=googlegemini&logoColor=white)

**Live page:** https://vaishnavikillamsetty.github.io/GPT-Genie/
AI replies are offline until the Apps Script backend is redeployed with a new key.

## How it works

The page never sees the API key. It talks to a Google Apps Script web app, and only that script calls Gemini.

```mermaid
flowchart LR
    P["Chat page<br/>index.html"] -- "prompt" --> S["Google Apps Script<br/>code.gs"]
    S -- "prompt + key" --> G["Gemini API"]
    G -- "reply" --> S
    S -- "reply" --> P
```

## Features

- Prompt box with a loading indicator
- Replies shown on the same page
- Clear error messages when the backend or key is not set up

## Set it up

You need a Google account and a Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

**Backend**

1. Create a project at [script.google.com](https://script.google.com/) and replace its code with `code.gs`.
2. Open **Project Settings > Script Properties** and add `GEMINI_API_KEY` with your key. Never paste the key into the code.
3. Choose **Deploy > New deployment > Web app**. Set **Execute as** to *Me* and **Who has access** to *Anyone*.
4. Copy the web app URL.

To use another model, add a `GEMINI_MODEL` property. The default is `gemini-flash-latest`.

**Page**

1. Clone this repository.

   ```bash
   git clone https://github.com/Vaishnavikillamsetty/GPT-Genie.git
   ```

2. In `index.html`, set `APPS_SCRIPT_WEB_APP_URL` to your web app URL.
3. Open `index.html` in a browser.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The chat page |
| `code.gs` | The Apps Script backend |

## Ideas for later

Voice input, saved conversations and a choice of models.

## Credits

Developed by Team Innovators (Vaishnavi Killamsetty and team), 2025. Free for educational and personal use. Please credit the team if you reuse it.
