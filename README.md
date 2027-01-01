# GPT-Genie

A genie in a brass lamp that answers your questions with Google's Gemini. Rub the lamp and he rises out of the smoke.

![HTML](https://img.shields.io/badge/HTML-E34F26?style=flat&logo=html5&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)
![CSS](https://img.shields.io/badge/CSS-663399?style=flat&logo=css&logoColor=white)
![Google Apps Script](https://img.shields.io/badge/Google%20Apps%20Script-4285F4?style=flat&logo=googleappsscript&logoColor=white)
![Gemini API](https://img.shields.io/badge/Gemini%20API-4285F4?style=flat&logo=googlegemini&logoColor=white)

**Live page:** https://vaishnavikillamsetty.github.io/GPT-Genie/
The page works, but the genie cannot answer until the Apps Script backend is redeployed with a new key.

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

- A hand-drawn SVG genie who watches your pointer, thinks and talks
- Smoke drawn on a canvas, which leaves the lamp when you rub it
- Follow-up questions, because recent messages are sent along with each new one
- Lists, bold text and code in replies, always treated as text and never as HTML
- Clear messages when the backend is missing, slow or out of free answers
- Keyboard support, phone layout and no movement for people who turn animations off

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

2. At the top of `app.js`, set `APPS_SCRIPT_WEB_APP_URL` to your web app URL.
3. Open `index.html` in a browser.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page and the drawing |
| `style.css` | Layout, colours and movement |
| `app.js` | Smoke, lamp and conversation |
| `code.gs` | The Apps Script backend |

## Ideas for later

Voice input and saved conversations.

## Credits

Developed by Team Innovators (Vaishnavi Killamsetty and team), 2025. Free for educational and personal use. Please credit the team if you reuse it.
