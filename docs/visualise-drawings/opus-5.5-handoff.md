# Improving Orion’s generated drawings — handoff for Opus 5.5

Work from `codex/visualise-artifacts`. Start with the film projector. A reader should be able to point to the claw, see it catch one perforation, and follow that hole down by one frame. The current drawing contains the right parts and movements. The contact is still easy to miss. Use the same test on a fresh passage to see whether an improvement generalises.

Orion users highlight ordinary prose and choose **Visualise**. The existing AI connection returns a versioned JSON document. Orion draws the SVG and runs its controls locally. The product goal is to approach the clarity of the individually composed Claude prototypes on subjects nobody has prepared an asset for. Keep **Generate for me** free to invent an interaction, including for abstract text.

## What changed on this branch

- **Instructions follow the drawing job.** A dedicated illustration request receives the drawing brief and illustration vocabulary. A Cycle or Linked views request with empty guidance receives the motion vocabulary. Mixed requests retain the full set of blocks. The browser and native transports use the same instruction files. [Drawing brief](../../src/lib/visualDrawingBrief.txt) · [Shape vocabulary](../../src/lib/visualDrawingShapes.txt) · [Motion vocabulary](../../src/lib/visualMotionInstructions.txt)
- **Parts can have their own materials.** A part or motion mark can carry a six-digit hex pigment. Orion derives its edges, opaque body, shadows and highlights for the current theme. Individual shapes can vary their tone and stroke width. Closed subpaths with `fillRule: "evenodd"` cut real openings, so the material behind a hole stays visible as a part moves. [Paint and shape renderer](../../src/components/DrawingShapeView.tsx)
- **Detail can travel with a moving part.** In cycles and linked views a mark can carry up to 24 detail shapes under one transform and opacity. A view allows 192 base paths and details combined. The limit per drawing path rose from 96 to 256 explicit commands after an intermediate generation produced a valid 130-command film strip. The v1 document budget is still 48,000 UTF-8 bytes. Orion and MCP validate the same vocabulary. [Illustration validator](../../src/lib/artifactIllustration.ts) · [Motion validator](../../src/lib/artifactMotion.ts) · [Shared MCP cases](../../src/lib/fixtures/mcpVisualArtwork.json)

## Iteration 2: the critical pose, a traced path and Retry

This iteration is on `claude/serene-goldberg-p3jdn3`, three commits on top of the handoff commit. Everything below was checked on the committed documents with the replay page or a stubbed provider. No change has been run against a live connection yet.

**Phase buttons perform their phase (renderer, no provider call).** Authors place a phase where its movement begins, so a button used to show the instant before contact. A cycle phase button now plays that phase's opening movement from its start and rests where the movement settles, still inside the phase and with its own caption. Pressing **Engage** on the saved projector moves the claw from 12 units clear of the film into the perforation in 0.9 seconds and stops. **Pull down** then carries the claw and frame down together. Print and Word snapshots draw the settled pose; headings keep the authored position. A hidden view or reduced motion shows the settled pose at once. Channels that move for at least three quarters of the cycle, such as a turning shutter, crank or piston, do not decide the pose, and neither does a mark fading out. A phase that opens on a held state, such as **Project** or an engine's **Power** spark, stays where it was placed. Linked-view positions are stated readings and never move. Scrubbing and Play are unchanged. [Pose rule](../../src/lib/artifactMotion.ts) · [Viewer](../../src/components/ArtifactMotionView.tsx) · [Playback clock](../../src/components/useArtifactPlayback.ts)

| Saved cycle | Phase positions | Buttons now rest on |
| --- | --- | --- |
| Projector, revised | 0 · 0.3 · 1.15 · 1.95 | 0.3 claw in the hole · 1.15 frame pulled down · 1.42 tip withdrawn · 1.95 light through the gate |
| Projector, 0.6.8 | 0 · 1 · 2 · 3 | 1 · 2 · 2.4 · 3 |
| Engine fixture | 0° · 180° · 360° · 540° | 72° intake open · 180° · 360° spark lit · 612° exhaust open |

