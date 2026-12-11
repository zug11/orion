// @vitest-environment jsdom

import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createEmptySnapshot } from "../data/defaults";
import { resolveThemePalette } from "../lib/theme";
import { HomeView } from "./HomeView";

describe("HomeView atmosphere", () => {
  it("includes every note in Continue exploring without a Recent notes heading", () => {
    const snapshot = createEmptySnapshot("Research");
    snapshot.notes = Array.from({ length: 8 }, (_, i) => ({
      id: `n${i}`, title: `Note ${i}`, slug: `n${i}`, body: "Some prose.", summary: "",
      aliases: [], tags: [], kind: "article" as const, status: "ready" as const,
      conceptIds: [], sourceIds: [], createdAt: snapshot.updatedAt,
      updatedAt: `2026-11-${String(i + 1).padStart(2, "0")}T00:00:00Z`,
    }));
    const open = vi.fn();
    render(<HomeView snapshot={snapshot} onOpenNote={open} onOpenConcept={vi.fn()}
      onNewNote={vi.fn()} onImport={vi.fn()} onOpenNotes={vi.fn()}
      onPatchTicket={vi.fn()} onRefreshOverview={vi.fn()} />);
    expect(screen.queryByRole("region", { name: "Concepts" })).toBeNull();
    expect(screen.queryByText("Recent notes")).toBeNull();
    const strip = screen.getByLabelText("All notes, scroll horizontally");
    expect(strip).toHaveAttribute("tabindex", "0");
    const cards = strip.querySelectorAll("button");
    expect(cards).toHaveLength(8);
    expect(cards[0]).toHaveTextContent("Note 7");
    expect(cards[0]).toHaveAccessibleName("Note 7");
    fireEvent.click(cards[7]);
    expect(open).toHaveBeenCalledWith("n0");
  });

  it("browses the active Space's concepts without listing missing destinations", () => {
    const snapshot = createEmptySnapshot("Research");
    const labels = ["Water table", "Salinity", "Reeds", "Mangroves", "Habitat", "Floodplain", "Estuary"];
    snapshot.notes = labels.map((title, index) => ({
      id: `n${index}`, title, slug: `n${index}`, summary: "", body: "Field notes.",
      aliases: [], tags: [], kind: "wiki", status: "ready", conceptIds: [`c${index}`],
      sourceIds: [], createdAt: snapshot.updatedAt, updatedAt: snapshot.updatedAt,
    }));
    snapshot.concepts = snapshot.notes.map((note, index) => ({
      id: `c${index}`, label: note.title, aliases: [], description: "", color: "#8798ff",
      canonicalNoteId: note.id, noteIds: [note.id], autoLink: true,
    }));
    snapshot.concepts.push({
      id: "missing", label: "Missing concept", aliases: [], description: "", color: "#8798ff",
      canonicalNoteId: "outside", noteIds: ["outside"], autoLink: true,
    });
    const onOpenConcept = vi.fn();
    render(<HomeView snapshot={snapshot} onOpenNote={vi.fn()} onOpenConcept={onOpenConcept}
      onNewNote={vi.fn()} onImport={vi.fn()} onOpenNotes={vi.fn()} onRefreshOverview={vi.fn()} />);

    expect(screen.getByRole("button", { name: "Browse 7 concepts" })).toBeVisible();
    const section = within(screen.getByRole("region", { name: "Concepts" }));
    const list = within(section.getByRole("list"));
    expect(list.getAllByRole("listitem").map((item) => item.textContent)).toEqual(labels.slice(1).reverse());
    const showAll = section.getByRole("button", { name: "Show all 7 concepts" });
    expect(showAll).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(showAll);
    expect(showAll).toHaveAttribute("aria-expanded", "true");
    expect(list.getAllByRole("listitem")).toHaveLength(7);
    expect(list.queryByRole("button", { name: "Missing concept" })).toBeNull();
    fireEvent.click(list.getByRole("button", { name: "Water table" }));
    expect(onOpenConcept).toHaveBeenCalledWith("c0");
    fireEvent.click(section.getByRole("button", { name: "Show fewer concepts" }));
    expect(list.queryByRole("button", { name: "Water table" })).toBeNull();
  });

  it("shows a local summary for one short note with or without AI configured", () => {
    const snapshot = createEmptySnapshot("Research");
    snapshot.notes = [{
      id: "brief", title: "Database", slug: "database", body: "Use PostgreSQL.", summary: "",
      aliases: [], tags: [], kind: "article", status: "ready", conceptIds: [], sourceIds: [],
      createdAt: snapshot.updatedAt, updatedAt: snapshot.updatedAt,
    }];
    const props = { onOpenNote: vi.fn(), onOpenConcept: vi.fn(), onNewNote: vi.fn(), onImport: vi.fn(),
      onOpenNotes: vi.fn(), onPatchTicket: vi.fn(), onRefreshOverview: vi.fn() };
    const { rerender } = render(<HomeView {...props} snapshot={snapshot} />);
    expect(document.querySelector(".space-overview-body")).toHaveTextContent("Use PostgreSQL.");
    expect(screen.getByText("Based on your notes · Updated locally")).toBeVisible();
    rerender(<HomeView {...props} snapshot={{ ...snapshot, settings: { ...snapshot.settings, apiKeyConfigured: true } }} overviewBusy />);
    expect(document.querySelector(".space-overview-body")).toHaveTextContent("Use PostgreSQL.");
    expect(screen.getByText("Revising with the latest context…")).toBeVisible();
  });

  it("keeps hero copy readable when a light app has an always-dark atmosphere", () => {
    const snapshot = createEmptySnapshot();
    snapshot.settings = { ...snapshot.settings, theme: "light", homeAtmosphereAppearance: "dark" };
    const light = resolveThemePalette(snapshot.settings, "light");
    const dark = resolveThemePalette(snapshot.settings, "dark");
    render(<HomeView snapshot={snapshot} themePalette={light} onOpenNote={vi.fn()} onOpenConcept={vi.fn()}
      onNewNote={vi.fn()} onImport={vi.fn()} onOpenNotes={vi.fn()} onPatchTicket={vi.fn()} onRefreshOverview={vi.fn()} />);
    const hero = document.querySelector<HTMLElement>(".home-hero")!;
    expect(hero.dataset.atmosphereMode).toBe("dark");
    expect(hero.style.getPropertyValue("--text")).toBe(dark.text);
    expect(hero.style.getPropertyValue("--surface-1")).toBe(dark.surface1);
    expect(document.querySelector<HTMLElement>(".home-view")?.style.getPropertyValue("--text")).toBe("");
  });

  it("keeps the hero actions semantic while rendering the selected atmosphere and glow surfaces", () => {
    const onImport = vi.fn();
    const onNewNote = vi.fn();
    const snapshot = createEmptySnapshot(
      "New research",
      "2026-07-31T00:00:00.000Z",
    );
    snapshot.settings.themeAccentCustom = "#B16BDA";
    snapshot.settings.themeCanvasCustom = "#111B24";
    snapshot.settings.themeSurfaceCustom = "#162B34";
    const themePalette = resolveThemePalette(snapshot.settings, "dark");

    render(
      <HomeView
        snapshot={snapshot}
        themePalette={themePalette}
        onOpenNote={vi.fn()}
        onOpenConcept={vi.fn()}
        onNewNote={onNewNote}
        onImport={onImport}
        onOpenNotes={vi.fn()}
        onPatchTicket={vi.fn()}
        onRefreshOverview={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("heading", {
        name: "Everything you care about, in context.",
      }),
    ).toBeVisible();
    expect(
      screen.queryByText("Your living knowledge atlas"),
    ).not.toBeInTheDocument();
    expect(
      document.querySelector('[data-atmosphere="field"]'),
    ).toBeInTheDocument();
    expect(
      document.querySelector<HTMLElement>('[data-atmosphere="field"]')?.style
        .getPropertyValue("--atmosphere-background"),
    ).toBe(themePalette.canvasDeep);
    expect(
      document.querySelector<HTMLElement>('[data-atmosphere="field"]')?.style
        .getPropertyValue("--atmosphere-background-secondary"),
    ).toBe(themePalette.surface0);
    expect(
      document.querySelector<HTMLElement>('[data-atmosphere="field"]')?.style
        .getPropertyValue("--atmosphere-primary"),
    ).toBe(themePalette.accentStrong);
    expect(
      screen.getByRole("button", { name: /Import documents/i }),
    ).toHaveClass("border-glow");

    fireEvent.click(
      screen.getByRole("button", { name: "Import knowledge" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Start writing" }));

    expect(onImport).toHaveBeenCalledOnce();
    expect(onNewNote).toHaveBeenCalledOnce();
  });

  it("shows ordinary checklist tasks in their own To-dos section", () => {
    const snapshot = createEmptySnapshot(
      "Data",
      "2026-07-31T00:00:00.000Z",
    );
    snapshot.notes = [
      {
        id: "note-plan",
        title: "Migration plan",
        slug: "migration-plan",
        summary: "",
        body: "- [ ] Compare SQL migrations\n- [x] Archive old export",
        aliases: [],
        tags: [],
        kind: "project",
        status: "ready",
        conceptIds: [],
        sourceIds: [],
        createdAt: snapshot.updatedAt,
        updatedAt: snapshot.updatedAt,
      },
    ];
    snapshot.concepts = [
      {
        id: "concept-sql",
        label: "SQL",
        aliases: [],
        description: "",
        noteIds: ["note-sql", "note-plan"],
        canonicalNoteId: "note-sql",
        color: "#8798ff",
        autoLink: true,
      },
    ];
    const onPatchTicket = vi.fn();

    render(
      <HomeView
        snapshot={snapshot}
        onOpenNote={vi.fn()}
        onOpenConcept={vi.fn()}
        onNewNote={vi.fn()}
        onImport={vi.fn()}
        onOpenNotes={vi.fn()}
        onPatchTicket={onPatchTicket}
        onRefreshOverview={vi.fn()}
      />,
    );

    expect(document.querySelector(".recent-note-card strong")).toHaveTextContent(
      "Migration plan",
    );
    expect(screen.queryByText("Note", { exact: true })).not.toBeInTheDocument();
    expect(
      screen.queryByText("Project", { exact: true }),
    ).not.toBeInTheDocument();
    expect(document.querySelector(".ticket-open")).toHaveTextContent(
      "Compare SQL migrations",
    );
    expect(document.querySelector(".ticket-concept")).toHaveTextContent(
      "SQL",
    );
    fireEvent.click(screen.getByRole("checkbox", { name: "Complete Compare SQL migrations" }));
    expect(onPatchTicket).toHaveBeenCalledWith(expect.objectContaining({ noteId: "note-plan", title: "Compare SQL migrations" }), { status: "done" });
    expect(screen.getByRole("region", {name:"To-dos"})).toBeVisible();
    expect(screen.queryByRole("region", {name:"Tickets"})).toBeNull();
    expect(screen.queryByRole("button", { name: "Archive old export" })).toBeNull();
    fireEvent.click(screen.getByRole("button", {name:/Completed/}));
    expect(screen.getByRole("button", { name: "Archive old export" })).toBeVisible();
    expect(screen.queryByText("Concepts with gravity")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Around SQL" })).toBeVisible();
  });

  it("keeps an existing overview visible while it is being refreshed", () => {
    const snapshot = createEmptySnapshot(
      "Research",
      "2026-07-31T00:00:00.000Z",
    );
    snapshot.notes = [
      {
        id: "note-one",
        title: "Living systems",
        slug: "living-systems",
        summary: "",
        body: "Knowledge changes as context arrives.",
        aliases: [],
        tags: [],
        kind: "article",
        status: "ready",
        conceptIds: [],
        sourceIds: [],
        createdAt: snapshot.updatedAt,
        updatedAt: snapshot.updatedAt,
      },
    ];
    snapshot.spaceOverview = {
      title: "Knowledge in motion",
      body: "The existing orientation remains readable while Orion revises it.",
      relatedNoteIds: ["note-one"],
      generatedAt: snapshot.updatedAt,
      stale: true,
    };
    snapshot.settings.apiKeyConfigured = true;

    render(
      <HomeView
        snapshot={snapshot}
        onOpenNote={vi.fn()}
        onOpenConcept={vi.fn()}
        onNewNote={vi.fn()}
        onImport={vi.fn()}
        onOpenNotes={vi.fn()}
        onPatchTicket={vi.fn()}
        onRefreshOverview={vi.fn()}
        overviewBusy
      />,
    );

    expect(screen.getByRole("heading", { name: "Knowledge in motion" })).toBeVisible();
    expect(
      screen.getByText(
        "The existing orientation remains readable while Orion revises it.",
      ),
    ).toBeVisible();
    expect(screen.getByText("Revising with the latest context…")).toBeVisible();
  });

  it("keeps a stale cached overview visible when no API key is configured", () => {
    const snapshot = createEmptySnapshot(
      "Research",
      "2026-07-31T00:00:00.000Z",
    );
    snapshot.notes = [
      {
        id: "note-one",
        title: "Living systems",
        slug: "living-systems",
        summary: "A note about knowledge changing over time.",
        body: "Knowledge changes as context arrives.",
        aliases: [],
        tags: [],
        kind: "article",
        status: "ready",
        conceptIds: [],
        sourceIds: [],
        createdAt: snapshot.updatedAt,
        updatedAt: snapshot.updatedAt,
      },
    ];
    snapshot.spaceOverview = {
      title: "Knowledge in motion",
      body: "The last generated orientation remains useful.",
      relatedNoteIds: ["note-one"],
      generatedAt: snapshot.updatedAt,
      stale: true,
    };

    render(
      <HomeView
        snapshot={snapshot}
        onOpenNote={vi.fn()}
        onOpenConcept={vi.fn()}
        onNewNote={vi.fn()}
        onImport={vi.fn()}
        onOpenNotes={vi.fn()}
        onPatchTicket={vi.fn()}
        onRefreshOverview={vi.fn()}
      />,
    );

    expect(screen.getByRole("heading", { name: "Knowledge in motion" })).toBeVisible();
    expect(screen.getByText("The last generated orientation remains useful.")).toBeVisible();
    expect(screen.getByText("New context awaits an OpenAI key")).toBeVisible();
  });
});
