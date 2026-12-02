| | |
|---|---|
| **Role** | Qualitative researcher. I did all the qualitative coding and thematic analysis of the student evaluation (30 think-aloud sessions and 15 interviews), and coded the experts' A/B preference explanations. I didn't run the sessions. |
| **Team** | Interdisciplinary team led by 3 PIs from industrial engineering, design, and education |
| **Timeline** | Aug 2023 – Jul 2025; manuscript revision ongoing |
| **Methods** | Think-aloud usability testing, task-difficulty coding, semi-structured interviews, inductive thematic analysis, PSSUQ, NASA-TLX, A/B testing with bipolar laddering (experts) |
| **Tools** | Dedoose, Excel, Meta Quest 2, CAVE |
| **Output** | Weekly findings to the team; IJHCI manuscript in preparation (second author); HFES 2025 talk on a related think-aloud study |

---

## At a glance

- **15 first-year college students** used both versions of Scale Worlds and thought aloud while doing guided tasks, then sat for an interview.
- **Liked isn't the same as discovered.** 14 of 15 students liked the headset's progress panel, but 13 didn't realize they could interact with it until someone told them.
- **The same feature changed difficulty across platforms.** Scaling was easy on the headset, but 13 of 15 students needed real help with it in the CAVE.
- **Interviews alone would have missed most of this.** Students called the app easy and effective in interviews. The think-aloud showed where they actually got stuck.

---

## Context

Size and scale come up across science, from cells to whales to planets, but textbooks struggle to show sizes people can't see in daily life. **Scale Worlds** is a VR app that lets learners shrink and grow between "worlds," each a power of ten apart. They can compare entities like an acorn, a human, and a whale while watching the numbers change.

The app runs on two very different platforms:

- **HMD:** a Meta Quest 2 headset with hand-held controllers. Portable, and you can teleport around.
- **CAVE:** a room where the virtual world is projected on three walls and the floor. You can see your own body, but you stand in a fixed spot.

The team's challenge was balancing **usability** (simple, fast, clear) against **learning theory** (embodied interaction, reflection). Those goals sometimes pull in opposite directions.

**Research questions for the student evaluation**

1. Could students use the app's features with little or no help?
2. Which features did students actually use to judge size and scale?

---

## Approach

![Evaluation framework: analytical evaluation with usability experts, then formative evaluation with target users, with the techniques used in each](evaluation_figure_B_blush_1.png)

The project used a two-stage framework: **usability experts first, then real students.**

- **Experts** compared design alternatives (A/B testing). For each one they gave a like/dislike rating from −10 to +10 and explained why (bipolar laddering).
- **Students** did guided tasks on both platforms while thinking aloud. They then filled out the PSSUQ (usability) and NASA-TLX (workload), and finished with a 14-question interview.

### How I coded the think-aloud

For each feature, I coded two things from the recordings:

- **Sentiment:** what students said about it, positive or negative.
- **Task difficulty:** how much help they needed. Easy meant little or no guidance, medium meant moderate guidance, and hard meant step-by-step help.

Coding help needed, not just opinions, mattered. A student can say a feature is "simple" and still need to be walked through it.

I then grouped the codes into themes that answer the two research questions: **usability strengths**, **usability barriers**, and **support for judging size and scale**. The interviews got their own inductive thematic analysis. For every code I reported both how many comments there were and how many students made them.

---

## What I found

### 1. Students liked features they didn't know they could use

On the headset, **14 of 15 students commented positively on the progress panel**, which shows your current scale. But **13 of 15 didn't think it was interactive** until prompted:

> "I do not think it is interactable. There isn't anything showing that I can interact with it."

Similarly, 7 students didn't think to visit the scenic view until prompted. **The problem wasn't usability, it was discoverability.** Nothing signaled that these features could be used.

### 2. The same interaction got harder when the platform changed

![Heatmap of task difficulty by feature on HMD and CAVE](SW-FE_fig_task-difficulty_B.png)
*Share of attempts that were easy, medium, or hard, by feature and platform.*

