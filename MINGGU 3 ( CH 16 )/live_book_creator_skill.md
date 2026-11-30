---
name: live-book-creator
version: 1.0.0
description: "Transforms educational lessons into self-contained 3D interactive pop-up digital books in a single offline-ready HTML file."
author: "Based on Malmuscaty Living Book Guide (@malmuscaty.ai)"
tags:
  - education
  - edtech
  - interactive-learning
  - single-file-html
  - 3d-book
  - frontend
input:
  subject_and_grade: "String (e.g., Physics - 10th Grade)"
  lesson_title_pages: "String (e.g., Projectile Motion - pp. 100-108)"
  curriculum: "String (e.g., Kuwait Curriculum / Standard National Curriculum)"
  key_concepts: "List of strings (e.g., horizontal/vertical velocity, max height, range)"
  common_misconception: "String (e.g., students assume horizontal velocity decreases mid-air)"
  reference_materials: "Text, images, or extracted PDF excerpts from textbook pages"
output:
  type: "Single standalone HTML file (.html)"
  dependencies: "Zero external CDNs or libraries; pure vanilla CSS 3D, SVG, Canvas, and Web Audio API."
---

# Live Book Creator Skill

## 1. Overview & Purpose
The `live-book-creator` skill converts any educational lesson, curriculum unit, or textbook pages into an engaging, 3D interactive "Living Book" (*الكتاب الحي*). The output simulates an open physical book resting on a table, featuring pop-up cardboard-style models that rise from the pages, responsive interactive sliders, tactile flap-reveals, physics/logic engines, and smartboard presentation features.

---

## 2. Trigger Conditions
Activate this skill when:
- The user requests to create a "Live Book" (*كتاب حي*), "Interactive Textbook", or "3D Pop-up Book".
- The user uploads lesson photos/PDF pages and wants an interactive simulation or web-based teaching resource.
- The user asks for a self-contained single-file HTML lesson preview with interactive 3D fold-out elements.

---

## 3. Structural Specification

### 3.1 Chapter Architecture
The generated book must contain **4 to 5 chapters**. Each chapter consists of **two facing pages**:
1. **Left Page (Theory & Framing):**
   - Concise student-friendly explanations (1 to 3 short sentences per paragraph).
   - Core mathematical laws/formulas displayed clearly.
   - Margin sticky note / pencil annotations emphasizing rules and tips.
2. **Right Page (Interactive Lab & Pop-Up Model):**
   - Pop-up cut-out model with real depth perspective and drop shadows (`transform-style: preserve-3d`, dynamic shadows).
   - Pencil-sketch / clean diagrammatic aesthetic.
   - Reactive inputs: sliders, stepper buttons, toggles.
   - Real-time parameter calculations derived strictly from lesson formulas.
3. **Pacing:**
   - **Chapter 1:** Initiates with an intriguing phenomenon, riddle, or curiosity-inducing question.
   - **Chapters 2–4:** Core conceptual build-up and interactive experimentation.
   - **Final Chapter:** Challenge mode / mini-game with scoring, stars, and immediate corrective feedback.

---

## 4. Interactive Pedagogical Mechanics

### 4.1 "Predict then Reveal" (*توقع ثم اكشف*)
- Before running simulations, students encounter a prediction query.
- The answer and physical explanation are concealed behind an interactive pull-tab or foldable paper flap (`lift-the-flap`).
- **Mandatory Requirement:** At least one prediction flap must directly confront and deconstruct the identified **common student misconception**.

### 4.2 Dynamic Model Selection by Subject
If the lesson is non-mathematical, adapt the pop-up model appropriately:
- **Biology / Anatomy:** Multi-layered dissectible organ or cell models with peel-away layers.
- **History / Geography:** Interactive animated timeline or fold-out topographic/route map.
- **Arabic / Language Arts:** Dissectible sentence tree (*إعراب تفاعلي*) with slot-in syntactic tokens.
- **Chemistry:** Molecule builder, electron shell visualizer, or reaction chamber.
- **Mathematics / Physics:** Real-time geometric locus or kinematic path tracer.

### 4.3 Teacher Mode (*وضع المعلم*)
- A dedicated quick-access button that expands the interactive model to full-screen view for Smartboards/projectors while dimming or collapsing explanatory text blocks.

### 4.4 Realistic Book Interactions
- Page-turning transitions with 3D folding angles (`perspective: 1500px`, `rotateY` transforms).
- Audio cue on page flip synthesized via the native **Web Audio API** (soft paper ruffle; no external audio files).
- Audio mute toggle button accessible at all times.
- Arrow keys, touch swipe gestures, and clickable page corner bookmarks.

---

## 5. Technical & Engineering Guardrails

### 5.1 Single-File Mandate
- Everything (HTML markup, CSS styles, JavaScript logic, SVG assets, Canvas animations) **must reside within a single `.html` file**.
- **No external scripts, stylesheets, fonts, or CDNs allowed.** The file must work 100% offline.

### 5.2 RTL & Bi-directional Typography Handling
- Layout is Right-to-Left (`dir="rtl"`).
- Warm paper palette (`#fdfbf7`, `#f4ede2`, `#2b2b2b` typography, subtle grid/ruled lines).
- **Strict BDI Rule:** Wrap every single Latin number, unit, equation, or formula inside `<bdi dir="ltr">` tags to prevent bidirectional text reordering glitches in Arabic browsers:
  ```html
  السرعة الابتدائية: <bdi dir="ltr">v₀ = 25 m/s</bdi>
  ```

### 5.3 Mobile & Responsive Design
- Fully responsive across smartphone screens, tablets, laptops, and ultra-wide interactive whiteboards.
- Mobile fallback: Smooth stack transformation (vertical book or swipe card deck) preventing controls or navigation buttons from overflowing or occluding content.
- Dark mode toggle with paper contrast adjustment.

---

## 6. Execution Workflow

When running this skill, execute the following steps:

1. **Step 1: Curriculum & Misconception Review**
   - Extract formulas, standard terminology, and specific grade-level expectations.
   - Formulate a 5-line structural outline mapping each chapter's purpose and its pop-up model.
2. **Step 2: Mathematical / Scientific Precision Verification**
   - Verify all kinematic, chemical, or algebraic computations.
   - Guarantee that slider parameter ranges remain within physical or curricular boundaries.
3. **Step 3: Single-File HTML Generation**
   - Output the complete, fully formed HTML document containing all inline styles, interactive scripts, audio synthesis, and responsive handlers.
4. **Step 4: Quality Checklist Verification**
   - Check that no external CDNs are present.
   - Check that all numbers/formulas are isolated with `<bdi dir="ltr">`.
   - Check that the Teacher Mode toggle and audio synthesizer are operational.
   - Check that the final chapter includes the challenge scoring engine.