# ERP, explained — *Nosipho's pitch*

An interactive, scroll-driven story that explains what an ERP is (for someone who's never heard the term) and shows what I can build — all in one self-contained web experience.

You follow **Thandeka**, a manager drowning in disconnected spreadsheets, as her company comes together into one connected system. Along the way it shows the things most ERPs *can't* do: a proactive AI assistant that comes to you, software that moulds to how you work, and dashboards that build themselves on request. It closes with who built it.

## Highlights

- **Scroll-driven narrative** — 11 scenes built with GSAP + ScrollTrigger (pinned, scrubbed, reveals).
- **3D hub** — a Three.js scene where five departments orbit a glowing core, with live data "packets" flowing between them.
- **AI agent cinematic** — an assistant orb scans the departments, spots a problem, and flies to you as a notification.
- **Self-building dashboard** — type a question, watch a dashboard assemble itself.
- **Editorial design** — Mastercard-inspired warm cream canvas with a complementary teal/coral palette.

## Run it

It's fully self-contained (libraries loaded via CDN). Either:

- Open `index.html` directly in a browser, **or**
- Serve the folder: `python -m http.server 5577` then visit `http://localhost:5577`.

## Stack

Plain HTML / CSS / JS · [GSAP](https://gsap.com) + ScrollTrigger · [Three.js](https://threejs.org) · [Sofia Sans](https://fonts.google.com/specimen/Sofia+Sans)

---

Built by **Nosipho Hlikhla** — App Developer & AI Engineer.
