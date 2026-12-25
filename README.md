# Sola

Small things I build, at sola.archievarman.com. Plain HTML, CSS and JavaScript with no build step.

## Add something new

1. Create `tools/<name>.js` that exports `{ id, name, icon, start(root) }`. `start` draws into `root` and returns a function that cleans up.
2. Import it in `app.js` and add it to the `tools` list. It then appears in the sidebar.

ABSITE questions are in `tools/absite-questions.js`. Shared pieces are in `lib/ui.js`.

## Passcode

`lib/gate.js` asks for a passcode once per tab. This repository is public, so it only keeps casual visitors out. Do not put anything private here.

## Run it locally

`python3 -m http.server`, then open http://localhost:8000.

## Hosting

GitHub Pages serves the `main` branch. The GoDaddy DNS record is a CNAME: name `sola`, value `archievarman.github.io`.
