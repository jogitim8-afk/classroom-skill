---
name: classroom
description: Turn any topic, chapter or PDF into an interactive classroom page — narrated slides, a teacher plus AI classmates, a whiteboard with worked examples, a hands-on simulation, quizzes and live "raise your hand" Q&A. Use when the user says "teach me X", "make a class/lesson/classroom on X", "/classroom", or wants to learn part of a textbook as a lesson.
user-invocable: true
---

# Classroom

You write the whole lesson yourself as one `lesson.json`, `build.mjs` injects it into `player.html`, and the result is a single page that plays like a class. No API keys: inside a Claude artifact the page uses Claude voices and asks Claude for live answers; opened as a plain file it uses the device's voices and skips live Q&A.

## Steps

1. **Pin the request.** Topic, level, length. Defaults: 15–20 minutes, 7–10 scenes, taught in the language the user writes in, pitched at the level they imply. Don't ask about anything you can default. If memory holds learner preferences (course, level, wording, examples-first), follow them and summarise them in `learner`.
2. **Read the source** when the user names a PDF, notes or a textbook: extract only the pages on this topic (text first; render a page to an image only when a figure matters). When a source is given, teach what it says — don't add facts, data or citations it doesn't support.
3. **Plan the outline** (in your head, not in chat): scenes of 1–3 minutes in a natural flow — hook → one idea per slide → worked example(s) on the whiteboard BEFORE any question → at most 2 interactive scenes, only where a hands-on model really helps → quiz → recap. At most 2 discussions in the whole class.
4. **Write `lesson.json`** (schema below) in `./classrooms/<short-name>/` under the working directory, unless the user or memory names another place.
5. **Build:** from that folder run `node <this skill's folder>/build.mjs lesson.json index.html`. It checks element ids, speakers, quiz answers and TTS-readability, then copies `katex/` beside the page. Fix every reported problem and rebuild until it prints `ok`.
6. **Deliver.**
   - With a Claude artifact publishing tool (for example `publish_files`): publish `index.html` **and every file in `katex/`** (`katex/katex.min.css` + `katex/fonts/*.woff2`, each served at its relative path — artifacts block stylesheets from other sites). Title = course title. Then declare the capabilities `{tts:{}, sample:{}, dictation:{}}` on the new artifact. Give the link in one line.
   - Without one: tell the user to open `index.html` in a browser (device voices, no live Q&A).
   - Either way, one line on use: Start class, answer the check cards as they pop up, ✋ to ask any time, Classmates on/off, Space = play/pause, ← → = scenes, ☰ = scene list, transcript and Copy notes.

## Lesson schema

```jsonc
{
  "title": "Boyle's Law",                    // ≤ 30 characters, a noun phrase
  "lang": "en",                              // teaching language (BCP-47)
  "learner": "IB Chemistry SL; simple words; examples before questions",   // optional
  "agents": [                                // teacher FIRST; 2–4 agents total
    {"id":"t","name":"Ms. Rivera","role":"teacher","voice":"rounded"},
    {"id":"k","name":"Kai","role":"student","persona":"curious","voice":"glassy"},
    {"id":"j","name":"Jo","role":"student","persona":"class clown","voice":"buttery"}
  ],
  "scenes": [
    {"type":"slide","title":"The rule",
     "elements":[
       {"id":"e1","kind":"bullets","items":["Volume halves → pressure doubles"]},
       {"id":"e2","kind":"formula","tex":"P_1V_1 = P_2V_2"},
       {"id":"e3","kind":"table","head":["P (kPa)","V (dm³)"],"rows":[["100","2.0"],["200","1.0"]]},
       {"id":"e4","kind":"svg","svg":"<svg viewBox='0 0 300 120'>…</svg>"},
       {"id":"e5","kind":"callout","text":"Temperature must stay constant."},
       {"id":"e6","kind":"text","text":"A plain sentence."}
     ],
     "script":[
       {"ask":{"guess":true,"id":"g1","q":"You squeeze a sealed syringe to half its volume. The pressure…","options":["halves","stays the same","doubles"],"answer":2}},
       {"spot":"e2","by":"t","say":"P one times V one equals P two times V two."},
       {"recall":"g1"},
       {"ask":{"q":"Volume goes from 4 to 2 dm³. Pressure was 100 kPa. Now?","say":"Volume goes from four to two. Pressure was one hundred. What is it now?","options":["50 kPa","100 kPa","200 kPa"],"answer":2,"hint":"Volume halved. What happens to pressure when volume halves?","explain":"Volume halved, so pressure doubles to two hundred kilopascals."}},
       {"by":"j","say":"So if I squeeze it, the gas gets heavier?"},
       {"by":"t","say":"Common idea, but no. Same particles, same mass. They just hit the walls more often."},
       {"by":"k","say":"Why does it stay the same number?"},
       {"board":"$P_1V_1 = P_2V_2$"},
       {"board":"!$V_2 = 1.0$ dm³"},
       {"laser":"e5","by":"t","say":"And temperature must not change."},
       {"explain":{"prompt":"Explain to a friend why pumping a bike tyre makes it hard.","model":"Pumping adds more air particles into the same space, so they hit the tyre walls more often, which means more pressure."}},
       {"discuss":{"topic":"Why does a sealed snack bag puff up on a plane?","prompt":"Think about outside pressure","by":"k"}}
     ]},
    {"type":"interactive","title":"Try it","html":"<!DOCTYPE html><html>…</html>",
     "script":[{"by":"t","say":"Drag the slider and watch the pressure."}]},
    {"type":"quiz","title":"Check yourself",
     "questions":[
       {"kind":"single","q":"Volume halves. Pressure…","options":["halves","doubles"],"answer":1,"explain":"They are inversely proportional, so pressure doubles."},
       {"kind":"multi","q":"Which must stay constant?","options":["Temperature","Pressure","Amount of gas"],"answer":[0,2],"explain":"Temperature and amount of gas."},
       {"kind":"short","q":"Explain with particles why squeezing a gas raises its pressure.","answer":"Same particles in less space hit the walls more often."}
     ],
     "script":[{"by":"t","say":"Quick check. Take your time."}]}
  ]
}
```

