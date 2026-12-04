# Research behind version 1.1

In December 2026 I compared Classroom with 12 other AI tutors, Claude skills and studies. Classroom was the only free, no-API-key skill that plays a full narrated class. Its weak spot was that the learner mostly watched: the first question came after about 15 minutes.

Version 1.1 adds what the strongest tutors share:

| Change | Where the idea comes from |
| --- | --- |
| Guess before an idea is taught, then hear if you were right | [claude-tutor](https://github.com/TakeOff-Team/claude-tutor) "guess first"; [private-tutor](https://github.com/moathmalawadhi-lab/private-tutor) "predict before you move the slider" |
| A quick check after each idea, with a hint before the answer | claude-tutor's hint ladder; [ChatGPT study mode](https://openai.com/index/chatgpt-study-mode/) knowledge checks |
| Sure / think so / guessing on every check and quiz question | claude-tutor: confident mistakes, once corrected, are remembered especially well |
| Help arrives after a miss, with no extra click | Khanmigo's fix after a [two-year study](https://www.kqed.org/mindshift/66662/students-didnt-get-answers-from-khanmigo-they-didnt-want-its-questions-either) found students quit a tutor that only asked questions |
| Explain it back in your own words | claude-tutor; [Claude Learning mode](https://www.anthropic.com/news/introducing-claude-for-education) |
| Build-time syntax check of every simulation, and crash reporting in the page | [OpenMAIC issue #1622](https://github.com/THU-MAIC/OpenMAIC/issues/1622): simulations that looked fine but did nothing |
| A classmate voices a common misconception | [Google Learn Your Way](https://research.google/blog/learn-your-way-reimagining-textbooks-with-generative-ai/) audio lessons |
| Classmates on/off | [OpenMAIC issue #152](https://github.com/THU-MAIC/OpenMAIC/issues/152) and [#155](https://github.com/THU-MAIC/OpenMAIC/issues/155): users wanted a solo class |

Next on the list: spaced review days later, diagrams that build step by step, better voices on the public demo, and longer classes.

Evidence that a tutor designed this way works: [Kestin et al. 2025](https://www.nature.com/articles/s41598-025-97652-6). In that study, a tutor built on active-learning principles beat in-class active learning, and students learned more in less time.
