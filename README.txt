COLTIFY AI — BROWSER CHAT WORKSPACE

FILES
- index.html: app interface
- style.css: visual design and responsive layout
- script.js: chat UI, local conversation history, and AI endpoint connection
- favicon.svg: site icon

PUBLISHING UPDATES TO GITHUB PAGES
1. Open your Coltify-AI GitHub repository.
2. Open the website repository's root (the same place where index.html is).
3. Choose Add file > Upload files.
4. Upload index.html, style.css, script.js, favicon.svg, and this README.txt from this folder.
5. Commit the changes to the main branch.
6. Wait a few minutes, then refresh the published website.

WHAT WORKS NOW
- Chat-style home screen
- New conversations and previous chat list
- Delete individual conversations
- Conversation history saved in this browser using localStorage
- Responsive sidebar for smaller screens
- Prompt starter cards
- Settings panel for a future AI backend URL

IMPORTANT: LIVE AI IS NOT INCLUDED BY THIS STATIC SITE ALONE.
GitHub Pages only hosts static files. The website needs a secure server/backend to call an AI model. The Settings panel accepts a backend URL. That backend must accept POST JSON {"messages":[{"role":"user","content":"..."}]} and return JSON {"reply":"..."}. Do not put private API keys in these public files or in the browser.

The current website clearly tells visitors when no AI service is connected. It does not fake AI responses. Chat history is stored locally in the current browser and is not synced between devices.
