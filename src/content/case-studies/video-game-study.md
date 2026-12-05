| | |
|---|---|
| **Role** | Lead researcher. I designed the study, wrote the IRB protocol, recruited everyone, ran all 46 sessions, and did the analysis. |
| **Timeline** | May 2024 – present (data collected Sep 2025 – Aug 2026) |
| **Methods** | Between-subjects experiment, cognitive tests before and after play, eye tracking, NASA-TLX and PANAS surveys, semi-structured interviews, thematic analysis |
| **Tools** | Pupil Labs Core, Python (data pipeline), R (ANCOVA), Claude (first-pass interview coding, checked by me) |
| **Output** | HFES 2026 paper and poster (first author); journal manuscript in preparation |

---

## At a glance

- **46 adults** played 30 minutes of a story game, a real-time strategy (RTS) game, or a first-person shooter (FPS), with cognitive tests before and after.
- **The games felt very different.** FPS players rated time pressure 2.4× higher than the story-game group, and their eye movements during play looked different too.
- **Players felt an effect the tests didn't show.** None of the 18 FPS players said the game had no effect on their test performance, yet the tests showed no difference between games.
- **Lesson for any product team:** people's confident explanations of their own performance can be wrong, so pair what people *say* with what they *do*.

---

## The question

Some studies suggest that playing action games is linked to better attention. But most compare long-time gamers with non-gamers, or use 8 to 50 hours of training. I wanted to know something smaller and more practical: **does a single 30-minute session change how well you do right afterward, and does the type of game matter?**

Instead of a passive control (like watching a video), I used an **active control**: everyone played a game. That way, any difference would come from *what kind* of game it was, not from playing vs. not playing.

**Research questions**

1. How did players attend to and experience each game? *(interviews, eye tracking, surveys)*
2. Did 30 minutes of an FPS or RTS game change performance on the cognitive tests that followed, compared with a story game?

---

## How I ran it

![Session flow: pre-test, 30 minutes of play, post-test, surveys, interview, with eye tracking throughout](vg_fig1_session-flow.png)
*Each participant came in for one 2-hour session.*

- **Three game conditions, randomly assigned:** Scarlet Hollow (story, control), Age of Mythology: Retold (RTS), and Ultrakill (FPS). Story 14, RTS 14, FPS 18. 28 were regular action-game players and 18 were not.
- **Four cognitive tests, before and after play:** flanker (selective attention), 1-back and 2-back (working memory), and task switching.
- **Eye tracking throughout,** so I could see how each game used the eyes during play, not just afterward.
- **Surveys after play:** NASA-TLX for workload and PANAS for mood.
- **A semi-structured interview at the end:** what was stimulating, boring, or taxing about the game, which abilities it used, and whether they thought it affected their test performance.
- **Privacy:** every participant's data was linked only to a participant number, and no master list linking names to numbers was kept.

### Why mix methods?

Test scores can tell you *whether* something changed. They can't tell you how the session felt or what people thought was happening. Interviews and surveys capture experience, and eye tracking shows behavior people can't report. Putting them side by side is what turned up the main finding.

---

## Analysis

**Quantitative.** I built a Python pipeline that paired, checked, and scored **20,540 test trials**, then ran ANCOVAs in R on post-test scores, adjusting for pre-test score and player status. Surveys were compared with one-way ANOVAs and Bonferroni-corrected contrasts.

**Qualitative, with an AI-assisted first pass.** I coded all 46 interviews using inductive thematic analysis. To move faster, I had Claude do a first coding pass. Then I **checked every code against the transcript lines it rested on** and corrected it myself. Along the way I:

- **Logged every codebook change and why.** For example, one catch-all code covered 111 answers, so I replaced it with specific codes (enemies, weapons, resource management, story choices, and so on).
- **Flagged 49 answers as prompted** by the interviewer, so they wouldn't be over-counted.
- **Flagged three codes** that rested on my memory of the session rather than the transcript.

The result was 506 coded rows, one per participant per question, with an audit trail a reviewer can follow.

---

## What I found

### 1. Each game felt demanding in its own way

Players described each game as using different abilities, just as the games were chosen to. Task switching came up for 12 of 13 RTS players who answered and for none of the story players. FPS players talked about tracking enemies (11 of 18).

The FPS also felt the most intense. Time pressure was 60.6 vs. 25.7 for the story game, effort was 63.1 vs. 33.9, and negative mood was higher too.

> "there's a lot of moving parts, there's enemies you have to keep track of" — FPS player

### 2. Their eyes showed it too

![Saccades per second and fixation duration by game](vg_fig3_eye-movements.png)

During play, FPS players made **44% fewer saccades per second** than story players and held each fixation longer (250 vs. 161 ms). Their eyes stayed locked near the center of the screen, which some described in their own words:

> "my focus is on the center point of the screen, on the reticle… my eyes just didn't even move." — FPS player

*Rigor check:* the pupils also differed between games, but I checked that against screen brightness from the eye tracker's scene camera and reference videos of each game. Brightness largely explained the difference, so I didn't treat it as a cognitive effect.

### 3. Players felt a change that the tests didn't show

![Three panels: time pressure by game, percent who believed the game changed their performance, and flanker differences with confidence intervals crossing zero](vg_fig2_felt-believed-measured.png)

- **None of the 18 FPS players said the game had no effect** on their test performance, compared with 7 of 14 story players.
- **39 of 46 gave a game-related reason,** like feeling "locked in" (18), feeling tired (17), or carrying over a skill (6).
- **Measured performance did not differ** between game conditions on any test.
- **Beliefs pointed in different directions.** Every test except the 1-back was called "better" by some players and "worse" by others. Only 6 people mentioned the scores they saw on screen.
- **13 people raised practice with the tests** as an explanation on their own:

> "I feel like I did better… but I don't know if that was because of the game, or because I had more practice with that."

---

## Why it matters

- **For researchers:** a short game session changes how people *feel* much more than how they *perform*. Single-session studies should measure both, and shouldn't treat self-reported effects as evidence of real ones.
- **For product and UX teams:** users often give confident, sensible-sounding reasons for their own performance ("that made me faster," "that tired me out") that the behavioral data doesn't back up. Pairing interviews with behavioral measures is how you catch the gap.

---

## What I'd do differently

- **Ask open-ended questions before naming abilities.** One interview question named each ability ("Did the game use your working memory?"), which made those answers prompted by design. I'd ask what they noticed first, then probe.
- **Script the fatigue follow-up.** It was asked unevenly, so I treated those counts as weak.
- **Add a second coder on a subset.** I was the only human coder. The audit trail helps, but an agreement statistic would make the qualitative findings stronger.
- **Plan for the effect size I could actually detect.** With 13 to 18 people per game, the study could only rule out large effects (about d = 1.0). A null result is informative about big effects, not small ones.
