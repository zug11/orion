import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, X } from "../lib/icons";
import type { VoiceTicketList } from "../lib/voiceTicketRead";
import type { VoiceWorkOrder } from "../lib/voiceResearch";
import type { VoiceFindingScheduler } from "../lib/voiceFindingScheduler";

export type FindingStage = ReturnType<VoiceFindingScheduler["displayStatus"]>;

/** Research completion and delivery to the speaker have different clocks.
 * A successful handoff is never proof that someone heard the result. */
export function workerStage(job: VoiceWorkOrder, delivery?: FindingStage) {
  if (job.state === "failed") return "Needs attention";
  if (job.state === "cancelled") return "Stopped";
  if (job.state === "running") {
    if (job.phase === "routing") return "Planning";
    if (job.phase === "clarifying") return "Waiting for details";
    if (job.phase === "queued") return "Queued";
    return "Researching";
  }
  if (delivery === "preparing") return "Preparing reply";
  if (delivery === "waiting" || delivery === "awaiting") return "Waiting to speak";
  if (delivery === "failed") return "Voice summary unavailable";
  return "Ready";
}

interface Props {
  status: string;
  jobs: readonly VoiceWorkOrder[];
  stages: ReadonlyMap<string, FindingStage>;
  tickets?: VoiceTicketList;
  onTicket?: (id: string) => void;
  onRetry: (job: VoiceWorkOrder) => void;
  onRetrySummary: (id: string) => void;
  onFocus: (id: string) => void;
  notice?: ReactNode;
  noticeLabel?: string;
  problem?: string;
}

function TicketResults({ tickets, onTicket }: { tickets: VoiceTicketList; onTicket?: Props["onTicket"] }) {
  const [limit, setLimit] = useState(20);
  const rows = tickets.rows.slice(0, limit);
  const remaining = tickets.rows.length - rows.length;
  const body = useRef<HTMLDivElement>(null);
  const nextFocus = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (nextFocus.current !== undefined) {
      body.current?.querySelectorAll("button")[nextFocus.current]?.focus();
      nextFocus.current = undefined;
    }
  }, [limit]);
  return <div className="voice-activity__tickets" ref={body} role="group" aria-label="Ticket results">
    {rows.map((ticket, index) => <button type="button" key={ticket.id + ":" + index} disabled={!onTicket}
      onClick={() => onTicket?.(ticket.id)}>
      <span>{ticket.code} {ticket.title}</span><small>{ticket.status}</small>
    </button>)}
    {remaining > 0 && <button type="button" onClick={() => {
      nextFocus.current = rows.length;
      setLimit(limit + 20);
    }}>Show {Math.min(20, remaining)} more<small>{remaining} remaining</small></button>}
  </div>;
}

export function VoiceActivityLine({ status, jobs, stages, tickets, onTicket, onRetry, onRetrySummary, onFocus, notice, noticeLabel, problem }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = () => { setOpen(false); button.current?.focus({ preventScroll: true }); };
  useEffect(() => {
    if (!open) return;
    function outside(event: Event) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    // A pointer click on a button or scrollbar in macOS WebKit can leave
    // focus on the body. Keep Escape scoped to this open disclosure.
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      event.preventDefault(); event.stopPropagation();
      setOpen(false); button.current?.focus({ preventScroll: true });
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape, true);
    };
  }, [open]);
  const counts = new Map<string, number>();
  for (const job of jobs) {
    const stage = workerStage(job, stages.get(job.id));
    counts.set(stage, (counts.get(stage) ?? 0) + 1);
  }
  const urgent = !!problem || counts.has("Needs attention") || counts.has("Voice summary unavailable");
  const progress = ["Preparing reply", "Waiting to speak", "Researching", "Planning", "Waiting for details", "Queued", "Ready"]
    .filter(label => counts.has(label)).slice(0, 2)
    .map(label => counts.get(label)! > 1 ? counts.get(label) + " " + label.toLowerCase() : label);
  const inventory = tickets && (tickets.rows.length ? tickets.rows.length + (tickets.rows.length === 1 ? " ticket" : " tickets")
    + (tickets.open ? " · " + tickets.open + " open" : " · All done") : "No matching tickets");
  const label = noticeLabel && noticeLabel.length <= 68 ? noticeLabel : notice ? "Voice update" : "";
  const details = [label, inventory, ...progress].filter(Boolean).join(" · ");
  const available = urgent || !!details;
  useEffect(() => { if (!available) setOpen(false); }, [available]);
  if (!available) return <span className="space-voice-call__readiness" role="status">{status}</span>;
  return <div className="voice-activity" ref={root}>
    <button type="button" className="voice-activity__toggle" ref={button} aria-expanded={open} aria-controls={open ? panelId : undefined}
      aria-label={[status, urgent && "Needs attention", details].filter(Boolean).join(", ")}
      onClick={() => { button.current?.focus({ preventScroll: true }); setOpen(!open); }}>
      <span role="status" aria-atomic="true">{status}</span>
      <span className="voice-activity__summary" aria-live="polite" aria-atomic="true">
        {urgent && <strong>Needs attention</strong>}{urgent && details && " · "}{details}
      </span>
      <ChevronDown aria-hidden="true" size={12}/>
    </button>
    {open && <section id={panelId} aria-label="Voice activity" className="voice-activity__panel">
      <header>{tickets && !jobs.length && !problem ? inventory : "Voice activity"}<button type="button" aria-label="Close voice activity" onClick={close}><X size={15}/></button></header>
      {problem && <p role="alert">{problem}</p>}
      {notice}
      {jobs.map(job => {
        const state = stages.get(job.id);
        return <div className="voice-activity__job" key={job.id}>
          <div><strong>{job.subject}</strong><span>{workerStage(job, state)}</span></div>
          {job.state === "failed" && <div role="alert" aria-label={"Research failed: " + job.subject}>
            <span>{job.progress || "Research could not finish."}</span>
            {!job.receipt && <button type="button" aria-label={"Retry research: " + job.subject} onClick={() => { onRetry(job); close(); }}>Retry research</button>}
          </div>}
          {state === "failed" && <button type="button" onClick={() => onRetrySummary(job.id)}>Retry voice summary</button>}
          {job.state === "completed" && job.result && <button type="button" onClick={() => { onFocus(job.id); close(); }}>Discuss</button>}
        </div>;
      })}
      {tickets && <TicketResults tickets={tickets} onTicket={onTicket && (id => { close(); onTicket(id); })}/>}
    </section>}
  </div>;
}
