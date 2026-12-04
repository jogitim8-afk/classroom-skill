# Classroom — a Claude skill that teaches you anything

Ask Claude *"teach me compound interest"* and it builds you a class: narrated slides, a teacher and AI classmates who talk, a chalkboard with worked examples, a hands-on simulation, a quiz that marks itself, and a ✋ button to ask questions mid-lesson.

![A class in progress: a compound interest worked example on the chalkboard while a classmate makes a joke](docs/screenshot.jpg)

**Demo:** https://jogitim8-afk.github.io/classroom-skill/examples/compound-interest/ — the example class running on your device's voices.

## Features
- **Narrated slides** with a spotlight and laser pointer that follow what the teacher is saying
- **AI classmates** (curious one, class clown, …) in their own voices, who chime in now and then
- **Chalkboard** where worked examples are written line by line: formula → numbers → answer
- **Hands-on activities**: small simulations with sliders, built for each topic
- **You think every few minutes, not just at the end**:
  - **Guess first**: predict before an idea is taught; the teacher tells you later if you were right
  - **Quick checks** after each idea: a hint on the first miss, the worked answer on the second
  - **How sure were you?** Sure / think so / guessing on every check, so confident mistakes get the most attention
  - **Explain it back** in your own words (typed or spoken); Claude tells you what you nailed and what's missing
- **Quizzes**: single choice, multiple choice and written answers; the teacher talks you through every miss
- **A classmate who gets it wrong** once a class, so you hear the common mistake corrected; or switch classmates off for a solo lesson
- **Raise your hand ✋** any time: the teacher answers out loud, with your voice or typing
- **Discussions** that pause the lesson for a real back-and-forth
- Transcript + *Copy notes*, keyboard controls (Space, ← →), progress remembered, phone layout

## How it works
```
"teach me X"  →  Claude writes lesson.json  →  build.mjs checks it + fills player.html  →  one page
```
Claude writes the whole lesson itself, so there is **no API key and no cost**. `build.mjs` catches mistakes before you see them: missing slide elements, wrong quiz answers, maths symbols in spoken lines, and simulations whose code would crash. If an activity still breaks while you use it, the page tells you instead of sitting there dead.

The teaching design follows what learning research says works: answering from memory, guessing before being taught, explaining back, and checking confidence. See [docs/research.md](docs/research.md) for what was compared.

| Where the page runs | Voices | ✋ questions, discussions, written-answer marking |
|---|---|---|
| Published as a Claude artifact | Claude voices | Live, answered by Claude |
| Opened as a normal file / website | Your device's voices | Model answers only |

## Install (Claude Code)
You need [Claude Code](https://claude.com/claude-code) and [Node.js](https://nodejs.org) (for the build step).

**macOS / Linux**
```bash
git clone https://github.com/jogitim8-afk/classroom-skill.git
mkdir -p ~/.claude/skills
cp -r classroom-skill/skill ~/.claude/skills/classroom
```

**Windows (PowerShell)**
```powershell
git clone https://github.com/jogitim8-afk/classroom-skill.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse classroom-skill\skill "$HOME\.claude\skills\classroom"
```

No git? Click **Code → Download ZIP** on this page, unzip it, and copy the `skill` folder to `~/.claude/skills/` renamed to `classroom`.

## Use
Start Claude Code and say *"teach me photosynthesis"*, *"make a class on chapter 3 of my textbook"*, or type `/classroom`. Claude writes the lesson, builds it, and gives you a link (in the Claude app) or an `index.html` to open in your browser.

**Controls:** Start class · ✋ ask a question any time · Space play/pause · ← → change scene · ☰ scene list, transcript and Copy notes.

## Update
Run `git pull` in the `classroom-skill` folder, then copy `skill` over again.

## Files
- `skill/SKILL.md`: the instructions Claude follows: steps, lesson format and teaching rules
- `skill/player.html`: the classroom page every lesson plays in
- `skill/build.mjs`: checks a lesson and builds the page
- `skill/katex/`: maths rendering ([KaTeX](https://katex.org))
- `examples/compound-interest/`: an example lesson and its built page

## Credits
- Teaching design adapted from [OpenMAIC](https://github.com/THU-MAIC/OpenMAIC) by THU-MAIC (MIT): scene types, spotlight/laser narration, teacher + classmate roles, speech rules. No OpenMAIC code is included.
- [KaTeX](https://katex.org) (MIT), fonts [Lexend](https://fonts.google.com/specimen/Lexend) and [Caveat](https://fonts.google.com/specimen/Caveat) (SIL Open Font License). See [NOTICE.md](NOTICE.md).

## License
MIT. See [LICENSE](LICENSE).
