import {
  ArrowUpRight,
  FileText,
  Link2,
  Network,
  PanelRightClose,
  Quote,
} from "../lib/icons";
import { getBacklinks } from "../lib/wiki";
import type { AppSnapshot, Note, Relationship } from "../types";
import { displayNoteTitle, editableNoteSubtitle } from "../lib/noteMetadata";
import { writingCredit } from "../lib/writingOrigins";
import { useEffect, useMemo, useRef } from "react";

interface ContextPanelProps {
  note: Note | null;
  snapshot: AppSnapshot;
  onOpenNote: (noteId: string) => void;
  onOpenSource: (sourceId: string) => void;
  onClose: () => void;
}

function argumentConnectionText(relationship: Relationship, noteId: string): string | undefined {
  const outward = relationship.fromNoteId === noteId;
  let label: string;
  switch (relationship.kind) {
    case "supports": label = outward ? "This note supports it" : "Supports this note"; break;
    case "qualifies": label = outward ? "This note qualifies it" : "Qualifies this note"; break;
    case "conflicts": label = "Conflicts with this note"; break;
    default: return undefined;
  }
  return `${label}${relationship.context?.trim() ? ` — ${relationship.context.trim()}` : ""}`;
}

export function ContextPanel({
  note,
  snapshot,
  onOpenNote,
  onOpenSource,
  onClose,
}: ContextPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const noteId = note?.id;
  const { notes, concepts, relationships } = snapshot;
  const backlinks = useMemo(() => noteId ? getBacklinks(noteId, { notes, concepts, relationships }) : [], [noteId, notes, concepts, relationships]);
  const notesById = useMemo(() => new Map(notes.map((item) => [item.id, item])), [notes]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    panelRef.current?.focus({ preventScroll: true });
    return () => {
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      } else {
        document
          .querySelector<HTMLElement>("[data-right-panel-toggle]")
          ?.focus();
      }
    };
  }, []);

  if (!note) {
    return (
      <aside
        id="note-details-panel"
        ref={panelRef}
        className="context-panel context-empty"
        role="region"
        aria-label="Note connections and sources"
        tabIndex={-1}
      >
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close connections and sources"
        >
          <PanelRightClose size={16} />
        </button>
        <Network size={28} />
        <strong>Details follow your reading</strong>
        <p>Open a note to see its sources and connections.</p>
      </aside>
    );
  }

  const credit = writingCredit(note);
  const argumentConnections = new Map<string, Set<string>>();
  for (const relationship of snapshot.relationships) {
    const otherId = relationship.fromNoteId === note.id ? relationship.toNoteId
      : relationship.toNoteId === note.id ? relationship.fromNoteId : undefined;
    if (!otherId) continue;
    const text = argumentConnectionText(relationship, note.id);
    if (!text) continue;
    const descriptions = argumentConnections.get(otherId) ?? new Set<string>();
    descriptions.add(text);
    argumentConnections.set(otherId, descriptions);
  }
  const sources = snapshot.sources.filter((source) =>
    note.sourceIds.includes(source.id),
  );
  const relatedIds = snapshot.relationships
    .filter(
      (relationship) =>
        relationship.fromNoteId === note.id ||
        relationship.toNoteId === note.id,
    )
    .map((relationship) =>
      relationship.fromNoteId === note.id
        ? relationship.toNoteId
        : relationship.fromNoteId,
    );
  const related = snapshot.notes
    .filter((candidate) => relatedIds.includes(candidate.id))
    .filter((candidate) => !backlinks.some((backlink) => backlink.noteId === candidate.id))
    .slice(0, 12);

  return (
    <aside
      id="note-details-panel"
      ref={panelRef}
      className="context-panel"
      role="region"
      aria-label={`Connections and sources for ${displayNoteTitle(note)}`}
      tabIndex={-1}
    >
      <header className="context-header">
        <span>Connections</span>
        <button
          type="button"
          className="icon-button subtle"
          onClick={onClose}
          aria-label="Close connections and sources"
        >
          <PanelRightClose size={16} />
        </button>
      </header>

      {credit && <section className="context-section" aria-label="Writing contributions">
        <h3><FileText size={14}/>Writing contributions</h3>
        <p>{credit}</p>
      </section>}
      <section className="context-section">
        <h3>
          <Link2 size={14} />
          Referenced by
          <span>{backlinks.length}</span>
        </h3>
        <div className="backlink-list">
          {backlinks.length ? (
            backlinks.map((backlink) => {
              const referencedNote = notesById.get(backlink.noteId);
              if (!referencedNote) return null;
              return (
                <button
                  type="button"
                  key={backlink.noteId}
                  onClick={() => onOpenNote(backlink.noteId)}
                >
                  <span>
                    <strong>{displayNoteTitle(referencedNote)}</strong>
                    <ArrowUpRight size={12} />
                  </span>
                  <small>
                    <Quote size={10} />
                    {backlink.excerpt}
                  </small>
                  {[...(argumentConnections.get(backlink.noteId) ?? [])].map((connection) => (
                    <small className="context-argument-reason" key={connection}>{connection}</small>
                  ))}
                </button>
              );
            })
          ) : (
            <p className="context-placeholder">
              No other note points here yet.
            </p>
          )}
        </div>
      </section>

      {related.length > 0 && (
        <section className="context-section">
          <h3>
            <Network size={14} />
            Nearby
          </h3>
          <div className="nearby-list">
            {related.map((item) => (
              <button
                type="button"
                key={item.id}
                onClick={() => onOpenNote(item.id)}
              >
                <i style={{ background: item.color ?? "#8798ff" }} />
                <span>
                  <strong>{displayNoteTitle(item)}</strong>
                  <small>{editableNoteSubtitle(item)}</small>
                  {[...(argumentConnections.get(item.id) ?? [])].map((connection) => (
                    <small className="context-argument-reason" key={connection}>{connection}</small>
                  ))}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {sources.length > 0 && (
        <section className="context-section">
          <h3>
            <FileText size={14} />
            Sources
          </h3>
          <div className="source-chip-list">
            {sources.map((source) => (
              <button
                type="button"
                key={source.id}
                onClick={() => onOpenSource(source.id)}
              >
                <FileText size={12} />
                {source.title}
              </button>
            ))}
          </div>
        </section>
      )}
    </aside>
  );
}
