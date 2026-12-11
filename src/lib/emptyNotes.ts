import type { AppSnapshot, Note, OrionVault } from "../types";
import { resolveWikiLinks } from "./wiki";

export interface EmptyNoteDeparture {
  spaceId: string;
  noteId: string;
  updatedAt: string;
  lastOpenedAt: string | undefined;
}

export function isEmptyUntitledNote(note: Note): boolean {
  const title = note.title.trim();
  return (!title || title === "Untitled note") && !note.summary.trim() && !note.body.trim() &&
    note.kind === "article" && note.status === "ready" && !note.pinned && !note.contact &&
    (!note.headingLayout || note.headingLayout === "both") &&
    !note.aliases.length && !note.tags.length && !note.conceptIds.length && !note.sourceIds.length &&
    !note.discussionThreads?.length && !note.writingOrigins?.length && !note.dismissedCalendarMentions?.length;
}

function hasReference(space: AppSnapshot, id: string): boolean {
  return space.notes.some((note) => note.id !== id && (note.body.includes(id) ||
    (note.body.includes("[[") && resolveWikiLinks(note.body, space.notes, space.concepts).some((link) => link.noteIds.includes(id))))) ||
    space.concepts.some((concept) => concept.canonicalNoteId === id || concept.noteIds.includes(id)) ||
    space.sources.some((source) => source.noteIds.includes(id)) ||
    space.relationships.some((link) => link.fromNoteId === id || link.toNoteId === id) ||
    space.importDrafts.some((draft) => draft.generatedNoteIds.includes(id)) ||
    Boolean(space.spaceOverview?.relatedNoteIds.includes(id)) ||
    Boolean(space.studio?.cards.some((card) => card.noteIds.includes(id) || card.body.includes(id))) ||
    Boolean(space.studio?.messages.some((message) => message.passage?.noteId === id ||
      message.createdNoteIds?.includes(id) || message.content.includes(id) ||
      message.evidence?.some((item) => item.kind === "note" && item.entityId === id)));
}

/** Run on the latest three-way merge, before the revision-guarded write. */
export function removeDepartedEmptyNotes(vault: OrionVault, departures: readonly EmptyNoteDeparture[]): OrionVault {
  if (!departures.length) return vault;
  let changed = false;
  const spaces = vault.spaces.map((space) => {
    const discarded = new Set<string>();
    for (const departure of departures) {
      if (departure.spaceId !== space.workspace.id) continue;
      const matches = space.notes.filter((note) => note.id === departure.noteId);
      const note = matches[0];
      if (matches.length === 1 && note.updatedAt === departure.updatedAt && note.lastOpenedAt === departure.lastOpenedAt &&
          isEmptyUntitledNote(note) && !hasReference(space, note.id)) discarded.add(note.id);
    }
    if (!discarded.size) return space;
    changed = true;
    return {
      ...space,
      notes: space.notes.filter((note) => !discarded.has(note.id)),
      activeNoteId: space.activeNoteId && discarded.has(space.activeNoteId) ? null : space.activeNoteId,
    };
  });
  return changed ? { ...vault, spaces } : vault;
}