Before this change the four projector buttons showed three distinct pictures. Each now shows its own.

**A travelling detail leads back to its source (renderer, no provider call).** On the poppy, a reader could not tell which pore a fallen seed had left. A small part that playback carries several times its own size now leaves a faint dashed path back to where its own movement began, and that source is ringed once when several parts share it. All three poppy seeds lead back to the lowest pore of the tipped capsule. In the 0.6.8 document, where the seeds ride the tipping capsule first, each path starts where the seed leaves at 1.8 seconds. The path is derived from the saved animation and appears in the viewer, printed poses, the review image and saved SVG. Parts positioned only by hand, and parts wider than eight percent of the frame, have none; none of the animated fixtures gained one. [Path rule](../../src/lib/illustrationTrails.ts)

**Retry generates a different visual.** A visual generated in this window offers **Retry** beneath it in the editor. Retry repeats the original source, format, guidance and review choice and adds a `previous` field: up to three host-written lines naming the format, title and labels of visuals the reader has already seen, within 600 UTF-16 units. A result that returns an earlier document or reuses an earlier title gets one correction and is otherwise refused. A successful retry replaces the same node in one Undo step. The request lives only in window memory. In a browser run with a stubbed provider, the stub's deliberate repeat was corrected, a quiz replaced the cycle, and Undo and Redo swapped between them. [Retry control](../../src/components/VisualRetry.tsx) · [Request memory and repeat check](../../src/lib/visualRetry.ts) · [Native packet check](../../src-tauri/src/lib.rs)

**The engaged pose still hides the contact.** Zoomed to the engaged pose, the claw tip is opaque, wider than the 5 × 6 unit perforation, and drawn over the film, so it covers the hole it enters. At note width the hole is about 8 pixels. This is a geometry decision, so the motion brief now asks the author to plan the contact, a fixed reference and each travel offset before writing coordinates; to enlarge teeth, pins, holes and gaps until each spans at least 8 units; to keep an entering tip narrower than its opening or list it before the pierced mark so the opening frames it; and to check the engaged edges at every settled phase pose. The shared drawing brief asks for a comparison of two candidate views and for contours and openings before material detail. The illustration brief asks for travelling details at least 12 units across with a short hold at their source. The Codex skill and the MCP phase schema describe how phases are shown. [Motion brief](../../src/lib/visualMotionInstructions.txt) · [Drawing brief](../../src/lib/visualDrawingBrief.txt) · [Illustration brief](../../src/lib/artifactIllustrationInstructions.txt)

### What to do next, in order

1. **Measure the brief changes on a live connection.** Regenerate the projector and the three fresh passages below with the same model, effort and empty guidance. Compare against the committed documents on the replay page. For each, record whether the engaged tip is visible inside its opening at the settled pose, the smallest contact feature in view units, calls and elapsed time. Generate from the composer for repeated runs: Retry deliberately asks for something different, so its results do not measure consistency. Use Retry to see how far apart alternatives for one passage are.
2. **Give motion blocks a visual second look.** The settled poses are now computable, so a contact sheet can show each phase at its start and at rest, which is the approach, engagement, travel and release sequence this document asked for. Extend the illustration review to accept a cycle with those labelled poses. This needs a native packet change.
3. **Add a schema relationship only if step 1 shows repeated misses.** A per-phase focus point that two marks must both cover at the settled pose would make "this tip engages that hole" checkable, and give the viewer something to magnify. Keep older v1 documents opening.
4. **Trace travelling marks in cycles and linked views.** The path rule covers illustration animations. Cycle marks use keyframes and often jump back while hidden, so they need their own derivation.
5. **Offer Retry after the window closes.** A saved visual usually stores its passage. Rebuilding a request from it would need care with long selections stored as excerpts.

The native crate builds and tests on Linux after `apt-get install libwebkit2gtk-4.1-dev libgtk-3-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libasound2-dev`, so steps 2 and 3 can be developed away from the Mac. This iteration passed 4,321 renderer tests, 378 native tests and 152 MCP tests, with one renderer test skipped and seven native tests ignored on Linux.

## Where the drawings still look rudimentary

