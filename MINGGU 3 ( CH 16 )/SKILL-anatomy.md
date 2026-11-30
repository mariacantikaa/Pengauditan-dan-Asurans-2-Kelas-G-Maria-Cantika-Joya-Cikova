---
name: anatomy
description: Build crafted, highly detailed, interactive isometric SVG figures that explain a technical idea as a real physical object (a test rig, a dial gauge, a cabinet of drawers, a plotter, a lock), with many small precise solid parts, four-tone shading, correct painter's order, a framed card with title, hint and live readout, and calm eased motion. Use this whenever someone wants an isometric illustration, an explanatory diagram or figure for docs, a blog post, a landing page or an article, a "Linear-style" or "premium" technical drawing, an interactive explainer, or an SVG that shows how a system, algorithm or component works, even if they never say "isometric".
---

# Anatomy

Build crafted, highly detailed, interactive isometric SVG figures that explain technical ideas as real physical machines.

## When to Use

Use this skill when:
- Designing isometric illustrations or explanatory diagrams for documentation, blog posts, articles, or landing pages.
- Creating "Linear-style" or premium technical drawings.
- Building interactive SVG explainers showing how a system, algorithm, protocol, or component works.
- Mapping abstract concepts into concrete physical test rigs, instruments, dial gauges, cabinets, or plotters.

## Core Philosophy

- **The Object is the Explanation:** Avoid abstract boxes and floating arrows. Invent a real physical machine (test rig, dial gauge, lock, gantry plotter, contour gauge) where mechanical movements map directly to the conceptual behavior.
- **Physical Plausibility & High Detail:** Include base plates, feet, chamfers, bevels, bushings, knurled knobs, tick rulers, coil springs, and tiny screw dots.
- **Strict Painter's Order:** Render back-to-front, bottom-to-top so opaque solids properly occlude elements behind them.
- **Four-Tone Shading:** Extrude solids using consistent directional illumination across faces:
  - Base / structure / casing: low / mid tones.
  - Active subject / monitored part: high tone (with exactly one lit accent).
- **Self-Contained Framing:** Enclose the figure in a clean card frame featuring:
  - Top-left: Figure identifier (`Fig n`).
  - Top-right: Short descriptive title.
  - Bottom-left: Interaction hint (e.g., hover, drag, click).
  - Bottom-right: Real-time numeric readout driven by the mechanical model.
  - Sub-card: Concise caption and legend keys.

## Workflow

1. **Map Concept to Mechanism:** Define the physical metaphor (e.g., cache lookup -> pin-tumbler lock; GPU context switching -> gantry plotter head visiting wells).
2. **List Key Machine Components:**
   - *Base & Frame:* Heavy milled plate, rubber feet, grooved channels, mounting screws.
   - *Motion Guides:* Linear guide rails, bushings, calibrated ruler ticks, travel stops.
   - *Actuation & Mechanics:* Springs, levers, dial needles, plungers, carriages.
   - *Controls & Feedback:* Knurled thumbscrews, status lenses, readout dials.
3. **Establish Perspective & Geometry:**
   - Standard isometric view (Azimuth ~35°-45°, Elevation ~30°).
   - Use clean parametric SVG path builders (extrusions, cylinders, lathe contours, coils).
4. **Assemble with Solid Occlusion:**
   - Paint all parts as solid fills matching background paper tone to block underlying paths.
   - Split interlocking loops (e.g., coils around a shaft) into distinct back and front layers.
5. **Interactive Motion & Live Readout:**
   - Implement eased spring/exponential dampening transitions on user interaction (pointer hover, dragging, slider inputs).
   - Synchronize SVG geometry transformations (`transform="translate(...)"`, needle rotation) with the live readout value.
