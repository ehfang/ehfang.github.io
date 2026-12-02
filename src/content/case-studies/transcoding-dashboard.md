| | |
|---|---|
| **Role** | Dashboard and integration lead. I built the Streamlit app on top of the team's model, redesigned its interface, added a local LLM assistant that explains the estimates, and led the demo. |
| **Team** | Allen Hart, Bo Shao, Shuyuan Dong, and me (EM/ISE 538, Practical Machine Learning, NC State) |
| **Timeline** | Aug – Dec 2026 |
| **Methods** | Interface redesign, information hierarchy, visual encoding of uncertainty, LLM explanation design with guardrails |
| **Tools** | Streamlit, Python, Altair, LightGBM, Llama 3.2 (3B) via Ollama |
| **Output** | Working dashboard, class presentation and demo, final report |

---

## At a glance

- **The users:** platform engineers who need to know how much CPU it will take to turn one uploaded video into several output versions, before they spend it.
- **The model was already good.** The team's LightGBM model predicted CPU time with calibrated 90% ranges. The first dashboard just didn't make those numbers easy to act on.
- **The redesign follows the task.** A sidebar and three tabs became **one page with three numbered steps**: choose a video, see what each version costs, plan against a budget.
- **Every number stayed the same.** All the math moved into a separate file, copied line for line, so the redesign could only change how results are shown.
- **An assistant that explains, never predicts.** A local Llama 3.2 model explains the estimate in plain language, using only numbers already on the page.

---

## The starting point

![The original dashboard: a sidebar of inputs and three tabs, with raw video IDs, a plain table, and three number cards](dashboard-before.jpg)
*The first version. It worked, but it read like a model output, not a planning tool.*

- **Inputs and results were split** between a sidebar and three tabs, so you had to remember what you set on one side while reading the other.
- **Raw IDs** like `08EV-X022WI` meant nothing to a person picking a video.
- **Results were numbers without judgment.** "At risk" sat in a card next to two other numbers, without saying *why* it was at risk.
- **The test encode was a number box** where 0 meant "none," a convention you'd only know from the label.

---

## The redesign

![The redesigned dashboard header and step 1: "Choose a source video" with plain-language sample labels and property chips](dashboard-after-top.jpg)
*One page, three numbered steps, in the order an engineer actually works.*

### 1. Name things the way people talk about them

Video IDs became labels like "Sample 1 · H.264 · 360p · 297 kbps," with chips for codec, resolution, bitrate, frame rate, and length. You can tell what you picked at a glance.

### 2. Show the whole cost space at once

![Cost map: a heatmap of predicted CPU seconds by codec and resolution, with long jobs outlined in orange and a one-sentence summary](dashboard-after-costmap.jpg)
*Color shows cost; an orange outline marks settings that may exceed the long-job limit.*

The plain table became a **color-coded heatmap** with the value in every cell. Settings whose 90% range might exceed the long-job limit are **outlined**, so the risky ones stand out without a separate tab. A summary sentence does the first reading for you: the cheapest codec, how much more H.264 costs than FLV at 1080p, and how many settings are flagged.

### 3. Say what the result means, and why

![Budget plan: each version's prediction and 90% range as bars, an "At risk" banner explaining why, and a total bar with the budget line](dashboard-after-budget.jpg)
*The status banner explains itself: "fits the 200 s budget with 10 s to spare, but the 90% range reaches 248 s."*

- A **colored status banner** (Within budget / At risk / Over budget) says *why* in one sentence.
- Each version gets a **bar with its prediction and 90% range**, and, for sample videos, the measured time as an orange dot. Uncertainty is visible instead of hidden in a "High s" column.
- A **total bar with a budget line** shows how much room is left at a glance.
- The test encode became an **on/off switch**. Sample videos fill in their real measured value, and the app shows the scaling factor (here × 0.74).

### 4. Accessible by default

The theme uses a **colorblind-friendly palette** with light and dark modes and higher-contrast text, instead of Streamlit's defaults.

---

## Adding an assistant that can't make things up

The course required graduate teams to add an LLM component. The risk with an LLM next to a prediction model is obvious: it might invent or "recompute" numbers. I designed it so it can only explain.

![The "Ask about this estimate" panel with Llama 3.2's plain-language explanation and a label saying it explains the model's numbers and doesn't make predictions](dashboard-after-assistant.jpg)
*A real answer from the local model. Every figure in it is on the page.*

- **It only sees numbers already on screen:** the video, the budget, the total and its range, the status, each version's prediction, and the main cost drivers.
- **Recommendations are calculated in Python, not by the model.** The app works out options like "drop the most expensive version → new total X s," and the model picks one. It never does its own math.
- **It runs locally** (Llama 3.2 3B through Ollama): free, offline, and no data leaves the laptop.
- **It's always labeled.** Every answer says it was written by Llama 3.2 and that it explains, not predicts. If Ollama isn't running, a rule-based explanation appears instead, labeled *"Template explanation (not AI-written)."*
- **It knows when it's stale.** If you change the inputs after asking, the app says the answer is out of date.

---

## What I learned

- **Separate the math from the interface first.** Moving every calculation into its own file before touching the layout meant I could redesign freely and prove the numbers didn't change.
- **Uncertainty is part of the answer.** Showing each 90% range as a bar, and the budget as a line, made "at risk" understandable instead of alarming.
- **Constrain the LLM by design, not by prompt alone.** Giving it only on-screen numbers and pre-computed options did more for accuracy than any instruction could.

## What I'd do next

- **Test it with the people it's for.** A short task-based usability test with platform engineers would show whether the three-step flow matches how they actually plan.
- **Check the assistant at scale.** Ask for many explanations and verify that every number matches the screen, rather than relying on a few spot checks.
