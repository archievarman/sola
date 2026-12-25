# Sola

Small things I build, at sola.archievarman.com. Plain HTML, CSS and JavaScript with no build step.

## Add something new

1. Create `tools/<name>.js` that exports `{ id, name, icon, start(root) }`. `start` draws into `root` and returns a function that cleans up.
2. Import it in `app.js` and add it to the `tools` list. It then appears in the sidebar.

ABSITE questions are in `tools/absite-questions.js`. Shared pieces are in `lib/ui.js`.

## SCORE

500 questions on 172 conditions, written from the topics in the SCORE outline and weighted like the ABSITE content outline. Each topic is a text file in `tools/score/`:

```
# Topic
## Condition
One paragraph about the condition.
? M The question
+ The right answer
- A wrong answer (three of these)
= Why, in a sentence or two
```

The letter after `?` is the type: D diagnosis, W choosing the test, M management, S anatomy and science, C complications. For a new file, raise `FILES` in `tools/score/bank.js`. Changing a question's wording resets its history.

Progress is saved in the browser (`localStorage`), so each device has its own.

## Conditions

One clue, four conditions to choose from. `tools/conditions/clues.txt` covers every topic marked common in the 2025-2026 SCORE outline (patient care diseases), plus other conditions that are tested often:

```
# Topic
## 3 Condition name | SCORE topic it belongs to, or - if it was added
? The clue, which must not name the condition
- A wrong condition (three of these)
= A key point (one or two)
```

The number is how early it comes up: 3 first, 1 last. History is saved by condition name, so clues can be reworded freely.

## Passcode

`lib/gate.js` asks for a passcode once per tab. This repository is public, so it only keeps casual visitors out. Do not put anything private here.

## Run it locally

`python3 -m http.server`, then open http://localhost:8000.

## Hosting

GitHub Pages serves the `main` branch. The GoDaddy DNS record is a CNAME: name `sola`, value `archievarman.github.io`.
