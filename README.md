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

## Next Step

Management decisions in `tools/next-step/scenarios.txt`. Each set shares four options, and one changed detail changes the answer:

```
# Topic
## 3 O Set title
- Option 1
- Option 2 (four in all)
= Deciding factor: what to do and why (three of these, the algorithm for the set)
1 Scenario whose answer is option 1 | The detail that decides it
2 Scenario whose answer is option 2 | The detail that decides it
```

The digit before a scenario is the number of its correct option, not its place in the list. The letter is the type: F first move, T which test, O operate or wait, E how much to do, D which treatment.

## Numbers

Cutoffs, doses, margins and times in `tools/numbers/numbers.txt`, one per line, with a star on the right one:

```
3 C | Question | 4.5 cm; 5.0 cm; *5.5 cm; 6.5 cm | One line to remember it by
```

Letters: C cutoff, T timing, D dose, E margin or nodes, N normal value or math, A age or angle. Vary the place of the star.

If there is physiology or logic behind a number, put it on the next line, and it shows as “Why” under the answer. Skip it when the number is only a convention:

```
= The reason, in one to three short sentences
```

A drawing from `tools/eponymous/pictures.js` can go under the answer too: `! picture mark` on its own line.

Related numbers go in a table, shown under the answer. Tables are at the end of the file, and any question can point to one by adding ` | Table title 2`, where 2 is the row to mark (leave it out to mark none):

```
## Table title
> Heading | Heading
- Cell | Cell
```

## Eponymous

Read a precise definition and type the name. One line each in `tools/eponymous/list.txt`:

```
3 A | What to name, such as Triangle | Full name | accepted spellings, separated by commas | The definition | What to know | picture mark
```

Letters: A anatomy, S signs, D diseases, H hernias, O operations, C classifications, M metastases, L blood, P physiology. Only the name itself has to match, and small spelling slips pass. The picture is optional and points to a drawing and mark in `tools/eponymous/pictures.js`. History is saved by name, so definitions can be reworded freely.

A name can also have a reason (`= Why it is so`) and a table (`> Heading | Heading`, then `- Cell | Cell`) on the lines below it.

Conditions, Next Step, Numbers and Eponymous share one engine, `lib/rapid.js`. It decides what comes next and draws the analytics.

## Passcode

`lib/gate.js` asks for a passcode once per tab. This repository is public, so it only keeps casual visitors out. Do not put anything private here.

## Run it locally

`python3 -m http.server`, then open http://localhost:8000.

## Hosting

GitHub Pages serves the `main` branch. The GoDaddy DNS record is a CNAME: name `sola`, value `archievarman.github.io`.