The comparisons below use three synthetic passages, the native Orion ChatGPT connection, `gpt-6.2-astra` and high reasoning. Each pair used identical user input and empty guidance. These are captured outputs from development on these passages. They establish what the engine produced on those runs. Fresh subjects and repeated runs are needed to measure consistency.

**Film projector.** The shutter, gate and lens now have recognisable profiles. The film perforations and frame edges travel together. In the 240 × 160 view, the engaged claw tip spans roughly x = 143–146 inside a hole spanning x = 142–147. Selecting **Engage** seeks to position 0, where the claw is still offset 12 units to the right. It finishes entering at 0.3, the start of **Pull down**. A reader who selects the button sees the instant before contact. Inspect 0, 0.3 and 1.15 when evaluating a fix. The 0.6.8 response also requested a separate illustration. Its completed document is included, and the animation below compares the cycle blocks. [Exact request and both documents](examples/projector.json)

![One complete projector cycle, with Orion 0.6.8 on the left and the revised engine on the right](examples/projector.gif)

**Poppy capsule.** The front rim now has openings over a darker recess, and the scalloped crown reads as part of the chamber. Much of the chamber’s volume still comes from one broad highlight and one shadow. The seeds are separate shapes with timed opacity and displacement. Scrub their first appearance and check whether a reader can identify the pore they leave. This exposes whether the generator can place two independently moving parts in relation to each other. [Exact request and both documents](examples/poppy.json)

![Poppy capsule at rest, with Orion 0.6.8 on the left and the revised engine on the right](examples/poppy.png)

**Violin.** The wood, fingerboard and bridge read as different materials, the f-holes open through the body, and the four strings cross the bridge. At narrow widths the pegs have little separation from the dark background, and several numbered callouts cluster around the neck. Look at the silhouette, string continuity and peg contrast before adding decorative texture. Framing and badge placement belong to the renderer, so this case can also reveal an improvement that needs no provider call. [Exact request and both documents](examples/violin.json) · [Framing and callout placement](../../src/lib/artifactIllustrationLayout.ts)

![Violin at rest, with Orion 0.6.8 on the left and the revised engine on the right](examples/violin.png)

## Where to work

| Decision | Current implementation |
| --- | --- |
| What gets generated | The composer and Space Chat use `generatePassageIllustration` or `generateVisualArtifact`. A mixed document can request a drawing at a specific block index. A dedicated drawing gets one correction attempt after a validation error. Invalid geometry in a named cycle surfaces as an error. Long selections are read in sections and retain literal excerpts. [Generation](../../src/lib/visualArtifactGeneration.ts) · [Selection](../../src/lib/visualSelection.ts) |
| Which connection and instructions it receives | Dedicated OpenAI and ChatGPT drawings resolve an available Astra model. Anthropic drawings use the selected Anthropic connection. A named cycle uses the selected generation settings. Check both `chatProviderInstructions` and `visual_artifact_instructions` when changing routing. [Model selection](../../src/lib/illustrationModel.ts) · [Browser transport](../../src/lib/storage.ts) · [Native transport](../../src-tauri/src/lib.rs) |
| What a valid drawing proves | Illustration parts share a canvas and can have grouped effects. A cycle mark has its own path, pivot and keyframes. Validation checks bounds, source quotes and cycle closure. The geometry has no relationship that says “this tip engages that hole.” Two individually valid trajectories can look disconnected. [Illustration rendering](../../src/components/ArtifactIllustrationView.tsx) · [Cycle rendering](../../src/components/ArtifactMotionView.tsx) |
| What gets a visual second look | **Have AI review the drawing** can send up to four rendered illustration poses to the same model. The revised geometry must preserve the passage, part identities, text, stages and motion contracts. The draft survives a failed review. The reviewer currently accepts an illustration block. Cycles and linked views have a separate representation. [Review](../../src/lib/visualArtifactReview.ts) · [Pose selection](../../src/lib/illustrationPoses.ts) · [Review instructions](../../src/lib/visualReviewInstructions.txt) |

## Suggested order of experiments

