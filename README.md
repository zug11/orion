<p align="center">
  <img src="public/orion-mark.png" width="76" height="76" alt="Orion">
</p>

<h1 align="center">Orion</h1>

<p align="center">
  <strong>Turn source material into a living, linked body of knowledge.</strong>
</p>

<p align="center">
  A local-first knowledge atlas for books, documents, recordings, webpages, and the ideas they become.
</p>

<p align="center">
  <a href="https://github.com/zug11/orion/releases/download/v0.6.10/Orion-0.6.10.m-Apple-Silicon.dmg"><strong>Download for Apple Silicon</strong></a>
  ·
  <a href="https://github.com/zug11/orion/releases/tag/v0.6.10">Release notes · Whisper Medium edition</a>
  ·
  <a href="#the-orchestration-topology">How it works</a>
  ·
  <a href="#build-from-source">Build from source</a>
  ·
  <a href="#local-first-by-construction">Privacy</a>
</p>

> Orion 0.6.10 runs on Apple Silicon Macs with macOS 13.3 or later. AI is optional: writing, imports, OCR, transcription, links, search, tasks, Spaces, and export remain useful without an API key.

## Visualise a passage

With **Generate for me**, Orion can design a layout for the selected passage. One choice can change several readings, reveal other blocks, or advance a diagram. **Choose a starting format** opens the format picker when you have a particular interaction in mind. New Argument Explorer visuals can change whole paragraphs when you withhold or restore evidence.

Highlight text in a note and choose **Visualise**, or type `/visualise` and paste a passage. For a drawing with parts you can explore, choose **Draw illustration**. Click a numbered part to read about it or ask a follow-up in that Space’s Chat. **Save SVG** exports the drawing as it appears in the current stage. Orion reads long selections in sections and uses excerpts from across the passage to generate the visual.

Use **Cycle** to turn through a repeating process, or **Linked views** to move two illustrations with the same control. **Argument explorer** lets you withhold a premise and see which conclusions still have support. **Zoom across sizes** compares lengths on a logarithmic scale. **Deep time as one day** maps a passage’s timespan onto a 24-hour clock.

A generated drawing can include handles directly on its parts and a playback control. Drag a handle or use its labelled slider. Play the animation, pause on a detail, or scrub to a particular moment. Independent controls stay live during playback. Saved stage drawings and linked views also offer playback. In flow diagrams, a moving mark traces each transfer from its source to its destination. These interactions work in the note and in an exported HTML file.

In Space Chat, ask for a visual and watch it appear in the reply. Choose **Keep as note** to save it with the answer. In a calculator, drag the chart or adjust an input to update its results, explanation and working. For a recipe, change the servings to see the original and scaled ingredients side by side. Use **Add shopping list as to-dos** in a note to keep the new quantities. Saved visuals also work in a self-contained HTML export.

## ChatGPT plan access and voice choices

