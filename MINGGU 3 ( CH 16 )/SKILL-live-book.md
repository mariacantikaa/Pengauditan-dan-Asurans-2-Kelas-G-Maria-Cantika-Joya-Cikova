---
name: live-book-creator
description: Create single-file 3D interactive educational pop-up books in HTML/JS from lesson materials, curricula, or textbook pages. Use when the user asks to build a "كتاب حي" (Live Book), an interactive 3D textbook, educational simulation pop-up book, or interactive HTML lesson module without external dependencies.
---

# Live Book Creator (صانع الكتاب الحي)

Turn textbook lessons into interactive, 3D paper pop-up style educational web modules contained within a single, standalone HTML file.

## Core Purpose

Transforms textbook lessons into a 3D book that appears open on a desk, where mechanical/paper-cut pop-up models rise from pages with interactive controls (sliders, levers, dials, switches), dynamic physics/mathematical calculations, and guided pedagogical discovery.

## When to Use

- User requests creating a "كتاب حي" (Live Book) or interactive lesson book.
- User provides lesson images/PDFs/topics and wants an interactive simulation with pop-up book aesthetics.
- User wants an interactive learning app running offline in a single HTML file (No external CDN/JS dependencies).

## Structural Architecture & Sections

Every Live Book contains **4 to 5 Chapters**, where each chapter is a two-page spread:

1. **Right Page (Explanation & Theory):**
   - Hook / Essential question.
   - Bite-sized explanations (1-3 sentences per paragraph).
   - Prominent scientific/mathematical formulas.
   - Margin note / Sticky note callout.
   - "توقع ثم اكشف" (Predict then Reveal) pull-tab / flap hiding answers or common misconceptions.

2. **Left Page (Interactive Pop-Up Lab):**
   - Pop-up mechanism aesthetic: Sketched/papercraft style using HTML5 Canvas or SVG, drop shadows, and 3D paper elevation effect (`transform: rotateX(...) translateZ(...)`).
   - Sliders, toggle switches, or interactive parameters.
   - Live numeric readouts computed in real-time from official formulas.
   - Non-computational lessons use layer-peelable diagrams (Biology), animated maps/timelines (History), sentence-parsing blocks (Language), or reaction vessels (Chemistry).

3. **Final Chapter:**
   - Gamified challenge / mini-game with score calculation, star ratings, and instant feedback.

## Key Feature Requirements

- **Stand-alone HTML:** Pure HTML, CSS (3D transforms, perspectives), and Vanilla JS. No external CDN libraries (no three.js, no external font CDNs) to ensure 100% offline functionality.
- **RTL & Typography:** Fully Right-to-Left Arabic layout. Ensure all numbers, formulas, and units are wrapped in `<bdi dir="ltr">` to prevent bidirectional text corruption.
- **Audio & Sound:** Web Audio API synth sounds for gentle page turns and tactile clicks (with a mute toggle).
- **Teacher Mode (وضع المعلم):** Fullscreen / zoom toggle that expands the lab canvas for projector/interactive whiteboard display and conceals dense text.
- **Responsive & Dark Mode:** Fluid layout fitting desktop, tablets, mobile screens, and interactive smartboards.

## Workflow

1. **Analyze Input:** Identify subject, grade level, core concepts, official formulas, and primary student misconceptions.
2. **Chapter Outline:** Present a concise 5-line chapter outline before generating code.
3. **Generate Code:** Deliver the complete, fully implemented single-file `index.html` without placeholders or truncated code blocks.