- **On the headset, scaling was the easiest feature:** 76% of attempts were easy, and every student scaled without help at some point.
- **In the CAVE, scaling was the hardest:** only 21% of attempts were easy, and **13 of 15 students needed moderate or substantial help.** The issue was dragging a decimal that gave no visual cue it could move:

> "The decimal doesn't highlight, so I don't know that you can move it."

- **On the headset, the controller-based interactions caused the most trouble.** Teleporting, grabbing the height stick, grabbing and stacking, and the progress panel each needed help for 10 or 11 of the 15 students.

### 3. When the app didn't respond, students blamed themselves

In interviews, **8 of 15 students described times the app didn't act on what they meant to do**, mostly during scaling and grabbing. Many put it on themselves:

> "Sometimes, but that was either because I wasn't pointing at it correctly or wasn't close enough…"

The think-aloud caught the same problem from the other side. Students weren't sure whether an input had registered:

> "it looked like it didn't work at first, so I pressed it again and then I just got zoomed forward."

When users blame themselves, they don't report the problem as a bug. **Missing feedback on input** showed up as user error.

### 4. In the CAVE, students used their own bodies as a ruler

**7 students used their own bodies** to judge size in the CAVE:

> "you can walk around and physically see how small things are compared to your foot"

On the headset, students compared sizes by stacking entities (9) and from the broader view (8). **Each platform supported size judgment differently.** Being physically present was a learning feature, not just a comfort feature.

### 5. Students rated it usable, with less workload in the CAVE

- **PSSUQ:** students rated both versions favorably (CAVE 1.60, HMD 1.76 on a 1–7 scale where lower is better).
- **Interviews:** 11 of 15 didn't find the app cognitively challenging. Those who did pointed to the content ("viewing things in a new way"), not the interface.
- **NASA-TLX:** workload was higher on the headset than in the CAVE (41.4 vs. 29.6).

### Expert A/B tests: the "best" design depended on the platform

Usability experts preferred simultaneous over staggered scaling animations, and buttons over hand gestures, on both platforms. But **their favorite visual design flipped between devices.** On the headset they liked the path design most and the forest least, while in the CAVE the forest was their favorite. I coded the reasons behind those ratings, which helped the team weigh usability against learning-theory goals for each platform rather than picking one design for both.

---

## Why the mix of methods mattered

Each method caught something the others missed:

| Method | What it showed |
|---|---|
| **Questionnaires** | Overall, the app was usable and the headset was more demanding. |
| **Interviews** | Students thought it was easy and effective, and blamed themselves for glitches. |
| **Think-aloud + difficulty coding** | Exactly where they got stuck, which features they never discovered, and how much help each feature needed. |
| **Expert A/B tests** | Which design alternatives to keep, and why the answer differed by platform. |

If the team had relied on questionnaires and interviews alone, the app would have looked nearly problem-free.

---

## Design implications

- **Signal what's interactive.** Add a highlight, hover state, or animation to the progress panel and the CAVE decimal so students can find them without being told.
- **Confirm every input.** Give immediate visual or haptic feedback when a teleport, grab, or scale registers, so students stop retrying and stop blaming themselves.
- **Design per platform.** An interaction that's easy with a controller can be hard in a CAVE. Each platform needs its own testing, not a straight port.
- **Lean into the body in the CAVE.** Students already use their bodies as a size reference, so the design can build on that.

---

## What I learned

- **Tie themes to the research question.** My first coding scheme mixed different kinds of codes (opinions, difficulty levels, features). In revision, I reorganized everything around the two research questions: strengths, barriers, and size judgment. That made the findings much easier to act on.
- **Don't compare groups that aren't comparable.** Experts and students evaluated different versions of the app with different expertise. Comparing their scores directly would suggest an "improvement" the design can't prove. I now report each group's results as a separate, complementary perspective.
- **Counterbalance platform order.** Students always used the headset first, and 6 of them used what they'd learned there to figure out the CAVE. Next time I'd counterbalance the order.