In the desktop app, **Settings → Intelligence → Continue with ChatGPT** connects
an eligible ChatGPT subscription for text Chat, organisation, writing and dictation
cleanup. Orion opens OpenAI’s browser authorization, requests ChatGPT plan usage,
and lists the models available to that account. Choose a **ChatGPT plan** model
to use the subscription; the ordinary OpenAI and Anthropic API-key choices remain
separate. Account registrations can be switched, reauthorized and signed out.
**Manage usage** opens ChatGPT’s usage settings. Sign-in does not import your
ChatGPT conversations. Tokens stay in the OS credential store, never in the vault
or renderer. Local Whisper dictation remains available without any cloud account.
Live voice, image generation and cloud narration retain their separate API-key
requirements. Plan eligibility, models and available usage are controlled by OpenAI.
See [OpenAI’s integration documentation](https://developers.openai.com/siwc/token-sharing-open-source).

**Settings → Voice → Voice conversations** lets you choose OpenAI or ElevenLabs
for live conversation in Chat. OpenAI remains the default for existing libraries.
Each choice uses its own API key; an ElevenLabs conversation uses the ElevenLabs
voice selected in Voice settings. You can keep talking while Orion’s research
workers use your selected Intelligence connection. Conversation and note narration
have independent provider choices. There is no separate agent ID to configure.
Saving an ElevenLabs key loads that account's voices into the voice picker,
including custom voices. **Refresh voices** picks up later account changes;
voices still awaiting ElevenLabs verification cannot be selected.

**Settings → Voice → Open voice studio** uses your ElevenLabs key to browse your
voice library or create an Instant Voice Clone from imported WAV, MP3, M4A, FLAC,
OGG or AIFF recordings. The native picker stages up to 20 files and 50 MiB total in
memory; audio uploads only when you create or update a voice. Add a name,
description, language/accent/gender/age labels and optional background-noise
removal. Use recordings you have permission to clone. Provider-required voice
verification remains in ElevenLabs; a voice requiring verification cannot be
previewed or selected in the studio until verification is complete and refreshed.
This feature does not create text-prompt voice designs.

The delivery editor includes stability, similarity, style exaggeration, speed,
speaker boost and, where applicable, professional v4 clone strength. Available
controls depend on the selected speech model. Generate a preview before saving;
previews consume ElevenLabs credits. **Save voice controls** changes that voice’s
defaults in your ElevenLabs account. **Use this voice in Orion** selects the voice
for ElevenLabs conversations without changing your narration provider. With OpenAI
conversations selected, it chooses ElevenLabs for note/deck narration. The saved
speech model applies to narration and previews. New generation uses saved defaults;
previously prepared audio is invalidated after voice-control changes. Professional
clone training and verification remain managed by ElevenLabs. The selected voice
also applies to ElevenLabs narration when enabled; live conversation uses its
compatible realtime speech model.

## Knowledge work should produce knowledge, not another inbox

Most note tools leave you with a folder of summaries. Most AI tools flatten a library into one giant prompt.

Orion takes a different approach. It preserves the original source, identifies the durable ideas inside it, and turns those ideas into notes and canonical wiki articles that continue to evolve as new material arrives. Connections are readable hyperlinks—not a graph canvas you have to curate.

The result is a personal wiki that gets more coherent over time:

- **Sources remain sources.** Extracted text, transcripts, provenance, and citations stay available behind the notes they shaped.
- **Ideas define the structure.** One chapter can become several concepts; evidence from distant pages can become one coherent article.
- **Links have destinations.** A durable phrase resolves to one canonical page inside its Space.
- **Notes stay ordinary.** They are permanent, editable, portable Markdown from the moment they are created.
- **Saving stays quiet.** Short typing pauses are grouped into one autosave, with a five-second checkpoint during continuous typing. Orion retries competing saves in the background. If autosave needs attention, **Retry save** stays in the toolbar until your changes are saved. Overlapping edits show a conflict choice, and closing a window waits for its save.
- **Writing keeps its input thread free.** Native connection heartbeats check the library on background workers. The formatting toolbar reuses its artwork while you type and repaints when its controls or appearance change.
- **Word count while editing.** A small translucent pill at the bottom centre of the note shows its word count, including authored title and subtitle text. Highlight a passage while editing to see selected words out of the total. Done hides the count; it also steps aside while AI generation or review controls are open, keeping Accept and Insert visible. Counting stays local to the open note and reuses unchanged paragraphs.
- **Projects stay separate.** Spaces are hard boundaries for notes, sources, concepts, Chat, navigation, and AI context.
- **Chat beside your writing.** A quiet glass circle in the bottom-right opens your Space conversation without leaving the document. It appears when the selected AI provider is configured, without an AI toggle, and stays hidden during Flow. Collapse it or expand into full Chat without losing your draft or pending reply. An attached-note picker makes the reading and editing target explicit; Orion searches, follows connections and reads exact passages before citing them. Stop interrupts the response. Ask naturally: Orion infers whether to answer in Chat, change specific passages, or revise the whole attached note. There is no editing-mode picker. **Review in note** shows highlighted replacements and gray additions in the actual editor. **Accept changes** saves through normal autosave with one Undo; **Discard** keeps the original. Existing chat replies also offer **Use in note**. Newer typing invalidates old suggestions. Creating notes still requires an explicit request.
- **Separate conversations for each Space.** Full Chat has a collapsible list on the right. Start a new chat, return to an earlier discussion, rename it or delete it after confirmation. New chat preserves your earlier conversations, and switching restores each chat's unsent draft. Titles come from your first prompt without an extra AI request. The list contains only the current Space's chats; each reply uses its own conversation history alongside that Space's knowledge. Existing history appears as the first conversation.
- **Chat reads as it goes.** Chat uses the Space hierarchy and compact note directories to find promising material, searches note and source bodies, then opens exact passages and follows connections as needed. Replies can cite the passages actually read; click a citation to inspect it or open the original item. Reading is bounded, can be stopped, and reports partial coverage. Chat can create notes only when explicitly asked. Created notes and **Keep as note** retain exact quoted passages and source links, including when an original later changes or is removed. This uses the selected OpenAI or Anthropic model and may make several requests for a question.
- **Optional web research.** Use your selected OpenAI API connection or ChatGPT sign-in, or add a Perplexity key in **Settings → Web research**. Choose the research connection there; Auto keeps Perplexity when configured and otherwise uses the selected OpenAI connection. Voice workers can look up external evidence while you keep talking. Text Chat uses web research only when its **Web** pill is selected; it starts off and resets when you change Spaces or research connections. Orion chooses quick, standard or deep research from your request and reuses completed research instead of repeating the lookup. Your selected intelligence model still handles conversation and proposed edits. Citations retain the website and retrieval date through **Keep as note**: Perplexity search excerpts remain excerpts, while OpenAI's generated, source-linked passages are labelled **AI-cited summary**, never presented as quotations from the webpage. Long results stay with their worker and are read in sections. Unsupported models, account restrictions and failed research report an error without silently using a different connection. API research incurs provider usage; ChatGPT research uses the signed-in account's access and limits. Credentials stay in macOS Keychain, and the connection requires the desktop app.
- **Search reaches the original text.** Search finds phrases and relevant combinations of words throughout note bodies and preserved sources. Filter Notes, Sources, or Concepts, see highlighted matches, and jump to the passage. Choose **Ask AI** at the right of the search field for a cited answer from the current Space. Switch between Matches and Answer without repeating the request; ordinary search stays local and works without a key.
- **Mentions are navigable.** Saved prose that names a known concept counts as a reference to its canonical note. Open a note’s Connections panel to see the notes that mention it. MCP exposes these edges in `linksTo`, `linkedFrom`, and `orion_get_link_path`. Use `orion_get_related_notes` with `direction: "incoming"` to page through backlinks. Common words such as “new” stay plain unless you link them explicitly.
- **Empty untitled drafts clear on departure.** Leaving an unreferenced draft with no title, subtitle, text or note metadata removes it. Notes with any saved content or references remain available.
- **AI stays optional.** Manual organization and the entire local knowledge layer work without OpenAI or Anthropic.

## From raw material to a personal wiki

```mermaid
flowchart LR
    A["Books · PDFs · notes · media · webpages"]
    B["Local extraction<br/>OCR · parsing · transcription"]
    C["Preserved source<br/>text · pages · provenance"]
    D["Optional knowledge orchestration"]
    E["Notes · canonical articles · tasks"]
    F["Concept links · citations · Space overview"]

    A --> B --> C
    C -->|Manual| E
    C -->|AI-assisted| D --> E --> F
```

Import supports:

| Material | Local preparation |
| --- | --- |
| PDF, DOCX, Markdown, text, HTML, JSON, CSV/TSV | Parsed on-device; healthy PDF text stays on the fast path |
| PNG, JPEG, HEIC, HEIF, scanned PDFs | Recognized on-device with macOS Vision |
| MP3, MP4, M4A, WAV, WebM, OGG, FLAC, MPEG | Decoded with AVFoundation and transcribed with the edition's bundled multilingual Whisper model |
| Public HTTPS webpages | One bounded page fetched through the native host and parsed locally |
| YouTube | One video downloaded with bundled `yt-dlp` + Deno, transcribed locally, then deleted from the temporary folder |
| Pasted text and direct writing | Immediately available without preprocessing |

Choose **Manual** to create one editable note per source without an AI request. Choose **Organize with AI** to turn the material into idea-first notes, reusable concepts, source-backed links, and integrated canonical articles.

Manual Markdown imports leave the subtitle empty rather than copying the opening
text or frontmatter beneath the title. Older automatic Markdown excerpts are
hidden when they match the preserved source; custom summaries remain available.

Media imports can be cancelled by removing the queued input. If one file fails,
completed siblings remain available and Orion reports each failure. Long media
is decoded in bounded overlapping windows with one loaded Whisper model.
Downloads have a 20-minute limit, transcription has a 60-minute limit, and each
request has a 90-minute total limit. Inputs are limited to 2 GiB and 12 hours of
decoded audio; longer material can be split into separate files.

**Settings → Intelligence** includes **GPT-6 Astra** for complex research and
synthesis through your OpenAI connection, with Low through Extra high reasoning.
The current OpenAI model cards also offer **GPT-6.1 Sol** for complex work,
**GPT-6.1 Terra** for natural writing and visual reasoning, and **GPT-6 Luna**
for focused, efficient tasks. Existing GPT-5.6 choices remain selected and visible
until you choose another model; this update does not migrate your saved model or
change the default. ChatGPT plan model choices come from the connected account’s
catalog separately.

## Orion 0.6.1

Keep project work beside the writing: create tickets and kanban boards inside
notes, drag cards between columns, and add optional urgency and due dates. Home
gathers the Space's boards, plain to-dos and locally recognized dates. Dismiss an
inferred date without changing its source sentence. A single dictation can now
create prose, checklists, tickets, a new board and tables together when the spoken
material supports them, while retaining the original transcript.

Separate chats stay inside their own Space, with a collapsible history panel.
Connect through ChatGPT sign-in or provider API keys for supported text features.
Choose OpenAI or ElevenLabs conversation, and keep talking while research orbs
work. OpenAI web research works through an API key or ChatGPT sign-in alongside
Perplexity, with source links and clear distinctions between cited summaries and
original passages. This release also fixes completed ChatGPT response-stream
assembly used by Chat and suggestions.

See the [0.6.1 release notes](releases/0.6.1.md) for the complete update. Existing
0.6.0 installations can choose the signed update from inside Orion.

## Orion 0.6.0

Install this version once, then get future releases from inside Orion. A small
update button appears when a newer version is available. Download when you
choose, then **Restart and update**; every open window saves before installation.
You can also check manually in Settings. Updates come from GitHub Releases and
must pass signature and signed-version verification. The website remains the
public download page. See [how updates are packaged](docs/updating-orion.md).

Dictation now optionally cleans up the local Whisper transcript before insertion:
hesitations, accidental repetition, punctuation, clear self-corrections, lists
and explicit tasks. Your voice and uncertainty are preserved, and the original
transcript remains recoverable from the note. With no key for the selected
provider, dictation stays entirely local. Processing uses the existing microphone
button without status bubbles over your writing.

Voice waits for you to speak. A slimmer composer brings send, stop and mute into
one place while the other orbs continue their research. The responsive editor,
multi-window fixes, edit-only word count and scrolling voice/chat experience
remain included. See the [0.6.0 release notes](releases/0.6.0.md).

The current Apple Silicon download includes Whisper Medium. It is Developer ID
signed, Apple-notarized, stapled and Gatekeeper-accepted. Small edition builds
remain available in [earlier releases](https://github.com/zug11/orion/releases).

## Orion 0.5.2

Version 0.5.2 makes web research adapt to the question: quick checks, ordinary
research and deeper investigations receive different reasoning and search
allowances. Research can continue beyond the former three-lookup quota while
useful evidence is still needed. Repeated failures or unchanged evidence bring
the assignment back to a supported answer with its remaining gaps stated.
Voice findings also reach the main conversation more reliably, with substantive
answers replacing holding phrases while preserving the current spoken turn.
Both Whisper editions contain the same application features. See the
[0.5.2 release notes](releases/0.5.2.md) for changes and verification.
Both installers are Developer ID signed, Apple-notarized, stapled and
Gatekeeper-accepted.

## Orion 0.5.1

Version 0.5.1 adds optional Perplexity web research and background consolidation
of voice-worker findings. Voice can research automatically when useful; text
Chat uses the **Web** pill. Related findings are combined incrementally and wait
for the current spoken thought to settle before joining the conversation.
Both Whisper editions contain the same application features. See the
[0.5.1 release notes](releases/0.5.1.md) for downloads, verification and
the remaining live-voice acceptance check. Both installers are Developer ID
signed, Apple-notarized, stapled and Gatekeeper-accepted.

## Orion 0.5.0

Version 0.5.0 brings selection-based AI writing and links, contextual Chat
suggestions, and Space voice with independent research workers and an animated
voice constellation. It also adds guarded connector actions for the current
editor, long-note reading, and import and export fidelity improvements. Both
Whisper Small and Medium editions contain the same application features.
Both installers are Developer ID signed, Apple notarized and stapled, and pass
Gatekeeper. See the [0.5.0 release notes](releases/0.5.0.md) for details, verification and the
remaining live-voice acceptance check. The earlier 0.4.8 builds were local only;
0.5.0 includes their changes.

## Orion 0.4.7

Version 0.4.7 packages the current editor, search, export and appearance work in
both Whisper Small and Medium editions. The editor toolbar has a consistent
frosted native glass surface, with spacing between control groups instead of
vertical dividing lines. See [the 0.4.7 release notes](releases/0.4.7.md) for
the included changes and verification details. Both installers are Developer ID
signed, Apple notarized and stapled, and pass Gatekeeper.

## Writing sessions

The editor's **clock** button offers two local writing modes:

- **Timer** sets aside 1–180 minutes for ordinary writing. Pause, resume, or stop
  whenever you need; the note saves as usual. The timer continues while you
  navigate within that window.
- **Flow** keeps you in the same rich-text editor and starts a new passage at
  the end of the note. Timing begins with your first words.
  Choose a 5, 10, or 20-second inactivity limit. When you stop writing, the text
  gradually dims, then disappears permanently at that limit. Keep writing to
  restore it before expiry. **Stop and keep** retains the passage early;
  completing the session timer also keeps it, including its formatting.

Only the new Flow passage is at risk; existing note content stays intact.
All controls stay in the toolbar, without a modal. Unfinished Flow passages are
not autosaved or recoverable after expiry, leaving the editor, or closing Orion.
Kept passages become ordinary editable note text. Both modes work offline
without an API key. These changes are included in both 0.5.0 editions.

## Writing and narration in 0.4.6

Orion 0.4.6 includes a compact slash menu, precise linked excerpts, Word-style
table insertion with Pages-style document controls, freely movable images with
live text wrapping, a contextual toolbar, and Heading 1–6. Both the Small and
Medium editions include these features.

Written-note Play adds **Follow text**: upcoming words dim,
the current word is highlighted, and clicking text jumps to that passage. Pause
and resume retain your place; the playback slider supports arrow keys, Home and
End. System voices use their word-boundary events, ElevenLabs supplies timing
with its audio, and OpenAI audio is aligned locally using bundled Whisper.
If a voice or alignment cannot provide word timing, playback remains available
with a visible **Passage timing** fallback. Cloud passages are prepared as needed
and cached for seeking; local alignment adds preparation time to OpenAI playback.
No original dictation recordings are retained by this feature.

Orion 0.4.7 also brightens every word before a new seek position
immediately, leaving only upcoming words dim. **Download narration** saves the
whole written note as audio: Mac system voices produce a local AIFF; OpenAI and
ElevenLabs produce a WAV and reuse already prepared passages. Missing cloud
passages use the selected provider normally. Downloads are cancellable and
bounded to 80,000 characters and 128 MiB of audio, with a clear error instead of
truncation. These follow-up changes are included in the 0.4.7 installers.

The Space switcher now has a pencil action to rename a Space. Import knowledge
uses larger supporting text, and the editor has a clearer standalone sparkle
icon for **AI tools**, covering writing, rewriting and image generation. Its
accessible name and tooltip explain the action without adding toolbar text.

The toolbar keeps its original width, with contextual More at the far right and
lower-priority tools moving into that menu as space narrows. Slash choices stay
below the caret in a scrollable menu. Tables use edge count controls with
chevrons and protect nonempty content when reducing rows or columns. Excerpts
share a quiet left rule and small bottom-right attribution in reading/editing.
Opening the text-formatting **…** menu with the mouse leaves Text style
unhighlighted until you interact with it. Keyboard opening focuses the first
control; arrow keys navigate the menu and Escape returns to **…**, preserving
the selected passage.

Tickets and kanban boards live in ordinary notes. Type **/ticket** or **/kanban**
at a word boundary, choose with ↑/↓ and Enter (or Tab), name it, and press Enter
again. Escape cancels without consuming your text. Insertion preserves the
surrounding prose and returns the cursor to the note; Cmd+Z undoes it.

Home adapts to the work in each Space. Ordinary checklists appear in **To-dos**;
created tickets appear in **Tickets**, including those with no board. These
Kanban appears first, followed by paired **To do** and **Across this Space** cards,
then **Continue exploring**. The cards scroll independently and stack in narrow
windows; completed checklist items stay folded away.
Checking a to-do does not turn it into a ticket. Home remembers your chosen view
and completed-item disclosures when you return from a note, separately in each
Space and window, for that session. Boards open in **Board** view by default;
you can choose List whenever it suits you. Continue exploring is one horizontally
scrollable row containing every note in the Space, with recently updated notes first.

Drag a ticket onto a board chip to assign it, or onto **No board** to unassign
it. Clicking its board label offers the same choices with the keyboard. Dragging
an ordinary to-do onto a board turns it into a ticket. The **Board** view and
boards embedded in notes show the same items. Drag cards between To do,
In progress and Done; focused cards also move with the Left/Right keyboard keys.
Card footers keep the date on the left and urgency on the right.
A small delete button appears at a card's top right on hover or keyboard focus.
After confirmation it removes the ticket and its contents from the source note
and every board; deletions made in the editor can be undone with Cmd+Z.

Click a ticket title on a board or in Home’s ticket list to open its expanded
view. Edit its title, description, status and priority, or add, rename, reorder,
delete and complete checklist items. Progress stays visible on the card and in
the detail view. Checklist items remain nested tasks in the original note, so
the dashboard, embedded board and note share the same changes. Completing every
checklist item leaves the parent ticket’s status unchanged. The source-note
button returns to rich editing; formatted descriptions remain editable there.

Tickets receive a stable Space-local code such as **ORION-001** when saved.
Codes appear on cards and in details, work in local search, and are returned by
MCP ticket tools. Moving or completing a ticket keeps its code; deleting one
reserves the number. A copied ticket with a fresh identity gets a new code.
These assignments are saved with the vault. [Ticket behavior and storage](docs/tickets.md)
describes the first milestone and the later cross-reference work.

Every column has **Add ticket**: type, press Enter, and continue adding or press
Escape to finish. The new ticket belongs to that board and column, and is saved
in the note containing the board. In the editor, one Undo removes the insertion.
**Infer tickets from note** reads the whole note. It first collects existing
open to-dos, then uses two bounded AI readers to find additional actions in
sections of the remaining prose. Completed to-dos are filtered out before any
AI request. Section results are combined and deduplicated locally, with supporting
passages for review. Existing to-dos are promoted to tickets in place; new actions
are added only after you accept them. A changed note requires a fresh review.
The review shows the description, checklist steps and supporting text. When the
note gives a deadline or says work has started, you can accept or change the
suggested date and status. Relative deadlines use the day the note was last
saved. Existing deadlines and board columns are preserved. Without an AI
connection, Orion still collects written open to-dos and recognises explicit
deadlines in them.

Tickets appear as editable cards in notes as well as on boards, with soft shadows.
The optional **Set urgency** action offers Urgent, High, Medium or Low, with no
default urgency; choose Clear urgency to remove it. **Add date** opens an all-day date
picker. Dates and urgency follow tickets when moved between columns or boards.
Dashboard-created cards have no source-note label; note-created and inferred cards
retain theirs. Existing tickets keep their recorded attribution.

Type **/calendar** in a note to insert a date. Use arrow keys for days/weeks,
Page Up/Down for months, Enter to choose and Escape to cancel. Picked dates stay
fixed and round-trip through Markdown. Home shows a calendar when this Space
contains dated tickets, picked dates or recognised date mentions. Local recognition
understands phrases such as “next Friday”, ordinary written dates and ranges;
numeric dates use day/month. Inferred mentions are labelled separately from chosen
dates and deadlines. Relative mentions use the note's last saved date, visible in
the tooltip; editing that note may update the inferred date. Click an entry to
return to its note. This is entirely local and needs no AI key or calendar account.

Creating from Home's header asks which note should contain the new item; in board
view it preselects that board and its note. Rename an
embedded board directly in edit mode. Deleting its block leaves the tickets in
their source notes; they return to No board. Deleting the source note removes its
tickets from Home. Everything uses ordinary local autosave and window conflict
handling. Markdown retains portable checkboxes and invisible ticket/board
metadata; offline HTML exports render a static board using only included notes.

The current development toolbar promotes row/column insertion and deletion,
header and alternating-row controls to icons with hover labels. **Justify text**
(Cmd+Shift+J, or More in a narrow toolbar) formats the selected paragraphs and
survives reopening, reading and offline HTML export. Click it again to restore
left alignment. Lists retain one interactive checkbox per task. The table width
control shows its percentage directly, with no decorative icon beside it.

Each note remembers whether you left it in edit or preview mode during the
current window session. Returning to it restores that mode; **Done** leaves it
in preview. Note actions sit above the title and subtitle, which stay together
without a divider or concept/source statistics below them. The formatting
toolbar sits below the heading and groups controls with spacing instead of
vertical dividers. Active controls retain their outlines. It becomes
sticky only when scrolling takes it to the top of the writing pane. Entering edit
mode places the caret in text without automatically selecting an opening photo
or scrolling the note.

**Margins** in the toolbar (or **…** at narrow widths) toggles a horizontal ruler
directly below it, pinned together with the toolbar. On macOS 26 and later the
toolbar and **More** menu use the same native Regular Liquid Glass treatment,
while the ruler keeps the more
transparent Clear glass with no added frosting. Their materials stay independent
while their native surfaces move together. **More** opens on its own native
Regular glass surface and keeps the toolbar and ruler glass visible beneath it.
All three follow the Mac's Liquid Glass
appearance preference; maximum system tint makes even Clear glass more opaque.
The writing pane stops at its scroll
boundaries without elastic overscroll while editing.
Older systems, browser preview and accessibility modes use a solid surface.
Drag its left and right markers independently
to reflow the text immediately. With no passage highlighted, the ruler changes
the document body's margins. Highlight text to adjust only the selected
paragraphs or headings, including prose in lists and quotes; tables
and code keep their own layout. Each side runs from 0–25% of the available
writing width, without creating a special block.
The ruler follows your current selection while it remains visible. Rapid drag
adjustments keep the latest margin and selected passage as the app saves them.
Its markers
also support arrow keys, with Shift for larger steps. The small reset icon below
the ruler on the right clears margins for the current scope; click **Margins**
again to hide the ruler. Undo restores each completed drag independently. Margins
survive saving, reopening, reading, Markdown round trips, offline HTML export
and Word export.

**Block controls**, shown by three small rectangles inside **…**, optionally
groups the current paragraph, heading, list, table, image, quote, excerpt or
selected passage into a persistent block. Blocks and ordinary prose share the
same note. Clicking outside a block returns to normal writing without removing
the block; clicking back inside restores its controls. Use Block controls again
to remove the grouping while keeping its content. The `/block` slash command
also creates a block.

Press Enter in a block's paragraph or heading to continue in a new block. Use
Shift+Enter for a line break inside the same block. Lists, tables, code and quotes
keep their usual Enter behavior; Enter outside blocks continues ordinary prose.

Blocks have no visible box or decorative corners. Small plus controls just above
and below the active block insert another block with the same choices as slash.
The hamburger, upper plus and trash sit on one line above the block, clear of
table selection controls. The trash action deletes that block, and the hamburger
on the left lets you drag it to a new position or move it with the Up/Down arrow
keys. The small controls
have larger invisible click areas. Wrapping, unwrapping,
deleting and moving each support Undo. Normal writing can continue below the last
block, and images keep their free placement and text wrapping.

Block grouping survives saving and reopening through bounded Markdown comment
wrappers; reading and offline HTML hide those markers. This remains one document
format and does not introduce an application-wide preference. Text style/Header
choices are in **…**. In a narrow image toolbar, alignment and width also move
into **…**, while placement stays directly available.

Images can be dragged continuously within the writing column, staying at their
displayed size without a separate destination box or position label. Captions
move with the image, and the surrounding text wraps live. An internal paragraph
anchor and bounded free offsets preserve placement; Wrap text uses the roomier
side, and Above & below reserves the full line across the image's height.
Excerpts preserve editable quoted words and do
not synchronise subsequent source edits. See [the editor and narration guide](docs/editor-preview.md)
for interactions, persistence, limitations and historical preview validation.

## What Orion feels like

### One calm reading and writing surface

There is no Markdown mode and no read/write split. Click **Edit**, write with a lightweight word-processing toolbar, and return to the same page. Headings, tables, task lists, code, quotes, images, links, and numbered source citations remain portable Markdown underneath.

While editing a note, the microphone in the sticky writing toolbar records dictation and inserts the transcript at the preserved text cursor. The control remains available as the note scrolls. Recording and transcription stay on-device; the temporary M4A is deleted when bundled Whisper finishes.

After you stop, Orion saves the original transcript and, when the selected AI provider has a key, cleans up the transcript before insertion. Cleanup removes nonsemantic hesitations and accidental repetition, adds punctuation, handles clear self-corrections, and turns clear lists or explicit to-dos into ordinary bullets and unchecked tasks. It preserves your voice, meaning, qualifications and genuine uncertainty. For example, “Friday—oh no, actually Thursday” becomes “Thursday”; “maybe Friday or Thursday” keeps the uncertainty. Only the transcript and the local date captured when recording started are sent for this step.

One dictation can mix prose, tickets, new kanban boards, to-do lists and editable tables. For example: “Create a Launch board with tickets to check the download page and test updates. Remind me to bring a notebook. Put these costs in a table: Small is ten dollars, Medium twenty dollars.” Orion inserts the result directly in one Undo step, without a review screen. It can also choose useful structure without being told explicitly: a clear project work breakdown may become a board, a comparison with stated values a table, and simple errands a checklist. Uncertain thoughts, quotations and cancelled ideas should remain prose; it must not invent tasks or missing table values. Named existing boards are matched within the current Space, with ambiguous or missing matches left unassigned. This uses the same cleanup request, not a second AI pass.

Distinct project tasks and errands stay separate cards or checkboxes, even when you say them in one sentence. Immediately after AI insertion, **Use original dictation** in the writing toolbar replaces the result with the local transcript. That shortcut disappears when you make another document edit, so it cannot overwrite later writing. The full original remains accessible from **Original dictations** and **Sources**. You can also undo the entire insertion normally.

After Stop, the microphone button quietly shows processing without progress or success pop-ups. During cleanup, click that same button (**Use original** in its tooltip) to insert the local transcript immediately. Without a key for the selected provider, Orion uses only local Whisper transcription and never attempts AI cleanup. If an optional ticket, board or table is invalid, Orion keeps the validated cleaned writing without another AI request. Provider errors, a timeout or an invalid cleaned transcript still use the original. If an audio segment fails, Orion preserves the words it did recover and shows an incomplete-recording error; it skips AI interpretation because the missing speech might change your intent. Cleanup has a 45-second limit and accepts up to 24,000 Unicode characters; longer dictation stays complete and local. Insertion is one Undo step. **Original dictations** at the bottom of the note opens the unedited transcript, also available in **Sources** after reopening Orion. Original transcripts stay local except for the optional text cleanup request; audio is never sent for this step. You can browse Home, Sources or another note in the same Space while dictation continues. A floating control shows the timer, lets you stop, and returns to the recording note. Stopping inserts at that note’s original cursor without interrupting the page you are using; Undo remains available when you return. Switching Spaces or closing the editor stops capture and preserves the original in Sources. An incoming replacement from another window prevents insertion into a changed document.

Small edition builds process two-minute segments. The current `0.5.3` Medium download bundles Whisper Medium, loads it once per dictation, and transcribes overlapping 30-second windows in the background. Both keep all generated text hidden until you press Stop, and neither imposes a fixed recording-duration cap.

AI actions are available when their provider keys are configured, without an editor AI toggle. Type `/write` or choose **More → Write with AI** to open a compact frosted composer at your captured cursor. Choose **Sentence**, **Paragraph**, or **Section**, optionally add a direction, then press **Write**. Leave the direction blank to continue from that cursor. Escape or Cancel returns you to writing; merely selecting text or opening the composer makes no AI request.

Selecting a passage puts **Rewrite**, **Generate image**, and **Link** beside it. Rewrite accepts an optional direction and offers Clarify, Tighten, Simplify, Expand, or Enrich from the active Space. Proposals remain unsaved until you accept them, Discard preserves the original, and one ordinary Undo reverses acceptance. Writing and rewriting use the selected provider's key; image generation needs both that planning provider and OpenAI rendering configured. Missing-key explanations apply to the requested action. Choose **Fast** (Flare) or **Detailed** (Sunburst) for images; their bytes remain transient until accepted. Cancel prevents queued work and discards late output; a provider request already in flight may still complete and incur usage.

**Link** works without any API key. Select words and use **Search notes or paste a URL** to link to a note in this Space or a web address while keeping the wording unchanged. **Create a linked article** retains the existing blank-page and AI article options in the same composer. The toolbar and Cmd+K open it too. Web links persist through the normal Markdown save path; while editing, use **Open** in the Link composer or Cmd-click to open the default browser. Ordinary clicks keep the text editable.

The live input composers share a frosted HTML treatment, while the toolbar and More keep their native Liquid Glass surface.

Illustrations can use **Selection only** or **Related Space**, independently of image quality. Related Space searches for relevant passages, reads independent questions in parallel, follows important gaps and compresses the findings into a grounded visual brief. It adapts to useful evidence rather than reading a fixed quota of notes. Selection only sends the highlighted passage and your optional direction; it excludes the note title and surrounding Space material. The initial choice follows your existing AI-context setting, and you can override it for one image.

Research uses your selected Intelligence model with Low reasoning; the final brief uses your selected reasoning effort. Planning needs that provider's key; rendering needs an OpenAI key. Progress names the current stage, limited coverage is disclosed, and Retry preserves completed research and the brief. If insertion fails, Retry restores the downloaded image without generating it again. Scope or supporting-evidence changes invalidate stale work; unrelated note edits do not restart it. No notes are changed during planning. See [adaptive image context](docs/adaptive-image-context.md) for boundaries and recovery details.

**New note** opens a blank page below the formatting toolbar. A faint **Title** hint appears only while the cursor is on the empty first line; move to the second line and only **Subtitle** appears. Move into the body and both hints disappear. Both lines are optional: press Enter through either or click straight into the body to start writing. At the start of the body, Backspace removes the empty subtitle row, then the empty title row, bringing the body to the top. The note remembers removed rows when reopened. At that same starting position, Enter restores the title row; Enter in that row restores the subtitle. Backspace on an empty heading also removes its row. Existing heading text is preserved until you clear it yourself, and Enter elsewhere in the body keeps its usual paragraph behavior. The hints are never saved as text. Unnamed pages appear as **New note** in navigation until you name them.

When a key is configured for your selected AI provider, the chevron next to **New note** opens **Generate**: a note, a podcast script, a slide deck, or a slide deck written to be heard. The chevron stays hidden without that key. Each result lands as an ordinary note. Generated articles receive an AI-written title alongside their body; a title you edit during generation is preserved. **Play** in the note header reads the open page with System speech, OpenAI `gpt-4o-mini-tts`, or an optional ElevenLabs key. Slide decks generate complete `gpt-image-2.6-sunburst` slides that letter the title and bullets in distinctive fonts, hide speaker notes on screen, and Play times those slides to the narration.

Image generation uses GPT Image 2.6 at maximum quality (`quality: "max"`, `complexity: "high"`) with lossless PNG output at 1536 × 1024. **Detailed** uses Sunburst by default; **Fast** selects Flare while retaining maximum render quality. These are separate image models, not the Responses API's Fast mode. Maximum quality can take longer and use more image tokens. See [OpenAI's image parameters](https://developers.openai.com/api/docs/guides/image-prompting#model-parameters). Images remain previews until you accept them.

Generate shows **Use notes from this Space**, initially matching your context setting. Turn it on for a single generation without changing that setting. Authored notes provide context even without imported Sources: Orion uses the Space overview, a compact note directory, and relevant note excerpts. Decks and podcasts share one outline before up to six writers work on separate sections; slide images follow in their own parallel waves. Planning caps high reasoning at medium while writers keep your selected effort. With context off, Orion uses only your instructions and cannot describe the saved project.

Short sources read concurrently. In a fresh Space, a small batch with clear, separate ideas can go straight from validated readings to parallel writers, removing another provider planning round. Overlapping ideas, tasks, custom instructions, and existing-note integration retain shared planning. Writers keep your selected reasoning effort; reading and planning cap at medium. A single short source keeps its direct one-call path.

Ready sources can proceed while other files download or transcribe; unfinished inputs stay queued after you apply the completed import. PDF pages extract in a separate four-slot local pool. Source readers share slots fairly, start at four, and grow to six after clean responses. All AI work shares a ten-call cap, while recent successful provider calls avoid repeated credential probes. Actual latency still depends on the provider and the amount of writing needed.

In **Settings → Voice**, save ElevenLabs voice IDs with names and choose the
voice used for ElevenLabs conversations and Play throughout Orion. You can rename or remove saved voices
there without changing your ElevenLabs library. Your previously selected voice
is preserved when upgrading.

### A wiki that maintains itself

Teach Orion a phrase once and it becomes durable vocabulary for that Space. Create a blank destination or ask the selected provider to write a focused canonical article. Future occurrences link automatically, while Unlink preserves the words and disables that phrase until it is deliberately taught again.

When Orion names a page from a highlighted passage, it checks the active Space's titles and aliases. A matching article is reused, and an empty article can continue generating under its canonical name. If AI suggests the current note or an ambiguous name, Orion tries a more specific title automatically. The link composer identifies existing articles before linking, and their text stays intact.

Use **Cmd+Shift+N** or **File → New Window** to open another Orion window in the current Space. Each window can browse a different note or Space, with its own Back and Forward history. Edits sync across windows; competing edits to the same text offer a choice before saving. A refresh that overlaps this window's own save is retried against the current library, so a delayed read cannot roll back the editor or create a false conflict. Closing one window leaves the others open, and quitting Orion saves every window first. **Cmd+N** continues to create a note.

For a focused document view, click **Open in writing window** immediately left of
Download in a note's top bar. The same note opens ready to edit in its own
resizable window without the sidebar or library navigation. Changes save back to
the original note. Follow links in the library while keeping your draft open. The writing-window
header keeps only the title and Download. Opening the same note again brings its
existing writing window forward.


Drag any unused part of the top bar to move the window, including the space above the sidebar and the gaps around navigation and search. Buttons keep their normal actions.

The note editor’s **Note font** dropdown offers Sans serif (default) and Serif for
reading and writing. Interface text uses Hanken Grotesk; the Home headline,
its supporting paragraph, and note titles use Lora. Hanken Grotesk provides the main sans-serif style, with stronger weights
for small controls. Both font families and their real italics are bundled for offline
use under the SIL Open Font License; see
[`docs/typography.md`](docs/typography.md).

**Settings → Appearance → Liquid Glass** has one on/off switch, a shared tint
opacity slider, and a background blur slider. The top bar and sidebar form one
continuous surface, with matching colour and opacity and no divider between
them. The reading canvas meets this frame with a softly rounded top-left corner.
With glass off, a continuous thin border follows its top and left edges.
Glass always uses Apple's Regular style. macOS 26 and later use native
`NSGlassEffectView`; older Macs fall back to native frosted glass.

Tint opacity runs from 0–100%; lower values reveal more of the desktop, while
100% makes the frame solid. Background blur controls added native frosting;
Regular glass keeps its own blur at zero. Turning glass off preserves both
sliders, and Reset glass restores the defaults. Existing separate area tints
are combined into one shared value when loaded.

Text stays fully opaque and the reading surface stays solid. Light/Dark/System
appearance and macOS Reduce Transparency and Increase Contrast are respected.
Browser previews remain opaque. See [native glass implementation notes](docs/window-glass.md)
for the Apple references and platform boundaries.

New note and its generation chevron share a translucent control surface when
native glass is active. It is slightly more opaque than the surrounding sidebar
and returns to solid styling when glass is off. The sidebar brand mark is a
freestanding O with no background tile.
**Icon colours → Theme** colours this O and the running macOS Dock icon from
the active accent, with a deeper dark-mode finish and a lighter daylight finish.
Custom accents and live System-mode changes carry through. **Original** restores
the teal/cobalt mark. Finder uses the packaged icon. Theme changes affect only
the running application, so the installed app bundle and its code signature
remain unchanged.
Selected navigation items, the Space switcher, and both dropdowns also follow
the glass toggle. Dropdowns have stronger frosting to keep their content readable.

When a substantive note changes, Orion can refresh the canonical articles genuinely affected by it. Useful new evidence is woven into the existing prose instead of appended as a change log or a stack of source summaries.

### Sources and tasks remain first-class

Every citation opens the preserved source. Every open Markdown task appears on Home with its source note and best matching concept, and it can be completed without entering edit mode. Notes and sources can both be deleted with provenance, link, relationship, and orphan cleanup.

### A Space has memory

Home carries a living **Across this Space** orientation below work. It keeps the last useful overview visible while knowledge changes and falls back to a deterministic local summary when AI is unavailable.

Set preferred names for the active Space in **Settings → Transcription → Name spellings**. Enter one name per line and add known variants after `=`, for example `Mira = Myra, Meera`. The list corrects the generated Space overview and guides dictation cleanup while preserving the original transcript for recovery.
Even one short note can produce a summary. The overview grows with the material;
brief Spaces can stay at a sentence or a few short paragraphs. Blank starter
notes do not count as knowledge, and a local summary stays visible during AI refreshes.

Use the concept count at the top of Home to jump to the Space's **Concepts** list.
Pick a concept to open its linked article or note. **Show all** expands the
alphabetical list when it has more than six entries.

Automatic summaries wait until you have paused writing for three seconds.
Incoming summary results also wait for that pause before updating the Space.
Unchanged notes reuse their local digests, and a completed refresh clears
redundant scheduled work. Autosave continues on its usual schedule; the
explicit summary refresh remains available immediately.

**Settings → Appearance** lets you save up to 24 named personal palettes.
Saved palettes appear in the same room-preview grid as Orion, Tide, Grove, and
Ember, with update and delete controls on each saved card.
Canvas depth and Surface lift retain your chosen colours while adjusting their
appearance. Save a new palette, explicitly overwrite an existing one, revert
changes, or delete a saved choice. Dark, Light, and System remain independent.

**Home atmosphere** has six choices: Mirage, Signal Decay, Field, Line Waves,
**Opal** (iridescent glass ribbons), and **Ripple Glass** (overlapping optical
ripples). Older retired effects migrate to Mirage. The glass effects are local
WebGL with no downloaded artwork, textures, or external shader dependencies.
Their colours follow your room and accent; Still, Calm, and Alive control motion.
Light mode uses a gently shaded paper backdrop, richer coloured midtones, and
restrained highlights. The optical effects use separate daylight lighting
so their highlights stay light. Mirage retains crisp lens edges and refraction
detail in light mode, using the same rendering resolution as dark mode.
**Appearance → Always dark** keeps just the Home
hero dark, including readable text and controls; **Match theme** restores normal
light/dark behaviour. Existing colour and motion choices are preserved.
Choose **Colour 1** and **Colour 2** with their colour pickers or hex fields
beside the four presets. The pair colours every shader and preview, saves with
appearance settings, and adapts its brightness for light and dark rooms. Any
third shader colour is a blend of your pair. Changing one choice leaves the
other intact. **Reset colours** or choose a preset to restore its original
multi-colour palette. Existing single-colour settings keep their previous look
until you edit them.
They pause when hidden and respect reduced motion.

### Your atlas can leave the app

Export the open note, one visible link hop, or an entire Space as:

- a self-contained HTML article with interactive visualisations that work offline;
- an editable Word `.docx` with headings, lists, tasks, tables, links, local images, and citations; or
- portable Markdown files with adjacent image assets.

Word exports use a clean document layout: free image placement and note frames
flow into regular Word content. Document and paragraph margins become editable
Word indents. DOCX imports preserve semantic formatting, literal text and code,
including tables without a header. Embedded pictures become descriptions with
a warning; complex tables use a readable fallback. Import Studio and MCP
use the same bounded importer. DOCX import does not restore Orion's margin settings;
Markdown round trips preserve them.

HTML imports retain headings, emphasis, code, lists/tasks, quotes,
safe web links and simple tables as editable note content. Images become
descriptions; styling, active content and remote assets are not imported.
Complex structures use readable text with a warning. The full semantic
extraction remains in Sources even when the editable note needs a shorter
excerpt. This preserves extracted content, not the original HTML file or page
layout.

Code preserves literal backticks and spacing through saving and reopening,
including table cells containing backslashes and pipes. Imported source
citations can attach to an existing source in the same Space, updating the
note and source relationship together; they never fetch or import a missing
citation target.

Web and Word exports include only the selected notes and safe citation attribution. They exclude raw source bodies, Chat, settings, provider keys, import state, and every other Space.

## The orchestration topology

Orion does not ask one model call to read a library, decide what matters, rewrite existing notes, and hope the answer is internally consistent. Long imports run through a host-owned topology with typed artifacts and explicit authority at every transition.

```mermaid
flowchart TD
    A["Validated Space root<br/>or bounded local orientation"]
    B["Reading blueprint<br/>questions + complete range manifest"]
    C["Adaptive source readers<br/>exact ranges · up to 6 calls at once"]
    D["Grounded claim ledger<br/>importance · novelty · synthesis seeds"]
    E["Typed semantic routing<br/>exact note IDs + versions"]
    F["Writing blueprint<br/>idea-first outputs + exclusive ownership"]
    G["1–6 disjoint writer slots"]
    H["Local validation<br/>coverage · evidence · links · provenance"]
    I["One atomic Space update"]

    A --> B --> C --> D --> E --> F --> G --> H --> I
```

A genuinely short source can still finish in one direct call. The topology exists where it adds coherence; it is not a tax on small imports.

Larger selections are automatically processed in smaller batches, in source order. Orion checks both total source size and the reading sections needed for complete coverage before synthesis begins, including dense Unicode text. Completed batches are combined in Results, and every original source is preserved. A single document that exceeds one batch's capacity still receives an explicit size or coverage explanation.

Import recovery is automatic; Results never asks you to click Retry or Resume. Temporary connection failures and the readiness check have bounded retries. If a short direct synthesis times out or cannot produce a valid result, Orion makes one recovery pass through smaller, checkpointed reading and writing stages with the selected model. Failed stages can resume twice, retaining accepted work. An active direct synthesis is not interrupted at the soft finalization cutoff; transport and overall safety limits still apply.

If recovery is exhausted, Results clearly says **AI synthesis is incomplete**, shows the failed stage and a redacted error detail, and offers **Keep available notes** to save the available notes and complete sources. Authentication, billing, and rejected-request errors require attention in Settings or the provider account; Orion does not keep spending requests on them. Preserved source previews are never presented as successful AI synthesis. Recovery checkpoints belong to the current session, not a crash-resumable background queue.

### The reading plan comes before interpretation

The first blueprint receives a complete, immutable source-range manifest and a bounded orientation to the Space. It decides what each section needs to answer before any reader interprets the prose. It cannot invent ranges, drop material, or establish claims about text it has not read.

Readers inherit that shared thesis but receive only their exact source range and explicitly scoped comparison context. Their output separates:

- **source claims**, supported by exact source ranges; and
- **Space-lens interpretations**, supported separately by existing note references.

This prevents a familiar idea from being mistaken for something the imported source actually said.

### Width is adaptive, concurrency is bounded

Initial ranges are derived from page and text density rather than an arbitrary chunk count. If one dense branch is incomplete, Orion narrows only that branch and keeps its successful siblings. Logical reading width may grow; physical provider width never exceeds six concurrent calls.

That distinction matters: difficult material gets a closer reading without turning one malformed response into an unbounded agent tree or a storm of duplicate requests.

### Claims become knowledge objects, not chunk summaries

Each reader returns atomic claims and importance-ranked synthesis seeds. A seed proposes a durable object with a semantic title, thesis, exact supporting claims, and a typed contribution to the Space: `new`, `extends`, `contradicts`, `connects`, or `qualifies`.

The writing blueprint must account for every seed as a primary output, a justified merge, or an explicit low-value omission. Adjacent passages can split when they express different ideas; distant passages can combine when they establish one thesis. Note boundaries follow meaning, not files, pages, chapters, or worker assignments.

There is no twelve-note cap or forced seed-merging ratio. Each note develops one clear thesis with distinct supporting details; qualifications stay beside their claims, and source assertions remain distinguishable from interpretations. The existing thirty-output atomic safety boundary and token budgets still apply, with at most six provider calls at once. Local recovery combines only identical title-and-thesis seeds, retains exact source wording, and avoids repeated paragraphs.

Readers identify durable link phrases independently of sentence-length argument titles. Before writing, the shared plan maps those phrases to appropriate canonical notes and records meaningful supporting, qualifying, or conflicting arguments. After all outputs exist, Orion resolves their destinations and relationships locally. The existing connections inspector shows direction and reasons; sharing a source alone does not connect two notes, and no graph canvas is needed.

### Typed routing is a capability boundary

After the source has been read, Orion contracts a small existing-note candidate universe locally. A typed router classifies each exact note version as:

`unrelated` · `duplicate` · `extends` · `contradicts` · `uncertain`

Coverage must be exact: missing, duplicated, extra, stale, substituted, or cross-Space entries invalidate the result. Routing grants read eligibility, not write authority. A full note body can be opened only through an allowed route; revising it additionally requires one exclusive writer to own that exact frozen version.

### The host has the final say

There is no final model call that rewrites all accepted prose. Orion locally validates source coverage, claim support, note versions, destination ownership, citations, links, concepts, tasks, provenance, and aggregate limits. Only then does it apply the complete result atomically.

No provider call occurs after local assembly begins.

## Persistent Space memory

Large Spaces should not be reread from raw note bodies before every import or enrichment. Orion maintains a replaceable semantic hierarchy keyed by exact content fingerprints:

```mermaid
flowchart LR
    A["Versioned notes"]
    B["Deterministic<br/>whole-body digests"]
    C["Stable clusters<br/>roughly 24–32 notes"]
    D["Typed cluster<br/>blueprints"]
    E["Recursive parent<br/>blueprints"]
    F["Root Space<br/>blueprint"]
    G["Across this Space"]

    A --> B --> C --> D --> E --> F --> G
```

Every level keeps stable downward references to the exact note versions beneath it. A changed note invalidates its digest and affected ancestors, then Orion refreshes that path sequentially. Unchanged clusters are not reread, and the last valid root remains usable while maintenance runs.

Single-cluster Spaces use their current body digests directly in one overview call, so an older note summary or starter description cannot replace the material being summarized. Changes to the digest contract invalidate obsolete cached summaries automatically without changing the notes.

This hierarchy is orientation and routing memory—not a substitute for evidence. When exact facts matter, Orion follows the references back down to the underlying note or source.

If existing-note AI context is disabled, the hierarchy may still exist locally for fingerprints, search, and collision safety, but none of its blueprints, digests, routing signals, or note-derived content is sent to a provider.

## Recovery without hand-waving

Long-running knowledge work fails in more interesting ways than a simple retry button suggests. Orion contains failure at the smallest safe scope:

- A dense or contract-invalid source branch can receive a closer read without repeating successful siblings.
- A malformed multi-output writing slot can narrow while completed disjoint slots remain accepted.
- Provider-wide authentication, billing, availability, rate-limit, or timeout failures do not trigger recursive subdivision.
- Versioned session checkpoints retain accepted readings, routes, plans, and drafts so a safe resume calls only unfinished work.
- Changed source text, Space state, model, or guidance invalidates the checkpoint instead of applying stale work.
- If structured synthesis cannot finish safely, Orion preserves the complete source and lands an honest editable note instead of disguising partial orchestration as success.
- Nothing partially mutates the Space: local validation and atomic application remain the final barrier.

The result is an orchestration system whose useful parallelism is bounded, whose state is replayable, and whose failures do not silently widen authority.

## Local-first by construction

Local-first does not mean pretending network AI is local. Orion makes the boundary explicit.

| Data or operation | Where it happens |
| --- | --- |
| Notes, concepts, relationships, source metadata, Chat history | Plaintext `vault.json` in Orion's local application-data folder |
| Preserved source text | Local content-addressed files under `attachments/sources/` beside the vault |
| Provider credentials | OS credential store; never written to the vault or returned to the renderer |
| Text/PDF/DOCX parsing | On-device |
| Image and scanned-PDF OCR | On-device through the macOS Vision framework |
| Media transcription | On-device with bundled Whisper and AVFoundation |
| YouTube media | Temporary local download, deleted after transcription or failure |
| Manual import, editing, search, links, tasks, export | Local; no provider key required |
| AI organization and writing | Bounded declared context sent to the selected OpenAI or Anthropic model |
| OpenAI organization | Responses API with `store: false`; account-level provider policies still apply |
| Claude/Codex connector | Local MCP process with bounded Space-scoped reads and explicit-Space writes |

The renderer's desktop CSP blocks arbitrary network access. Native commands validate their inputs and own provider calls, public-web fetching, file writes, credentials, OCR, transcription, and export.

Orion has no sync service, collaboration server, telemetry integration, OCR service, or transcription service. The vault is not currently encrypted, and exported files are ordinary unencrypted snapshots. Review important AI-generated claims before relying on them.

## Codex and Claude can work inside Orion

Orion bundles the same local, read-write MCP server in two zero-configuration integrations:

- **Codex:** open **Settings → Connections → Install in Codex**, then confirm installation on Orion's plugin page.
- **Claude Desktop:** open **Settings → Connections → Install in Claude**, then accept the bundled extension prompt.

Both integrations discover Spaces, search and browse bounded content, open exact notes and sources, return `orion://` citations, and create, update, or delete ordinary notes. Reads default only to the active Space. Every write requires an explicit exact Space ID.

The connector rereads the real vault for every call, shares Orion's advisory lock and atomic replacement protocol, makes no network request of its own, and cannot read either provider key. Text deliberately returned to Codex or Claude is then governed by that product's account settings.

While Orion is open, the integrations can also use its AI and context engine.
Enable **Settings → Connections → Orion workflows**, select allowed Spaces,
and independently allow API use and workflow writes. Older libraries start with
these workflows disabled. The existing direct read/write tools keep their access.

The expanded MCP surface has **67 tools**: 41 local library tools, fifteen
workflow/capability/job tools, three edit-review tools, one active-editor-context
reader, three existing voice work-order tools and four selected-editor-action tools. It can build local evidence packets; research,
compare, review, find gaps, or prepare briefs using Orion's configured AI;
process text, files, webpages, and YouTube through the full import flow;
reprocess preserved sources without duplicate provenance; generate notes,
podcast scripts, and decks; develop canonical articles; enrich knowledge; and
refresh the Space hierarchy. AI work is billed to the provider account configured
in Orion. Its existing-note context preference remains authoritative.

Boards and tickets are also available through MCP. Connected assistants can list
boards and tickets, read a board with its source note, create or rename boards,
add tickets, and move tickets between columns or boards. To infer work from a
note, the assistant reads that board's source, proposes actions supported by the
text, and saves authorized tickets with the current note version. These local
tools work with Orion closed and do not call a provider themselves. Stale writes
and cross-Space assignments are rejected; tasks remain portable Markdown.

Workflows return jobs with status, cancellation, exact note citations, bounded
evidence, freshness, and available usage metadata. They commit through the same
revision checks and atomic writer as the app. Research and AI search do not modify notes or Chat. `orion_search_space` uses
adaptive exact-passage retrieval; `orion_export_word` prepares a Word document
without AI and asks for its destination in the native Save As dialog. The private app connection requires no hosted endpoint or separate daemon.
See [the workflow contract](docs/mcp-intelligence.md) for bounds and behavior.

External assistants can also propose focused edits or a rewrite in a specific
open note. Orion shows its ordinary highlighted review with Accept changes and
Discard; submitting a proposal does not change the note. This review waits
independently of research. Its receipt distinguishes acceptance in the editor
from successful saving. Direct local MCP writers retain their immediate-write
behavior; review requests never silently fall back to those writers.

External assistants can read the selected passage or cursor in an exact open-note
window with `orion_get_editor_context`. This includes unsaved text and needs only
an enabled workflow connection and permission for that Space. It returns a bounded
reference with explicit local version and coordinate system; it never grants edit
authority, reads surrounding prose, or starts voice. Completed tasks are hidden
unless history is explicitly requested.

A separate four-tool lane captures the real rich-editor target for inline Write,
Rewrite or image generation, then starts that exact captured action on request.
It uses the configured provider and ordinary in-note preview with Accept/Discard
and one Undo. Capturing is local and makes no provider call; both capture and start require
AI and write grants for the exact Space. No caller supplies replacement ranges,
selects a model, or accepts the preview. Receipts distinguish generation, review,
acceptance in the editor and native-verified saving. These source capabilities
need the matching running app and connector; an older installed copy does not
acquire them automatically.

Twenty-one additional local tools provide exact source passages and note sections,
batched note reads, concept and link-path navigation, provenance tracing, tags,
Markdown tasks, duplicate detection, integrity checks, and recent changes.
Version-guarded text edits and atomic metadata batches reject stale targets
before saving. These tools work with Orion closed and use no provider account.
MCP can also create movable writing blocks and the content of slash commands—
headings, tasks, lists, tables, code, web/note links, excerpts, and existing images—
through `orion_apply_note_command`. The result uses the same portable format as
the editor and remains editable when reopened. Every command checks the current
note version and exact Space before saving.
Claude and Codex can also append interactive visualisations to a note by passing
an artifact JSON object to `orion_insert_visual_artifact`. The connector validates
the document and its calculator ranges locally before saving.
Structured layout commands also support paragraph justification/indents,
document margins, existing managed-image placement/captions and table geometry.
Tables have structured cell, row, column and dimension operations with exact
anchors and guards against unintended content removal. These commands retain
the same Space and version checks.
Explicit inline commands apply/remove bold, italic, strikethrough or code inside
ordinary paragraphs/headings, and remove an explicit web/note/concept link while
preserving its label. They reject partial Markdown syntax and retain unrelated
formatting. Source citations and automatic concept decoration have separate
semantics and are not changed by unlinking.
See [all 21 tools and their contracts](docs/mcp-library-tools.md).

## Download

[**Download Orion 0.6.10 for Apple Silicon — Whisper Medium**](https://github.com/zug11/orion/releases/download/v0.6.10/Orion-0.6.10.m-Apple-Silicon.dmg)

This release includes Whisper Medium and its persistent dictation worker, the
Claude connector and the Codex plugin. It is Developer ID signed,
Apple-notarized, stapled and Gatekeeper-accepted. Verify the installer with the
[SHA-256 checksums](https://github.com/zug11/orion/releases/download/v0.6.10/Orion-0.6.10-SHA256SUMS.txt). Small edition builds are available
in [earlier releases](https://github.com/zug11/orion/releases).

Requirements:

- Apple Silicon Mac
- macOS 13.3 or later
- A supported ChatGPT sign-in or provider API key only for optional AI features

Each release bundle is self-contained. It includes the Vision OCR helper, its selected Whisper model and runtime, `yt-dlp`, Deno, Claude connector, and Codex plugin. The two editions share the same app identity, so installing one replaces the other. No Homebrew package, Python environment, ffmpeg installation, local model server, or transcription API key is required.

## Build from source

### Prerequisites

- [Git LFS](https://git-lfs.com/) 3.x
- Node.js `^22.13.0` or `>=24.0.0`, with npm
- A stable Rust toolchain with Cargo
- Xcode Command Line Tools or Xcode
- Apple Silicon macOS 13.3 or later for the bundled native runtime

### Run the desktop app

```bash
git lfs install
git lfs pull
npm ci
npm run tauri dev
```

The first Rust build is substantial because Tauri and native dependencies compile from a clean target directory.

### Run an isolated native preview

Run `./script/build_and_run.sh --verify` (or the Codex **Run** action) to build
and open **Orion Preview** with native Liquid Glass and the bundled fonts.
It stages the current sources under `/private/tmp`, installs the exact npm
lockfile, rebuilds helpers and connectors, and creates a local ad-hoc signed
app under `~/Applications/Orion Previews`, linked from `outputs/native-preview`.
The runnable copy stays outside Documents to avoid File Provider metadata
invalidating bundled framework signatures. Its library and Keychain service use
`app.orion.desktop-preview`; it does not replace the installed Orion or copy
its library. Preview data persists between builds. This is a local preview,
not a notarized release. `outputs/native-preview/latest-app.txt` records the
latest bundle path.

### Run the browser preview

```bash
npm ci
npm run dev
```

Browser preview is a renderer-development convenience, not Orion's desktop security model. It uses `localStorage`, keeps entered provider keys in memory for the current tab, and cannot run native Vision OCR, offline transcription, YouTube import, native export, or Keychain-backed credential storage.

For the real local macOS app with saved connections, use `npm run build:local`.
It selects the installed Developer ID Application certificate (or the explicit
`ORION_CODESIGN_IDENTITY`) and keeps the app's signing identity stable across
rebuilds. Ad-hoc signing changes that identity with the code and can cause Keychain
to request authorization again. This local build does not publish or notarize a release.

On macOS, provider keys and ChatGPT sign-ins share one protected Keychain record
and one native session cache. Parallel workers and connection checks reuse the
unlocked record. Older entries move over when their connection is first used and
retire only after the new record is saved and verified; their existing permissions
may require a final approval during that migration. If a prompt is dismissed,
Orion stops retrying until **Settings → OpenAI connection → Unlock saved connections**
is chosen. Credentials never enter the vault, renderer, logs or MCP.

### Useful commands

| Command | Purpose |
| --- | --- |
| `npm run check` | Run renderer tests, type-check, and create a production renderer build |
| `npm run tauri dev` | Run the complete desktop application |
| `npm run tauri build` | Perform the canonical native integration build |
| `npm run build:local` | Build the real local macOS app with stable Developer ID signing for saved connections |
| `npm run build:mcp` | Build, package, sign, and protocol-test the Claude connector |
| `npm run build:codex` | Stage and contract-test the Codex plugin |
| `npm run build:desktop` | Build native helpers, renderer, MCP connector, and Codex plugin in dependency order |
| `cargo test --manifest-path src-tauri/Cargo.toml` | Run Rust host tests |
| `cargo test --manifest-path src-tauri/mcp-server/Cargo.toml` | Run MCP server tests |

Native bundles are written below `src-tauri/target/release/bundle/`. Public release packaging additionally requires Developer ID signing and notarization. Use `./script/package_release.sh 0.6.0` for Small and `ORION_WHISPER_MODEL=medium ./script/package_release.sh 0.6.0.m` for Medium rather than treating a local ad-hoc build as a distributable release. Set `ORION_NOTARY_PROFILE=orion-notary` on the maintainer's Mac to submit and verify the finished installers with Apple.

## Architecture

| Layer | Responsibilities |
| --- | --- |
| React 19 + TypeScript + Vite | Workspace, editor, import queue, search, navigation, Chat, export composition |
| Tiptap 3 | Direct rich-text editing with portable Markdown persistence |
| Tauri 2 + Rust | Atomic vault persistence, Keychain access, provider calls, native dialogs, bounded webpage fetches, attachments, export |
| pdf.js + Mammoth | Local PDF and DOCX extraction |
| macOS Vision sidecar | Selective image and scanned-page OCR |
| AVFoundation + whisper.cpp | Local media decoding and transcription |
| Independent Rust MCP server | Lock-safe, Space-scoped Codex and Claude tools |
| Vitest + Rust tests + protocol harnesses | Renderer behavior, trust boundaries, schemas, packaging, citations, and cross-Space isolation |

### Vault

The canonical desktop vault is:

```text
~/Library/Application Support/app.orion.knowledge/vault.json
```

It is schema-versioned and stores all Spaces in one snapshot. Saves are serialized, flushed to a temporary file, and atomically replaced. Orion and its MCP server coordinate through a sibling advisory lock and revision checks so an external agent write cannot be silently overwritten by stale renderer state.

The desktop stores nonempty preserved source text separately under `attachments/sources/<sha256>.txt`, so ordinary note saves do not serialize and rewrite those imported texts. The schema-3 vault keeps references to those files; notes themselves remain in the main snapshot. Existing inline schema-2 libraries migrate automatically after the source files are safely stored, with a revision check protecting concurrent edits. Back up the application-data folder, including `attachments/`, rather than copying `vault.json` alone. Use the matching bundled MCP connector because older schema-2-only builds cannot read the new format.

Desktop saves also keep rotating vault backups under `backups/`: three recent versions, seven daily representatives and four weekly representatives, with at least ten minutes between backups. Backup failures do not interrupt an ordinary save. An invalid or unsupported vault opens a recovery screen where available backups can be restored; Orion never silently replaces it with an empty library. Direct MCP writes do not create additional backups. A fresh installation starts completely empty—no sample notes, sources, or conversations are seeded.

## Repository map

```text
src/
  App.tsx                         Space and vault orchestration
  components/                    editor, import, Chat, Home, sources, navigation
  lib/knowledgeOrchestration/    typed plans, readers, routing, writers, recovery
  lib/spaceKnowledge.ts          persistent digests and Space hierarchy
  lib/files.ts                   local source extraction
  lib/wiki.ts                    canonical links, references, and backlinks
  lib/storage.ts                 validated IPC and browser fallback
  lib/webExport.tsx              scoped offline HTML export

src-tauri/
  src/lib.rs                     native host and trust boundaries
  mcp-server/                    independent local read-write MCP server
  native/                        Vision OCR and Whisper sidecar sources
  binaries/                      bundled native executables
  resources/                     model, connectors, notices, and licenses

codex/orion/                     canonical Codex plugin source
mcp/orion-claude/                Claude extension manifest and documentation
script/                          native, connector, verification, and release tooling
```

## Verification

The normal handoff suite is:

```bash
npm run check
cargo test --manifest-path src-tauri/Cargo.toml
cargo test --manifest-path src-tauri/mcp-server/Cargo.toml
cargo fmt --manifest-path src-tauri/Cargo.toml -- --check
cargo fmt --manifest-path src-tauri/mcp-server/Cargo.toml -- --check
```

For native or release changes, also run `npm run tauri build`. Connector builds run lifecycle, schema, citation, read/write, and Space-isolation harnesses against the exact packaged binaries.

Contributors should read [AGENTS.md](AGENTS.md) before changing Orion. It is the durable product and engineering contract for persistence, privacy, orchestration, links, connectors, native packaging, and release safety. Deferred product directions live in [ROADMAP.md](ROADMAP.md), and bundled dependency attributions live in [THIRD_PARTY_NOTICES.md](src-tauri/resources/THIRD_PARTY_NOTICES.md).

---

<p align="center">
  <strong>Orion turns a collection of material into a place you can think.</strong>
</p>

Short text selections can opt into **Generate title with AI** in the link composer.
Orion names the destination before creating the article; the selected prose stays
intact, with a different linked title inserted above its containing block.

### Talk to Space and agent working context

Chat and voice research can request a whole note or source in one bounded read,
including long drafts around 18,000 words when they fit the text budget. The reader
retains exact passages from beginning to end and reports any missing ranges; larger
documents remain explicitly partial. Detailed text stays in the research worker,
while voice receives compact findings and references.

Each voice work order sends the original spoken request through the same Chat
reading and edit flow, with recent conversation for follow-ups. The coordinator
can choose complementary read-only scopes while every worker retains that exact
request, rather than receiving a rewritten authorizing question. Independent
work orders keep this work parallel; saves still require explicit authority and
existing-note changes still require review. Provider failures retain their actual
error message in the request's status.

In Talk to Space, **“Tick the venue one off”** moves *Book the venue* to Done
when it is the only match. If *Pay the venue deposit* also fits, Orion names
the options. Answer **“the deposit one”** or **“the second one.”** Say **“tick
that one off”** for an open card or a ticket you just named. **“I’ve booked
the venue”** is a progress update, so Orion asks before changing the board.
For a paraphrase, your connected Intelligence provider can suggest a title
for you to confirm. Both voice providers also accept ticket codes and lists
of tickets. Orion confirms each move after saving it.

Explicit voice edits such as “rewrite this paragraph”, “make this tighter” or
“add a paragraph” go directly to the captured note, using the same highlighted
diff and Accept/Discard review as Chat. They do not create a research orb. The
selected passage is priority context, and changed or unavailable targets cannot
be silently replaced. A small preparing indicator and cancellation control cover
the request; editing never applies or saves itself.

Voice answers briefly and then listens. Each finished worker returns a short,
cited finding through the central voice; opening its orb is optional deeper
discussion. Its detailed answer appears in the conversation. Interim commentary
remains limited so progress does not turn silence into a monologue. Final answers
have their own delivery path and wait for both playback and arriving assistant
speech to settle. The reading model names its assignment during the same research
call. A circular indicator distinguishes thinking/research from speaking.
Switching orbs immediately pauses the departing audio and retains its conversation.
**Clear voice chat…** in Voice options asks before ending the call and removing
voice conversations, workers and unsaved research. Saved notes and typed Chat stay
intact; another call starts only through an explicit action. These safeguards do
not substitute for live listening QA.

Voice can organize a useful research team from a question without requiring
worker commands or a separate topic for each worker. An explicit request such as
“spawn 4 workers to read across all the notes” divides the notes into reading
assignments directly when the groups fit the reader's reference budget. All four
jobs appear and execute concurrently. Up to ten voice workers can execute at
once; additional admitted work queues in the background. Broader
or uneven requests use contextual scope planning. Each worker reports what it
actually read and any missing coverage. An incomplete plan is retried internally
rather than asking you to invent the workers' roles.

Chat's audio-wave button occupies the send position while the composer is empty;
typing replaces it with the send arrow. **Talk to Space** starts an optional online voice conversation using
an OpenAI key. Voice starts with a bounded excerpt of the open note and can
retrieve further notes and sources in the same Space, delegate independent
research questions, and keep listening while research runs. During a call the
empty composer shows a square **Stop voice** control. Typing replaces it with
Send, and a running text response shows a square **Stop response** control.
Microphone mute and Voice options share the slim, auto-growing input pill;
**End voice call** remains in Voice options while typing. Stop voice immediately
releases the microphone and ends playback; **Cancel research** remains separate. References and
partial coverage remain available on screen. Explicit save requests create normal
notes, with confirmation after disk persistence; editing opens the existing note
review with Accept changes, Discard and Undo. Voice and research incur API usage.

The sidebar uses one combined chat-and-waveform mark to open Chat. Start voice
from Chat’s composer. Collapsed navigation keeps a 44 px selection background
around Home, Notes, Sources and Chat. A glass pill follows
you through notes and views in the same Space and window, with microphone mute,
end call, Chat and a small Voice options menu. Findings and saved-note links
appear in the conversation, with controls to read aloud, discuss, keep or retry
a result. In full Chat, the status under the orbs opens a compact list of
active and finished requests. Ticket results and retry controls appear there
on demand, leaving the text field at its usual size. Voice options
contains Stop research and Clear voice chat; opening it keeps the pill compact. Retained results keep one shared Chat launcher after a
call ends; clearing voice work restores the ordinary Chat bubble. Collapsing Chat keeps the call;
changing Space ends it. Dictation into a note remains a separate control.

During a call, compact Chat starts with the voice scene and composer, without an
empty message section. Sending a prompt reveals just enough space for that
prompt; a reply adds a **New reply** cue without growing the panel. Scroll down
to expand the panel upward into the conversation. Once expanded, messages scroll
normally. Scroll back to the first message, then continue upward to return to
voice, or use the **Voice** button. The composer stays anchored at the bottom.
Long prompts and the expanded panel stay within the window; reduced-motion and
keyboard controls are supported.

Ask “List my tickets” for open work or “List all my tickets” to include Done.
Orion counts the matching tickets in this Space and reads up to three titles
at a time. Say “Next three” to continue or “Summarise them” for a breakdown
by status and board. Orion checks the current list again on each follow-up.

The central orb follows the main voice. Each worker orb represents an
assignment. One moving arc means research is running. Two shorter arcs mean
Orion is preparing a reply or waiting to speak. A check marks a result you
can discuss even if you missed the audio. An exclamation mark points to a
problem. The text below the orbs also describes these states. Select a
finished worker to discuss its retained evidence, then return to the centre.
Switching opens a fresh voice connection and may incur connection latency and
additional session usage. New research from that worker returns the conversation
to the centre until it finishes. Dragging a running worker into the small swarm
cancels only that research; dismissing a finished one keeps its findings in the
conversation. Listening and speaking gestures follow measured input and playback.

Workers can report a cited intermediate finding and continue investigating.
Their local checkpoint retains evidence, source versions, completed reads,
public decisions, unresolved questions and next steps across calls. Corrections
reuse still-current work and re-read changed sources. This is retained task
memory, without a claim to hidden model reasoning. The voice is instructed to
engage with your idea immediately, then bring new evidence into the developing
discussion with clear source cues. Live timing remains a separate acceptance
check from the automated tests.

Chat's welcome suggestions are generated from actual passages in the current
Space and attached note. Orion looks for a specific question, connection or next
step worth pursuing in that material. The compact panel shows up to two ideas;
full Chat shows up to four. The small refresh control asks for fresh ideas.
Generation uses your selected AI provider and incurs API usage; reopening
unchanged context reuses the current set. Ideas update as the context changes,
omit completed tasks, and stay out of the way while you type or talk. An empty
Space waits for content, and unavailable suggestions never fall back to canned
prompts. Choosing one puts that exact prompt in the composer for you to adjust
and send. Editing suggestions keep their original note target if you navigate
before sending; all changes still use the usual review and acceptance.

Voice begins silently, with a small **Listening** cue beneath the scene when
connected. Orion waits for you to speak rather than introducing itself or asking
an opening question. Reconnecting or switching orbs also stays quiet, and the
open note never becomes an unsolicited opening topic.
Voice research now uses identifiable work orders. Ordinary conversation leaves
them running; a new assignment can run alongside earlier work. Orion can choose
complementary workers for ordinary research questions without asking you to request
workers, give a count or assign each topic. This applies to both OpenAI and ElevenLabs
voice. Whole-Space reading can divide notes among one to four readers locally;
explicit worker counts are still respected. Scope planning uses low reasoning effort
while research retains your chosen effort. Independent web lookups run in pairs in
the shared Chat and voice reader, with evidence merged in the original request order.
Each voice worker starts by searching the Space for its own subject. When the plan
calls for public evidence, that worker can start with its own public question.
If you stop a worker while two lookups are running, **Retry** can use a source
that already came back and continue with the unanswered question. Correcting the
same assignment keeps that source without automatically submitting an interrupted
lookup again. A successful retry clears the warning for the question it resolved.
This recovery lasts for the current session and stays with the original note,
selection and assignment.
As the investigation grows, Orion carries a shorter record of completed reads,
cited findings and open questions. The worker can reopen an earlier local passage
to check its exact wording.
Name a request
to cancel or correct it, or use its compact Cancel control. Ambiguous references
receive one clarification question. Spoken turns are interpreted in order while
up to ten workers research in parallel. Additional assignments queue internally
and remain cancellable by voice or Stop research; there is no six-worker admission cap.
Unfinished phrases stay attached to their original note and selection across a
thinking pause. A background synthesis pass combines related interim and final
findings into a short contribution while the voice continues its response. It
uses the selected Intelligence model, keeps uncertainty and disagreements, and
can leave unrelated findings waiting until they fit the conversation. It does
not wait for all workers. Each pass is read-only and does not restart research.
Every retained finding is readable in the conversation. **Read aloud** requests
a result directly; **Retry voice summary** appears if its spoken summary failed.
Internal delivery status is not shown as a queue or as proof that you heard it.
Prepared contributions wait for settled playback and a completed sentence, with
an eight-second continuous-silence fallback if the final transcript punctuation
never arrives. Active speech always keeps the floor. The actual consolidated
summary then goes through the provider's spoken-update channel alongside its
source context, rather than another instruction to wait. The main voice can
answer from existing knowledge while research and consolidation continue.
This approximates a finished thought because the voice provider does not expose
a turn-completion event; natural delivery still needs a live listening check.
Input-noise waits retain a 12-second cap, which never overrides speech. Topic changes,
corrections and newer findings invalidate stale prepared contributions. A failed
summary leaves the research available with **Retry voice summary**. Pending corrections resolve before their old
findings can be offered. Explicit spoken assignments start independent work orders even when a provider
delegation is late or absent. Closely spaced new requests keep separate IDs; late
delegation events cannot restart them. The voice still chooses when to speak; a transport send
does not prove audible delivery. References remain available on screen. Manual reconnect restores bounded
conversation, assignments and save receipts without repeating work or saves.
During a call, note passages update on navigation rather than every typing pause,
and work orders send only changed fields. Actual provider context-window usage
reduces optional updates near capacity and prompts one compact continuity
checkpoint. A disconnected call offers **Reconnect voice** without clearing a
typed Chat draft or restarting existing research.
These behaviors have automated coverage; a live microphone/provider test is
still required to establish the quality of conversational timing and heard save
confirmations.

Agent reads now hide completed to-dos and their cached summaries by default,
including follow-up note/source reads. Original text stays stored and exact edits
retain original versions and line numbers. MCP callers can request a scoped
`task_view: "history"` when completed work matters. Task listing still defaults to
open items. See [voice and working-context boundaries](docs/space-voice-and-working-context.md)
for privacy, recovery and verification details.

The editor's AI writing, illustration and page-naming requests also omit completed
work from their surrounding and related context. If a selection or writing cursor
is inside a checked task, Orion asks you to select unfinished text or explicitly
include completed tasks in that request's instructions. It never rewrites a
filtered selection and silently drops its hidden tasks. Manual page naming and
local links remain available; generated writing still requires acceptance, with
one Undo restoring the original.

### Discuss a passage in place

Highlight text in a note, open Chat and ask about it. The passage stays visibly
highlighted while you type in Chat, and the **Selected text** cue identifies the
reference attached to your next question. On a reply, choose
**Comment on passage** to keep that response beside its original passage. A small
comment icon sits below the passage; hover for a left-aligned preview or click
to open a compact floating comment on a softly frosted glass surface,
with a pill composer that grows as you type. Reduced transparency or increased
contrast uses a solid surface. The initial comment is plain prose;
only Orion's follow-up replies use the usual response styling. Your questions stay
in the conversation context without appearing as message bubbles. Escape or a
click outside closes it; reopening preserves an unsent reply. Enter sends and
Shift+Enter adds a line. Creating a comment and reopening it use the same
passage marker and panel placement, including cursor-placed comments.

**Continue in Chat** carries the same thread and unsent reply into main Chat. New
replies remain attached to that passage, so its comment icon recovers the discussion
later. The note link returns to the passage, and **Space chat** restores your
ordinary conversation and its draft without deleting the comment thread.

You can also highlight a passage and choose **Comment** to write your own
annotation in the same floating modal. This works in reading and editing views
without an API key. In the editor, **/comment** opens the same draft for the current
paragraph, or the paragraph directly above when you press Enter once. Leave a blank
line (two Enters), or start in an empty note, for a standalone comment about the note.
You can later attach it to highlighted text; until then it stays independent of the prose.
Only the command text is removed; the surrounding prose stays intact.
**Save comment** (or Cmd/Ctrl+Enter) saves it locally, labelled
**You**; Enter adds a line. Closing and reopening retains your unsaved draft for
that passage. Orion stays silent until you send a follow-up
question, or explicitly choose an AI action such as Suggest Rewrite. Your original
comment stays visible when the discussion continues beside the note or in Chat.

**Add to Note** and **Suggest Rewrite** open the ordinary in-note Accept/Discard
review, with Undo after acceptance. Add to Note inserts the comment text, keeping
its saved citation excerpts in the discussion. Suggest Rewrite stays inside the
attached passage, and Orion retries a response that strays beyond it before
showing a review. **Generate article** queues an AI-written article
from the comment and its original passage, using the existing generation queue.
You can keep reading or discussing while it writes; Orion chooses the article's
title. The action then becomes **Open article**, and a failed job offers Restart
and Delete in the sidebar. Restart retains the same article and reference.
Comments are stored separately from your
prose and stay out of Markdown exports. If a passage changes or becomes ambiguous,
its discussion remains available for reattachment to a fresh highlight.

MCP agents can propose the same comments and optional additions/rewrites using
`orion_propose_passage_comment`, and read them with `orion_get_passage_threads`.
Agent comments remain pending until accepted; their document changes need a
separate approval. Use exact Space/note IDs and the latest note version.

Passage comments can be edited locally through **Edit comment**, or removed with
**Delete comment** or Backspace/Delete on their focused marker. Slash comments
retain their cursor position, including between passages. MCP agents can propose
passage comments and read their discussions; document changes still require review.

Expanded voice Chat offers Jelly and Mirage clear glass orbs, with simpler
Cellular research workers for both. Choose Voice orb in Appearance settings.
Move the mouse sideways to turn the orb or vertically to tip it. A diagonal
sweep combines both, and the orb coasts around that same axis as it slows.
The inner cloud rolls against the shell as the orb turns on its own. It also
counter-rotates more slowly when you move the mouse.
The main orb is about 2.2 times its previous diameter, with worker spacing and
interaction targets calculated from the larger body and fitted to narrow windows.
It follows your existing shader colours and light/dark appearance. Compact
voice indicators retain their lightweight rendering and accessible controls.

### Ticket work and portable collections

Tickets now have stable Space-local codes, an expanded title/description/checklist
view, and synchronized note/board/dashboard controls. Known codes in notes and
Chat open the same ticket, with links back to its source and containing board.
Choose Ticket codes in the Tickets/Kanban toolbar or ticket Details to change
the prefix for future tickets in this Space; existing codes stay put.
The reading note's Infer tickets action reviews source-grounded work, suggests
existing boards and flags likely duplicates. Review the description and unchecked
steps drawn from the action's passage. Accepting saves them inside the ticket,
where they stay editable from its source note or board. Dictation can also create a ticket's
spoken checklist steps in the same insertion.

Share or export → Orion collection selects individual notes for `.orion` files.
Each file preserves the original Space name, contains the same chosen collection,
and opens its named note. Opening from Finder takes you straight to that note,
including when Orion is launching. Opening from the export sheet closes the
sheet as soon as the note is ready. You can start reading while the collection
saves. Subsequent opens preserve edits in the imported Space.
A new imported Space keeps your local model, saved connection status,
dictation and appearance preferences, so importing a collection does not switch
AI cleanup off. Unselected notes, raw source text, private metadata, settings, Chat and
credentials are excluded. Included links, boards, tickets and referenced images
travel together. See [the file format and privacy contract](docs/portable-orion.md).

MCP can retrieve tickets by code/ID, read checklists, record implementation
summaries and update exact child lines. Finishing an open ticket requires a
summary, a finished checklist and reported passing verification. Orion records
that evidence; it does not independently execute the assistant's checks. The
`orion_export_collection` workflow exports an explicit note selection through
Orion's native folder picker without an AI call.

### Boards and Space navigation

Keep the default kanban columns, add extra stages, and rename boards or columns
without moving their tickets. Drag cards between columns or use Left/Right on a
focused card. Custom columns remain portable in note Markdown and are available
through Orion's MCP tools. In the Spaces dropdown, typing immediately finds
matching names. It also searches saved notes locally and shows the title and
excerpt of the strongest matching note under each Space. Choose **Search by
meaning** when you remember the idea in different words. Only the query goes
to your AI provider. Choose a Space to return to its previous view and scroll
position in that window.

Notes with known AI writing contributions show **Orion AI**, **External app
via MCP**, or both in the note footer and Note details. Older notes without a
record of their writing origin stay unlabelled.
