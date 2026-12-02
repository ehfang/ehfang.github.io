| | |
|---|---|
| **Role** | Designer and developer. I built the app in Unity, designed its interaction and interface, wrote and evaluated the hazard prompt, and ran the live demo. |
| **Timeline** | Aug 2025 – Oct 2026 |
| **Platform** | Meta Quest 3, mixed reality (passthrough), hand tracking |
| **Methods** | Interaction design for hands-free use, iterative prompt design, evaluation against expert-annotated images |
| **Tools** | Unity 6, C#, Meta XR and Interaction SDKs, Passthrough Camera API, OpenAI GPT-4o |
| **Output** | Live demo at the HFES 2026 Extended Reality Showcase; [open-source code on GitHub](https://github.com/ehfang/ar-hazard-recognition) |

---

## At a glance

- **Look, press, read.** A worker presses a button floating in front of them. The headset sends what it sees to GPT-4o and shows the OSHA Focus Four hazard it found, plus a checklist to fix it, right in their view.
- **Precision first.** I tested 10 prompt versions on the same 42 images (60 expert-annotated hazards). False alarms dropped from **25 to 5**, and precision rose from **63% to 88%**.
- **The trade-off was on purpose.** Recall fell from 70% to 62%. A safety tool that cries wolf gets ignored, so I chose fewer, more trustworthy flags.
- **No controllers.** Everything works with hand tracking, so the worker's hands stay free.

---

## The problem

Most construction deaths in the U.S. come from four hazards that OSHA calls the **Focus Four**: falls, struck-by, caught-in/between, and electrocution. Spotting them on a busy site takes training, experience, and attention, and all three run short when someone is new to the job or focused on a task.

I wanted to know whether a headset could act as a second set of eyes, without getting in the way of the work.

---

## What it does

![The user presses Scan; the panel shows "Scanning", a Struck-by checklist appears and steps are checked off, the panel is moved closer, then a second scan returns a Falls checklist](walkthrough-scan.gif)
*Unity editor capture of the real app. The photo stands in for the headset's passthrough view; the checklists are GPT-4o's actual responses, rendered by the app's interface.*

1. **Press** the scan button with a fingertip, or point and pinch from a distance.
2. The app captures the passthrough camera frame and sends it to **GPT-4o** with a hazard-recognition prompt.
3. The panel shows the **hazard category**, a one- or two-sentence **summary** of the visual cue, and a **mitigation checklist** where every step ends in a physical *"Verify:"* check.

---

## Design decisions

### A button you can see, touch, or reach from a distance

Starting a scan is a large button on the panel. You can push it with a fingertip, or point at it and pinch from across the room. A visible button is easier to discover and explain to a first-time user than a gesture you have to remember, and its hover, press, and release colors confirm the input before anything happens.

### A checklist, not a paragraph

![Struck-by checklist over a crane lift, with the first step checked off and moved to the bottom](struck-by-4-step-checked.jpg)
*Each step starts with a verb and ends with a check you can see or touch. Checked steps move to the bottom.*

The output is written to be **acted on**. Checking a step strikes it through and moves it to the bottom, so what's left to do is always at the top.

### Placed below the line of sight

The panel appears about 0.6 m in front of the user and slightly below eye level, so it sits **under** the hazard being inspected instead of on top of it. It stays put while you look around, but if you walk more than 1.5 m away or leave it out of view for 3 seconds, it glides back. You can grab its handle, up close or from a distance, and wherever you leave it becomes the new default.

### Out of the way when you need to look

![Panel minimized to a small "Checklist ready" status slip](struck-by-5-minimized.jpg)
*Minimized, the panel shrinks to a status slip so it doesn't block the view.*

Because the app runs in passthrough, the user keeps seeing the real site the whole time. The panel is a small overlay, not a replacement for their view.

### Honest system status

The user always knows what the system is doing: a scanning message with the expected wait ("Results usually take 3–6 seconds"), a status slip when minimized, and failures explained in a sentence ("Couldn't reach OpenAI. Check that the headset is connected to Wi-Fi") rather than silence.

---

## Making the model trustworthy

A general-purpose model will happily "find" hazards that aren't there. For a safety tool, false alarms are expensive: people learn to ignore them.

### How I evaluated it

I ran every prompt version on the **same 42 construction images**, drawn from OSHA Training Institute Focus Four training materials. Experts had annotated **60 hazards** across them. A separate grading model (GPT-4.1) matched each predicted hazard to the expert annotations, and I counted true positives, false positives, and misses.

| Version | Precision | Recall | False alarms | Missed |
|---|---|---|---|---|
| Baseline | 63% | 70% | 25 | 18 |
| v1 | 57% | 68% | 31 | 19 |
| v2 | 73% | 67% | 15 | 20 |
| v3 | 71% | 70% | 17 | 18 |
| v4 | 69% | 67% | 18 | 20 |
| v5 | 81% | 63% | 9 | 22 |
| v6 | 76% | 62% | 12 | 23 |
| v7 | 75% | 72% | 14 | 17 |
| v8 | 67% | 70% | 21 | 18 |
| **v9** | **88%** | **62%** | **5** | **23** |

The biggest gain was on **falls**, the most common category: false alarms dropped from 11 to 1, and precision went from 54% to 92%.

### What the prompt does

- **Evidence gate.** Only report a hazard if there's a cue "a reviewer could literally circle in the image." If not, leave it out.
- **No guessing about what's missing.** Don't claim "no guardrail" unless the view really shows it; say "not clearly visible from this view" instead.
- **Confidence is about what's visible,** not about how dangerous the scene might be.
- **Strict JSON output,** so the app can turn the answer into a checklist reliably.

The prompt in the demo app is a later revision that keeps the same evidence-gate approach. It wasn't re-scored on this image set.

---

## What I'd do differently

- **Check the grader.** A model judged which predictions matched the experts. I'd have a person verify a sample of those matches.
- **Re-score the shipped prompt** on the same 42 images, so the numbers describe exactly what the demo runs.
- **Make it model-agnostic.** The app is built directly on GPT-4o, which OpenAI is retiring from its API in January 2027. One input/output contract with swappable models would protect against that.
- **Keep images on site.** Sending site photos to a cloud API raises privacy questions (workers' faces, client property). A local open-weight model would keep images on the device or the company network.
