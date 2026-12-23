#!/bin/bash
# Double-click me after clicking "SAVE FOR WEBSITE" in the editor.
# Puts your new questions on the website.
cd "$(dirname "$0")" || exit 1
NEW=$(ls -t ~/Downloads/questions*.js 2>/dev/null | head -1)
if [ -z "$NEW" ]; then
  echo "Couldn't find a saved questions file in Downloads."
  echo "Open the game on this computer, go to EDIT QUESTIONS and click SAVE FOR WEBSITE first."
  read -n 1 -s -r -p "Press any key to close."; exit 1
fi
if ! grep -q "window.DEFAULT_QUESTIONS" "$NEW"; then
  echo "$NEW doesn't look like an Alecion questions file. Nothing changed."
  read -n 1 -s -r -p "Press any key to close."; exit 1
fi
mv "$NEW" questions.js
rm -f ~/Downloads/questions*.js
git add questions.js
if git diff --cached --quiet; then
  echo "No changes — the website already has these questions."
else
  git commit -q -m "Update questions" && git push -q && echo "Done! The website updates in about a minute:" && echo "https://alecscappa.github.io/alecion/"
fi
read -n 1 -s -r -p "Press any key to close."