A script step may combine `spot`/`laser`/`board` with `say`; visuals happen first, then the line is spoken. `by` defaults to the teacher.

Learner turns (the class pauses until the learner answers or skips):
- `ask` — a one-question check card. `answer` = option index. Checks need `explain` and should have a `hint` (shown after the first miss; the second miss shows the answer). The learner also picks how sure they are; confident mistakes get extra attention. `say` = a speakable version of `q` when `q` has symbols.
- `ask` with `"guess":true` and an `id` — a prediction before teaching; not marked. A later `{"recall":"<id>"}` step says what they guessed and whether it was right, then the teacher explains.
- `explain` — explain-back: the learner types or dictates; in an artifact Claude says what they got right and the biggest gap, elsewhere `model` is shown.

## Writing rules

- **Slides are short; speech teaches.** Slides hold keywords: ≤ 5 bullets of ≤ 10 words, one formula, a table or a diagram. Explanations, transitions and encouragement go in `say`.
- **Point, then speak.** Put `spot` (long focus) or `laser` (quick point) on the step that explains that element. Spotlight every element at least once.
- **Speech must be readable aloud.** No LaTeX, `$`, `^`, `_` or maths symbols in `say`: write "P one V one", "meters per second squared", "leads to". Digits are fine. Maths goes in `formula` elements and `board` lines.
- **The whiteboard shows the working.** Worked examples go on `board` line by line: formula → known values → substitution → answer. LaTeX inside `$…$` (use `\dfrac` so fractions are full size); one value or step per line; start a line with `!` to highlight it (use it for the answer). The board is wiped each scene.
- **Examples before questions.** Show at least one full worked example before asking the learner to solve one.
- **The learner thinks every few minutes.** Watching is not learning.
  - **Guess first:** open the class's big idea, and every interactive scene, with a guess `ask` and come back to it with `recall` once the answer is taught. Wrong guesses still help.
  - **Check after each main idea:** one `ask` that makes them use the idea (predict, apply to a new case, pick the reason), never "does that make sense". 3–5 checks per class, the first within the first 3 minutes.
  - **Explain it back:** one `explain` near the end, aimed at someone from the learner's world.
  - Keep checks quick: one question, 3–4 options, wrong options that are real mistakes people make.
- **Classmates season, they don't lead.** At most one short classmate line per slide, in character: curious asks "why?", class clown makes a light joke, note-taker sums up, thinker connects ideas. The teacher has most lines, never puts words in the learner's mouth, and answers classmates kindly. Every classmate line must still make sense if classmates are switched off.
- **One classmate gets it wrong.** Once per class, a classmate states a common misconception about the topic in their own voice; the teacher corrects it kindly and says why it is tempting.
- **`discuss` is always the last step** of its script. The page pauses and opens a chat: live replies from Claude in an artifact, a "think about it" prompt elsewhere.
- **Diagrams** are hand-written inline SVG: a `viewBox`, labelled parts, dark strokes readable on white, no external references or scripts.
- **Interactive scenes** are one complete HTML document with inline CSS and JS only (no network, no libraries), real controls (sliders, buttons) that visibly change a model, and live numbers. It runs in a sandboxed frame. Aim for under 150 lines. The build syntax-checks its scripts; the page reports crashes, so test every control path you write.
- **Quizzes:** 3–5 questions mixing `single`, `multi` and `short`. `answer` is an option index (array for `multi`, model answer text for `short`). Every choice question gets an `explain`, written to be read aloud: the teacher walks through every miss.
- **Compute every number** in examples, checks, tables and simulations (run it in node or Python) before writing it. Never estimate.
- **Voices:** `rounded`, `airy`, `glassy`, `buttery`; give each agent a different one.
- **Size:** a 15-minute class is roughly 80–120 `say` lines.

Teaching design adapted from [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC) (MIT).
