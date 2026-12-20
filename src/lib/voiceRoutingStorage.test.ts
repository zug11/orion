// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ChatRequest } from "../types";
import { chatWithOrion, deleteAnthropicApiKey, deleteApiKey, saveAnthropicApiKey, saveApiKey } from "./storage";
import protocol from "./voiceRoutingProtocol.json";

const invoke = vi.hoisted(() => vi.fn());
vi.mock("@tauri-apps/api/core", () => ({ invoke }));
const request: ChatRequest = { mode: "voice-routing", prompt: "Save a note about the story", workspaceName: "Story",
  allowNoteActions: true, notes: [], history: [], sources: [], concepts: [] };
const decision = JSON.stringify({ action: "new", question: "", revision: 0, jobId: "", choices: [], assignments: [] });

afterEach(async () => {
  Reflect.deleteProperty(window, "__TAURI_INTERNALS__");
  await deleteApiKey(); await deleteAnthropicApiKey();
  vi.unstubAllGlobals(); invoke.mockReset();
});

describe("Voice routing provider format", () => {
  it("requests a direct, read-only routing object on both browser transports", async () => {
    const fetch = vi.fn(async (url: string, _init?: RequestInit) => new Response(JSON.stringify(String(url).includes("anthropic")
      ? { content: [{ type: "text", text: decision }], stop_reason: "end_turn" }
      : { status: "completed", output_text: decision }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await saveApiKey("sk-fixture-routing"); await saveAnthropicApiKey("sk-ant-fixture-routing");
    for (const model of ["gpt-6-astra", "claude-sonnet-5"]) {
      expect(await chatWithOrion({ ...request, model })).toEqual({ reply: decision });
    }
    const [openai, anthropic] = fetch.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    expect(openai.text.format.strict).toBe(true);
    for (const body of [openai, anthropic]) {
      expect(body.system ?? body.instructions).toBe(protocol.instructions);
      expect(body.tools).toBeUndefined();
      const schema = body.text?.format?.schema ?? body.output_config.format.schema;
      expect(schema.additionalProperties).toBe(false);
      expect(schema.properties.action.enum).toContain("batch");
      expect(Object.keys(schema.properties).sort()).toEqual(["action", "assignments", "choices", "jobId", "question", "revision"]);
    }
  });
  it("keeps malformed native output available for one routing repair without granting any side effects", async () => {
    Object.defineProperty(window, "__TAURI_INTERNALS__", { configurable: true, value: {} });
    invoke.mockResolvedValueOnce({ reply: "bad JSON", noteActions: [{ title: "Injected" }], noteEdits: [{}] });
    expect(await chatWithOrion(request)).toEqual({ reply: "bad JSON" });
    expect(invoke).toHaveBeenCalledWith("chat", expect.objectContaining({ request }));
  });
});
