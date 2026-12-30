# ConsentLens

A local Chrome extension for spotting common English phrases in consent notices. It uses simple rules and shows the matching text. No account, API, database, .env file or build step is needed. QuizFly is only a reference folder.

## Run on Windows

1. Open `chrome://extensions` in Chrome and switch on **Developer mode**.
2. Click **Load unpacked** and select `C:\Users\Tanishq\Desktop\ConsentLens\extension`, the folder containing manifest.json.
3. Open the puzzle-piece menu and pin ConsentLens.
4. From the ConsentLens project folder, run `python -m http.server 8765 --bind 127.0.0.1 --directory demo` in your terminal. Keep it running and open http://127.0.0.1:8765/ in Chrome. Press Ctrl+C in the terminal to stop the server.
5. Choose a sample, click the yellow magnifying glass and select **Scan this page**. Expand any match to read the source sentence. Click outside to close the popup before changing samples. Results disappear when you close it.

For a real website, open a privacy policy or show a cookie notice before scanning. Chrome internal pages block extension access. After editing the extension, click its reload icon at chrome://extensions.

## Record a 40-second walkthrough

Use Windows Snipping Tool in video mode. Select the whole Chrome window including the toolbar. Hide unrelated tabs and pause notifications. Start recording with Advertising selected.

| Time | Action and narration |
| --- | --- |
| 0–8 s | Point to the notice. “Before I agree, I want to know where my data goes.” |
| 8–20 s | Open ConsentLens, scan and expand Third-party sharing. “This notice says my browsing history goes to advertising partners. I can check the exact sentence.” |
| 20–32 s | Close the popup, choose Essentials, reopen and scan. “This version only flags essential cookies, so the rating drops to Low.” |
| 32–40 s | “The scan runs locally. It highlights phrases for me to review and leaves the consent decision to me.” Stop and save the video. |

Measurement gives Medium. No notice gives Unknown.

## Limits and testing

The highest matching rule determines the rating. Sales, sharing and precise location are High. Tracking, analytics and collection are Medium. Essential cookies alone are Low. No matches means Unknown. These are rough indicators, not a safety guarantee. The scanner checks up to 150,000 characters of rendered main-page text. It can miss wording, misunderstand negations or include unrelated text. It does not follow links, inspect trackers, read embedded frames or click consent buttons.

Run `node tests/scan.test.mjs` from this folder for scanner checks. The optional `node tests/browser.cjs` test needs Playwright and Chrome. It runs the popup as a tab in a temporary profile, with a temporary copy granted loopback access to simulate the permission normally granted by clicking the toolbar icon. The toolbar click itself needs manual verification.
