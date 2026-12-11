import { describe, expect, it } from "vitest";
import { createEmptySnapshot } from "../data/defaults";
import type { OrganizeContentResult } from "../types";
import { applyNameSpellings, isNameSpellings, normalizeNameSpellings } from "./nameSpellings";
import { applySpaceOverviewResult, spaceKnowledgeFingerprint } from "./spaceOverview";

describe("Space name spellings", () => {
  it("corrects complete names and preserves surrounding words", () => {
    const names = normalizeNameSpellings(" Mira = Myra,Meera\nZahra\n");
    expect(names).toBe("Mira = Myra, Meera\nZahra");
    expect(applyNameSpellings("myra's note to zahra mentions Meeraville and Meera.", names)).toBe("Mira's note to Zahra mentions Meeraville and Mira.");
    expect(isNameSpellings("Mira = Myra\nMaira = Myra")).toBe(false);
    expect(isNameSpellings("Mira = <anything>")).toBe(false);
  });

  it("corrects a generated overview using only the current Space's list", () => {
    const original = createEmptySnapshot("Story");
    const space = { ...original, nameSpellings: "Mira = Myra" };
    const result: OrganizeContentResult = {
      notes: [{ title: "Myra’s choices", body: "The notes explore Myra’s decision.", summary: "", tags: [], aliases: [], links: [] }],
      wikiArticles: [], concepts: [], suggestedConnections: [],
    };
    expect(spaceKnowledgeFingerprint(space)).not.toBe(spaceKnowledgeFingerprint(original));
    expect(applySpaceOverviewResult(space, result, space.updatedAt)).toMatchObject({ title: "Mira’s choices", body: "The notes explore Mira’s decision." });
    expect(applySpaceOverviewResult(original, result, original.updatedAt).title).toBe("Myra’s choices");
  });
});