The geometry author still chooses a viewpoint, proportions, layer order and final coordinates in a single drawing response. A valid document can give the least important part the clearest silhouette. One low-cost experiment is to ask the author to consider two views, choose the one that exposes the relationship in the passage, then draw the outer contour and the openings before applying material detail. Judge the result at note width with the labels hidden.

1. **Make the critical pose legible.** First compare two interventions separately. With the existing JSON, try showing the representative engaged pose when the reader chooses a phase. Then keep playback behaviour fixed and change the generation brief to plan the contact point, the fixed reference, the travel and the most revealing view before emitting coordinates. Check which intervention improves new examples. Preserve the full transition for readers who scrub or play.
2. **Test whether seeing the result improves it.** Try the existing opt-in visual review on motion blocks using a contact sheet of the approach, engagement, travel and release. For the projector these poses convey more than evenly spaced timestamps. Compare first and reviewed renders side by side and record any added latency, provider calls, lost detail or changed source meaning. The current illustration reviewer and its fallback provide a starting point.
3. **Let repeated failures guide the schema.** If several unrelated mechanisms miss a shared joint, prototype a bounded attachment point that two parts can reference. If otherwise correct geometry is hard to inspect, try framing, contrast or callout placement on the saved documents first. Keep any persisted extension portable across note editing, Chat, MCP insertion, HTML playback and current-pose SVG export. Older v1 documents should keep opening.

## Replay and regeneration

From the repository root, install dependencies with `npm ci` if needed and run `npm run dev -- --host 127.0.0.1 --port 4173 --strictPort`. Open the [local comparison page](http://127.0.0.1:4173/docs/visualise-drawings/replay.html). It validates all six documents and mounts the production HTML-export viewer. Both columns use the renderer in your checkout, so edits to painting, framing and motion show up immediately. The images above record the historical renderers. Replay uses the committed examples and works without an AI connection or vault. [Replay source](replay.html)

For fresh generations, paste each JSON file’s `request.source` into a scratch note, highlight it, and leave guidance empty. Use **Draw illustration** for the violin and poppy, and **Cycle** for the projector. Match the connection, model and effort when comparing engine changes. Keep the first output, each retry and any review output identifiable. If working from a checkout without a saved connection, report the offline rendering evidence separately from live generation results.

These three fresh passages exercise different decisions on **Generate for me**.

> In plain weave, the warp threads run along the cloth. The weft passes across them, over one warp thread and under the next. On the return row the pattern reverses. A warp thread visible on the first row is covered on the second.

> A transverse wave carries a disturbance along a taut rope. A painted mark on the rope rises and falls, returning to its original height. The neighbouring mark reaches its peak later. The crest travels along the rope while each mark stays at its own horizontal position.

> People can privately disapprove of a rule and publicly support it because they expect others to support it. A person who sees only the public responses may take them as evidence of genuine agreement. That impression gives the next person a reason to keep their own doubts private.

Report what a reader can see on each passage with captions covered, then with controls and captions visible. For the weave, look for alternating occlusion across two rows. For the wave, follow one mark while the crest travels. For the social example, see whether the reader can distinguish private belief from visible agreement and discover how the gap sustains itself. The passage supplies no counts or percentages. Compare narrow and ordinary note widths in both themes. Keep the model, input and review setting fixed for paired runs. Include unedited outputs, any failed attempts, and the cost in calls and elapsed time.

The engine revision passed 4,307 renderer tests, 379 native tests and 152 MCP tests. One renderer test was skipped and eight native tests were ignored. The captured drawings also exercised Chrome, macOS WebKit, standalone HTML, light and dark SVG export, and both packaged MCP connectors. For focused iteration, run the commands below. The repository guide lists the full verification steps. [Orion agent guide](../../AGENTS.md)

```sh
npm test -- src/lib/visualArtifactGeneration.test.ts src/lib/visualArtifacts.test.ts src/components/ArtifactMotionView.test.tsx src/components/ArtifactDrawingDynamics.test.tsx
cargo test --manifest-path src-tauri/mcp-server/Cargo.toml accepts_and_rejects_the_same_documents_as_the_renderer
```
