import type { AppSnapshot } from "../types";
import { ticketCode } from "./ticketCodes";
import { matchesSpokenCount } from "./voiceTicketCompletion";
import { boardColumns, type NoteBoard, type Ticket } from "./tickets";

/** Transient display data for the current voice turn, scoped to this Space.
 * Never send the whole list to the conversation or persist a second work index. */
export interface VoiceTicketList {
  spaceId: string;
  filter: string;
  next: number;
  open: number;
  rows: { id: string; title: string; code?: string; status: string }[];
}
export type TicketRead = { kind: "tickets"; filter: string; summary?: boolean; previous?: VoiceTicketList };

const summary = /^(?:summari[sz]e|recap|give (?:me|us) (?:an? |a quick )?(?:summary|overview|breakdown) of|how many)\s+(.+)$/i;
const boardRead = /^(?:see|access|look at|check|pull up|read(?: out)?|show(?: me)?|list|tell me about|do you (?:see|have access to)|are you able to (?:see|access)|what(?:'s| is| are)(?: (?:left|open))? (?:in|on))\s+(.+)$/i;

/** Recognise inventory questions only. Requests for a prioritisation, an edit
 * or a comparison against prose still belong to their respective handlers. */
export function ticketInventoryRequest(command: string, previous?: VoiceTicketList): TicketRead | undefined {
  if (previous && /^(?:(?:read|list|show me) (?:the )?)?next(?: (?:three|3))?(?: tickets?)?$/i.test(command)) {
    return { kind: "tickets", filter: previous.filter, previous };
  }
  const topic = summary.exec(command)?.[1]?.replace(/^(?:those|these)\s+/i, "the ");
  if (previous && topic) {
    const quantity = /^(?:the )?(.+?) tickets?$/i.exec(topic)?.[1];
    if (/^(?:them|those|these|that list|the tickets|all of (?:them|those|these))$/i.test(topic) ||
        quantity && matchesSpokenCount(quantity, previous.rows.length)) {
      return { kind: "tickets", filter: previous.filter, summary: true, previous };
    }
  }
  if (topic) {
    const match = /^(?:(?:all(?: of)?|the|my|our|open|completed|done|overdue|in progress|to do|\d+)\s+)*tickets?(?: (?:on|in|from) .+? board)?(?: (?:do (?:we|i) have|are (?:there|open|done|completed|in progress)))?$/i.exec(topic);
    if (match) {
      // A reference to the last total is a scope hint, never a trusted count.
      const count = /^(?:the |my |our )?\d+ tickets?$/i.test(topic);
      const filter = topic.replace(/\b\d+\s+(?=tickets?\b)/i, count ? "all " : "");
      return { kind: "tickets", filter, summary: true };
    }
  }
  const noun = (topic ?? boardRead.exec(command)?.[1])?.replace(/^(?:(?:the|my|our|this|current|live|actual|space's)\s+)+/i, "");
  if (!noun) return;
  if (/^(?:all |open |completed |done )?tickets$/i.test(noun) && /^(?:see|access|check|pull up|do you see|are you able to see)\b/i.test(command)) {
    return { kind: "tickets", filter: noun, summary: true };
  }
  if (/^(?:backlog|kanban(?: board)?|board)(?: (?:or|and) (?:the )?(?:live )?(?:kanban(?: board)?|backlog))?$/i.test(noun)) {
    return { kind: "tickets", filter: "open tickets", summary: true };
  }
  const named = /^(.{1,140}?) (?:kanban )?board$/i.exec(noun);
  if (named && !/\b(?:tickets?|move|create|add|delete|research|compare)\b/i.test(named[1])) {
    return { kind: "tickets", filter: "open tickets on " + named[1] + " board", summary: true };
  }
}

const PAGE = 3;
function spokenLabel(text: string) {
  const words = text.trim().split(/\s+/);
  const shortened = words.slice(0, 9).join(" ");
  return shortened.length > 80 ? [...shortened].slice(0, 77).join("") + "…" : shortened + (words.length > 9 ? "…" : "");
}
export function ticketReadout(space: AppSnapshot, request: TicketRead, tickets: Ticket[], boards: NoteBoard[], dueLabel?: (date: string) => string) {
  const byBoard = new Map(boards.map(board => [board.id, board]));
  const rows = tickets.map(t => ({
    id: t.id, title: t.title, code: ticketCode(space.ticketCodes, t.id),
    status: boardColumns(byBoard.get(t.boardId ?? "") ?? {}).find(([id]) => id === t.status)?.[1] ?? t.status,
  }));
  const previous = request.previous;
  const changed = previous && (previous.rows.length !== rows.length || rows.some((row, i) => row.id !== previous.rows[i].id));
  const start = changed ? 0 : previous?.next ?? 0;
  const next = request.summary ? start : Math.min(rows.length, start + PAGE);
  const done = tickets.filter(t => t.status === "done").length;
  const list: VoiceTicketList = { spaceId: space.workspace.id, filter: request.filter, rows, next, open: rows.length - done };
  if (!rows.length) return { message: "There are no matching tickets in this Space.", list };
  if (!request.summary && start >= rows.length) return { message: "That’s the end of this ticket list.", list };
  const active = tickets.filter(t => t.status === "progress").length;
  const total = rows.length + (rows.length === 1 ? " ticket" : " tickets");
  const counts = done && done < tickets.length ? total + " in total. " + (rows.length - done) + " open and " + done + " done."
    : total + (done ? " done." : " open.");
  if (request.summary) {
    const groups = new Map<string, number>();
    for (const ticket of tickets) {
      if (ticket.status === "done" && done !== tickets.length) continue;
      const board = byBoard.get(ticket.boardId ?? "");
      const id = board?.id ?? "";
      groups.set(id, (groups.get(id) ?? 0) + 1);
    }
    const top = [...groups].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, count]) => {
      const board = byBoard.get(id);
      return count + (board ? " on " + spokenLabel(board.title) : " without a board");
    });
    const intro = done && done < tickets.length ? "Of the open tickets, " : "";
    const urgent = tickets.filter(t => t.status !== "done" && t.urgency === "urgent").length;
    const progress = (active ? " " + active + " in progress." : "") + (urgent ? " " + urgent + " marked urgent." : "");
    const breakdown = groups.size === 1 && groups.has("") ? "" :
      " " + intro + top.join(", ") + (groups.size > 3 ? ", plus " + (groups.size - 3) + " more groups." : ".");
    return { message: counts + breakdown + progress, list };
  }
  const page = rows.slice(start, next).map((row, i) => {
    const due = tickets[start + i].dueDate;
    return spokenLabel(row.title) + ", " + (due && dueLabel ? "due " + dueLabel(due) : spokenLabel(row.status));
  });
  const intro = changed ? "The list changed. Starting again. " : "";
  return { message: intro + (start ? "" : counts + " ") + page.join(". ") + "." + (next < rows.length ? " Say “next three” to continue." : ""), list };
}
