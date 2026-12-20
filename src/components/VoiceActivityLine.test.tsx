// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { VoiceActivityLine } from "./VoiceActivityLine";
import type { FindingStage } from "../lib/voiceWorkerStage";
import type { VoiceWorkOrder } from "../lib/voiceResearch";

afterEach(cleanup);
const job: VoiceWorkOrder = { id: "personas", subject: "Personas", state: "completed", result: { reply: "Retained finding" },
  revision: 1, prompt: "Check the profiles", progress: "" };
const actions = () => ({ onRetry: vi.fn(), onFocus: vi.fn(), onRetrySummary: vi.fn(), onTicket: vi.fn() });

it("separates mic status from preparation, delivery, failure and retry without revealing worker text", () => {
  const handlers = actions();
  const line = (stage: FindingStage) => <VoiceActivityLine {...handlers} status="Listening" jobs={[job]} stages={new Map([[job.id, stage]])}/>;
  const { rerender } = render(line("preparing"));
  expect(screen.getByRole("button", { name: /Listening, Preparing reply/ })).toHaveAttribute("aria-expanded", "false");
  for (const stage of ["waiting", "awaiting"] as const) {
    rerender(line(stage));
    expect(screen.getByRole("button", { name: /Listening, Waiting to speak/ })).toBeVisible();
  }
  rerender(line("failed"));
  fireEvent.click(screen.getByRole("button", { name: /Needs attention/ }));
  expect(screen.queryByText("Retained finding")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Retry voice summary" }));
  expect(handlers.onRetrySummary).toHaveBeenCalledWith("personas");
  expect(handlers.onRetry).not.toHaveBeenCalled();
  rerender(line("shared"));
  fireEvent.click(screen.getByRole("button", { name: "Discuss" }));
  expect(handlers.onFocus).toHaveBeenCalledWith("personas");
  expect(screen.queryByRole("region")).toBeNull();
});

it("reveals ticket titles on demand, pages them locally, and returns focus after Escape", () => {
  const handlers = actions();
  const rows = Array.from({ length: 75 }, (_, i) => ({ id: "t" + i, title: "Item " + i, status: i < 39 ? "To do" : "Done" }));
  render(<VoiceActivityLine {...handlers} status="Listening" jobs={[]} stages={new Map()}
    tickets={{ rows, open: 39, filter: "all tickets", spaceId: "film", next: 3 }}/>);
  const button = screen.getByRole("button", { name: /75 tickets · 39 open/ });
  expect(screen.queryByText("Item 0")).toBeNull();
  fireEvent.click(button);
  const panel = within(screen.getByRole("region", { name: "Voice activity" }));
  expect(panel.queryByText("Item 20")).toBeNull();
  fireEvent.click(panel.getByRole("button", { name: /Show 20 more/ }));
  expect(panel.getByRole("button", { name: /Item 20/ })).toHaveFocus();
  fireEvent.keyDown(document.body, { key: "Escape" });
  expect(button).toHaveFocus();
  expect(button).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(button);
  fireEvent.click(screen.getByText("Item 0"));
  expect(handlers.onTicket).toHaveBeenCalledWith("t0");
  expect(button).toHaveAttribute("aria-expanded", "false");
});
