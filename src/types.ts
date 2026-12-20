export type EntityId = string;
export type ISODateString = string;

export type NoteKind =
  | "article"
  | "wiki"
  | "hub"
  | "person"
  | "place"
  | "project"
  | "idea";

export type NoteStatus = "draft" | "ready" | "archived";
export type NoteHeadingLayout = "both" | "title" | "subtitle" | "none";
export type WritingOrigin = "orion-ai" | "mcp";

export interface Note {
  /** Explicit contact record. The note title is the contact's name. */
  contact?: { version: 1; organization?: string };
  /** Known contributions to the note's writing. Absent on older and unmarked notes. */
  writingOrigins?: WritingOrigin[];
  /** Passage discussions are separate from authored Markdown and exports. */
  discussionThreads?: PassageThread[];
  id: EntityId;
  title: string;
  slug: string;
  summary: string;
  /** Optional heading rows in the writing surface; older notes show both. */
  headingLayout?: NoteHeadingLayout;
  /** Hidden inferred calendar occurrences; never changes prose or its relative-date anchor. */
  dismissedCalendarMentions?: string[];
  body: string;
  aliases: string[];
  tags: string[];
  /** @deprecated Hidden compatibility metadata; never expose as a user type. */
  kind: NoteKind;
  /** @deprecated Hidden compatibility metadata; new notes are always ready. */
  status: NoteStatus;
  conceptIds: EntityId[];
  sourceIds: EntityId[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
  /** Legacy navigation metadata; it must never change the stable sidebar order. */
  lastOpenedAt?: ISODateString;
  pinned?: boolean;
  color?: string;
}

export interface PassageAnchor { quote: string; text: string; scope?: "note"; cursor?: import("./lib/commentCursor").CommentCursor }
export interface PassageThreadMessage {
  pending?: boolean;
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: ISODateString;
  proposal?: { kind: "addition" | "rewrite"; text: string };
  createdNoteId?: string;
}
export interface PassageThread {
  id: string;
  anchor: PassageAnchor;
  state: "proposed" | "open" | "resolved";
  messages: PassageThreadMessage[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export type SourceKind =
  | "manual"
  | "text"
  | "markdown"
  | "json"
  | "csv"
  | "html"
  | "pdf"
  | "docx"
  | "image"
  | "audio"
  | "video"
  | "youtube";

export interface Source {
  id: EntityId;
  title: string;
  kind: SourceKind;
  importedAt: ISODateString;
  fileName?: string;
  mimeType?: string;
  byteSize?: number;
  sourceUrl?: string;
  /** Optional user-authored emphasis for this import batch. */
  importGuidance?: string;
  text: string;
  noteIds: EntityId[];
}

/**
 * A concept represents a Space-scoped linkable phrase. `canonicalNoteId`
 * points at its primary wiki article; `noteIds` may also include contextual
 * notes that support the article or participate in an unresolved ambiguity.
 */
export interface Concept {
  id: EntityId;
  label: string;
  aliases: string[];
  description: string;
  noteIds: EntityId[];
  canonicalNoteId?: EntityId;
  color: string;
  icon?: string;
  autoLink: boolean;
  matchCase?: boolean;
}

export type RelationshipKind =
  | "mentions"
  | "related"
  | "supports"
  | "qualifies"
  | "conflicts"
  | "contrasts"
  | "part-of"
  | "inspired-by"
  | "named-after";

export interface Relationship {
  id: EntityId;
  fromNoteId: EntityId;
  toNoteId: EntityId;
  kind: RelationshipKind;
  label: string;
  strength: number;
  conceptId?: EntityId;
  sourceId?: EntityId;
  context?: string;
}

export type ImportDraftStatus =
  | "extracting"
  | "ready"
  | "organizing"
  | "complete"
  | "error";

export interface ImportDraft {
  id: EntityId;
  title: string;
  fileName: string;
  mimeType: string;
  format: SourceKind;
  byteSize: number;
  extractedText: string;
  createdAt: ISODateString;
  status: ImportDraftStatus;
  warnings: string[];
  error?: string;
  generatedNoteIds: EntityId[];
}

export type ReasoningEffort =
  | "none"
  | "low"
  | "medium"
  | "high"
  | "xhigh"
  | "max";

export type HomeAtmosphere =
  | "signal-decay"
  | "line-waves"
  | "quiet-loom"
  | "nova"
  | "flux"
  | "tidal-glass"
  | "prism-drift"
  | "nebula"
  | "emberwake"
  | "gravity-silk"
  | "opal"
  | "ripple-glass"
  | "mirage"
  | "field";

export type HomeAtmosphereTone =
  | "signature"
  | "violet"
  | "mint"
  | "gold";

export type HomeAtmosphereMotion = "still" | "calm" | "alive";

export type ThemeMode = "dark" | "light" | "system";
export type ThemePreset = "orion" | "tide" | "grove" | "ember";
export type ThemeAccent = "preset" | "iris" | "tide" | "moss" | "ember";
export type ThemeCanvasTone = "deep" | "balanced" | "airy";
export type ThemeSurfaceLift = "quiet" | "balanced" | "lifted";
export type ThemeTextWarmth = "cool" | "neutral" | "warm";
export type ThemeContrast = "soft" | "balanced" | "high";
export type NoteTypeface = "sans" | "serif";

export interface WindowGlassSettings {
  enabled: boolean;
  /** Shared palette-tint opacity for the sidebar and top bar; text stays opaque. */
  tintOpacity: number;
  /** Blend amount for the extra native behind-window frosting. */
  blur: number;
}

export type SpeechVoice = "system" | "openai" | "elevenlabs";
export type LiveVoiceProvider = "openai" | "elevenlabs";

export interface SavedElevenLabsVoice {
  name: string;
  voiceId: string;
}

export interface AssistantAccess {
  enabled: boolean;
  allowAI: boolean;
  allowWrites: boolean;
  spaceIds: string[];
}

export interface SavedThemePalette {
  id: string;
  name: string;
  themePreset: ThemePreset;
  themeAccent: ThemeAccent;
  themeAccentCustom: string;
  themeCanvasTone: ThemeCanvasTone;
  themeCanvasCustom: string;
  themeSurfaceLift: ThemeSurfaceLift;
  themeSurfaceCustom: string;
  themeTextWarmth: ThemeTextWarmth;
  themeContrast: ThemeContrast;
}

export interface Settings {
  /** Opt-in desktop workflows. Legacy vaults hydrate the disabled default. */
  assistantAccess: AssistantAccess;
  model: string;
  reasoningEffort: ReasoningEffort;
  apiKeyConfigured: boolean;
  /** Non-secret desktop ChatGPT connection status. Tokens live only in the OS keychain. */
  chatgptConfigured?: boolean;
  chatgptAccountId?: string;
  anthropicApiKeyConfigured: boolean;
  /** Optional. Enables ElevenLabs voice conversations, narration and voice creation. */
  elevenLabsApiKeyConfigured: boolean;
  /** Non-secret status only; the credential lives in the desktop Keychain. */
  perplexityApiKeyConfigured?: boolean;
  /** Web research connection; Auto preserves Perplexity before the selected OpenAI connection. */
  webResearchProvider?: "auto" | "openai" | "perplexity";
  /**
   * ElevenLabs voice ID from the user's library. Empty uses Orion's default
   * editorial voice. This is not a secret.
   */
  elevenLabsVoiceId: string;
  elevenLabsModelId?: string;
  elevenLabsVoiceRevision?: number;
  /** Named local voice presets. Optional in older vaults; never credentials. */
  elevenLabsVoices: SavedElevenLabsVoice[];
  /**
   * Who speaks Play and narrated decks. System works with no cloud key.
   * OpenAI and ElevenLabs require their respective keys.
   */
  speechVoice: SpeechVoice;
  /** Live conversations only; independent of narration. Older vaults use OpenAI. */
  liveVoiceProvider?: LiveVoiceProvider;
  /** Narrow icon rail. Text labels stay hidden while collapsed. */
  sidebarCollapsed: boolean;
  /** Opt-in: retry a failed knowledge request once on the other provider. */
  providerFailoverEnabled: boolean;
  autoLink: boolean;
  showHoverPreviews: boolean;
  includeExistingNotesInAIContext: boolean;
  organizationInstructions: string;
  whisperLanguage: string;
  theme: ThemeMode;
  themePreset: ThemePreset;
  themeAccent: ThemeAccent;
  themeAccentCustom: string;
  themeCanvasTone: ThemeCanvasTone;
  themeCanvasCustom: string;
  themeSurfaceLift: ThemeSurfaceLift;
  themeSurfaceCustom: string;
  themeTextWarmth: ThemeTextWarmth;
  themeContrast: ThemeContrast;
  /** Named palette choices are shared across Spaces; legacy vaults start empty. */
  themeSavedPalettes?: SavedThemePalette[];
  themeActivePaletteId?: string;
  /** Optional in older vaults; Sans serif is the default reading/writing face. */
  noteTypeface: NoteTypeface;
  /** Optional in older vaults; hydrated to a complete appearance preference. */
  windowGlass: WindowGlassSettings;
  /** Optional in older vaults; recolours the mark and running macOS Dock icon. */
  themeIcon: boolean;
  /** Independent of the app mode; only the Home hero can stay dark. */
  homeAtmosphereAppearance: "theme" | "dark";
  homeAtmosphere: HomeAtmosphere;
  homeAtmosphereTone: HomeAtmosphereTone;
  homeAtmosphereCustomColor: string;
  /** Optional in older vaults; empty retains the existing single-colour look. */
  homeAtmosphereCustomSecondaryColor: string;
  homeAtmosphereMotion: HomeAtmosphereMotion;
  voiceOrbStyle?: "jelly" | "mirage-clear";
}

export interface WorkspaceInfo {
  id: EntityId;
  name: string;
  description: string;
  createdAt: ISODateString;
}

export interface SpaceOverview {
  title: string;
  body: string;
  relatedNoteIds: EntityId[];
  generatedAt: ISODateString;
  stale: boolean;
}

export type SpaceDigestQuality = "complete" | "weak" | "fallback";

export interface SpaceNoteDigest {
  noteId: EntityId;
  noteVersion: string;
  title: string;
  aliases: string[];
  tags: string[];
  summary: string;
  headings: string[];
  wholeBodySketch: string;
  conceptLabels: string[];
  relationshipHints: string[];
  sourceIds: EntityId[];
  reference: boolean;
  bodyCharacters: number;
  contentFingerprint: string;
  quality: SpaceDigestQuality;
  qualityReason: string;
}

export interface SpaceKnowledgeBlueprint {
  id: EntityId;
  level: number;
  noteIds: EntityId[];
  childBlueprintIds: EntityId[];
  fingerprint: string;
  title: string;
  body: string;
  focusConcepts: string[];
  tensions: string[];
  openQuestions: string[];
  generatedAt: ISODateString;
  origin: "local" | "provider";
}

/**
 * Rebuildable Space-local semantic hierarchy. It is persisted so imports and
 * overview refreshes can inherit compact context without rereading every note.
 */
export interface SpaceKnowledgeIndex {
  schemaVersion: 1;
  snapshotFingerprint: string;
  digests: SpaceNoteDigest[];
  blueprints: SpaceKnowledgeBlueprint[];
  rootBlueprintId: EntityId | null;
  updatedAt: ISODateString;
  stale: boolean;
}

export type StudioCardKind =
  | "concept"
  | "claim"
  | "evidence"
  | "counterclaim"
  | "assumption"
  | "tension"
  | "question"
  | "synthesis"
  | "decision";

export type EpistemicStatus =
  | "observed"
  | "sourced"
  | "inferred"
  | "speculative"
  | "disputed"
  | "resolved";

export type StudioCardStage = "proposed" | "accepted" | "dismissed";
export type DialecticRole =
  | "thesis"
  | "antithesis"
  | "synthesis"
  | "question"
  | "none";

export interface StudioCard {
  id: EntityId;
  kind: StudioCardKind;
  title: string;
  body: string;
  epistemicStatus: EpistemicStatus;
  origin: "user" | "orion";
  stage: StudioCardStage;
  dialecticRole: DialecticRole;
  conceptIds: EntityId[];
  noteIds: EntityId[];
  sourceIds: EntityId[];
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface StudioMessage {
  /** Validated portable visual marker kept separate from prose and provider history. */
  visualArtifact?: string;
  visualError?: string;
  /** Missing on older vaults; those messages belong to the legacy Space chat. */
  threadId?: EntityId;
  /** Captured when this answer was requested; later highlights cannot retarget it. */
  passage?: { noteId: string; anchor: PassageAnchor };
  id: EntityId;
  role: "user" | "assistant";
  content: string;
  cardIds: EntityId[];
  contextCardIds: EntityId[];
  /** Notes created from this reply, shown as permanent Space destinations. */
  createdNoteIds?: EntityId[];
  /** Exact passages read for this reply; optional for older conversations. */
  evidence?: ChatEvidence[];
  coverage?: ChatCoverage;
  createdAt: ISODateString;
}

export interface ChatThread {
  id: EntityId;
  /** Empty until the first prompt supplies a local title. */
  title: string;
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface ConceptStudioState {
  messages: StudioMessage[];
  /** Additive metadata only; message content remains in the flat messages array. */
  threads?: ChatThread[];
  cards: StudioCard[];
  activeConceptId: EntityId | null;
  selectedCardIds: EntityId[];
  view: "explore" | "dialectic";
  zoom: number;
  chatCollapsed: boolean;
  canvasCollapsed: boolean;
}

export interface AppSnapshot {
  schemaVersion: 1;
  nameSpellings?: string;
  ticketCodes?: import('./lib/ticketCodes').TicketCodes;
  portableImport?: import('./lib/portableOrion').PortableImportIdentity;
  workspace: WorkspaceInfo;
  notes: Note[];
  sources: Source[];
  concepts: Concept[];
  relationships: Relationship[];
  importDrafts: ImportDraft[];
  studio: ConceptStudioState;
  settings: Settings;
  spaceOverview?: SpaceOverview;
  spaceKnowledge?: SpaceKnowledgeIndex;
  activeNoteId: EntityId | null;
  updatedAt: ISODateString;
}

export interface OrionVault {
  schemaVersion: 2;
  spaces: AppSnapshot[];
  activeSpaceId: EntityId;
  updatedAt: ISODateString;
}

export interface ParsedImport {
  title: string;
  fileName: string;
  mimeType: string;
  format: SourceKind;
  byteSize: number;
  sourceUrl?: string;
  text: string;
  warnings: string[];
}

export interface RecognizedDocumentPage {
  pageNumber: number;
  text: string;
}

export interface RecognizedDocumentText {
  text: string;
  pageCount: number;
  pages: RecognizedDocumentPage[];
  warnings: string[];
}

export interface WhisperConfig {
  language?: string;
}

export interface TranscribedMedia {
  title: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  text: string;
  sourceUrl?: string;
  warnings: string[];
}

export interface MediaTranscriptionBatch {
  transcripts: TranscribedMedia[];
  failures: { fileName: string; error: string }[];
}

export interface TranscriptionSetupStatus {
  whisperAvailable: boolean;
  whisperVersion?: string;
  whisperModel: string;
  ytDlpAvailable: boolean;
  ytDlpVersion?: string;
  denoVersion?: string;
  message: string;
}

export interface AutoLinkTextSegment {
  type: "text";
  text: string;
  start: number;
  end: number;
}

export interface AutoLinkConceptSegment {
  type: "concept";
  text: string;
  start: number;
  end: number;
  conceptId: EntityId;
  targetNoteIds: EntityId[];
  ambiguous: boolean;
}

export type AutoLinkSegment = AutoLinkTextSegment | AutoLinkConceptSegment;

export interface WikiLinkResolution {
  raw: string;
  query: string;
  label: string;
  start: number;
  end: number;
  kind: "note" | "concept" | "missing";
  conceptId?: EntityId;
  noteIds: EntityId[];
  ambiguous: boolean;
}

export interface Backlink {
  noteId: EntityId;
  title: string;
  excerpt: string;
  matchedText: string;
  conceptId?: EntityId;
  kind: "explicit" | "mention" | "relationship";
}

export interface ConceptReference {
  noteId: EntityId;
  noteTitle: string;
  excerpt: string;
  matchedText: string;
  isTarget: boolean;
}

export type SearchResultKind = "note" | "concept" | "source";

export interface SearchResult {
  id: EntityId;
  kind: SearchResultKind;
  title: string;
  subtitle: string;
  excerpt: string;
  score: number;
  noteIds: EntityId[];
}

export interface ExistingNoteContext {
  id: EntityId;
  /** Frozen content identity for compact directory records. */
  version?: string;
  title: string;
  aliases: string[];
  summary: string;
  reference: boolean;
  tags?: string[];
  headings?: string[];
  conceptLabels?: string[];
  relationshipHints?: string[];
  semanticSketch?: string;
  bodyCharacters?: number;
  digestQuality?: "strong" | "weak";
  /**
   * Legacy compatibility only. Shared organizer context builders never attach
   * arbitrary note prose; full bodies require a separately authorized read.
   */
  body?: string;
}

export interface OrganizeContentRequest {
  content: string;
  sourceName?: string;
  spaceName?: string;
  spaceDescription?: string;
  existingNotes?: ExistingNoteContext[];
  model?: string;
  effort?: ReasoningEffort;
  /** Request-scoped feature rules, bounded separately from Space preferences. */
  taskInstructions?: string;
  organizationInstructions?: string;
  timeoutMs?: number;
}

export interface OrganizedLink {
  targetTitle: string;
  context: string;
}

export interface OrganizedNote {
  title: string;
  summary: string;
  body: string;
  tags: string[];
  aliases: string[];
  links: OrganizedLink[];
}

export interface OrganizedWikiArticle {
  title: string;
  summary: string;
  body: string;
  overview: string;
  spaceRelevance: string;
  sourceGroundedDetails: string[];
  uncertainties: string[];
  tags: string[];
  aliases: string[];
  links: OrganizedLink[];
}

export interface OrganizedConcept {
  label: string;
  aliases: string[];
  description: string;
  canonicalTitle: string;
  relatedTitles: string[];
}

export interface SuggestedConnection {
  fromTitle: string;
  toTitle: string;
  /** Older organizer results omitted the relation and remain ordinary links. */
  kind?: "supports" | "qualifies" | "conflicts" | "related";
  reason: string;
}

export interface OrganizeContentResult {
  notes: OrganizedNote[];
  wikiArticles: OrganizedWikiArticle[];
  concepts: OrganizedConcept[];
  suggestedConnections: SuggestedConnection[];
}

export interface ChatNoteContext {
  title: string;
  summary: string;
  body: string;
}

export interface ChatSourceContext {
  title: string;
  text: string;
}

export interface ChatConceptContext {
  label: string;
  description: string;
}

export interface ChatHistoryItem {
  role: "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  drawingAccountId?: string;
  /** Host-rasterized drawing for an explicit visual review. Never persisted. */
  visualReview?: import("./lib/visualReviewInput").VisualReviewInput;
  mode?: "chat" | "visual-artifact" | "inline-writing" | "chat-reading" | "chat-suggestions" | "voice-synthesis" | "voice-routing";
  prompt: string;
  workspaceName: string;
  notes: ChatNoteContext[];
  sources: ChatSourceContext[];
  concepts: ChatConceptContext[];
  history: ChatHistoryItem[];
  /** Host-derived authorization for creation-only Chat note actions. */
  allowNoteActions?: boolean;
  /** Host-captured target for review-only proposals. Only local acceptance can write. */
  editNoteId?: string;
  /** Bounded host-built reading packet. Only used by chat-reading. */
  readingContext?: string;
  /** Bounded read-only exact passages for contextual prompt synthesis. */
  suggestionContext?: string;
  /** Transient read-only worker findings, never an action-authorizing prompt. */
  synthesisContext?: string;
  model?: string;
  effort?: ReasoningEffort;
}

export interface ChatResult {
  /** Transient format recommendation from the final typed Chat turn. */
  visualFormat?: import("./lib/visualArtifacts").ArtifactFormat | "auto";
  /** Only local post-processing of a visual generation response populates these. */
  visualArtifact?: string;
  visualError?: string;
  reply: string;
  synthesis?: import("./lib/voiceSynthesisProtocol").VoiceSynthesisResult;
  /** Transient prompt ideas. They carry no note-write authority. */
  suggestions?: ChatPromptSuggestion[];
  noteActions?: ChatNoteAction[];
  /** Transient exact-text proposals; never directly applied or persisted. */
  noteEdits?: ChatNoteEdit[];
  noteRewrite?: string;
  /** Agent-selected response scope; never write authority. */
  editIntent?: "none" | ChatEditMode;
  editProposal?: ChatEditProposal;
  /** Provider requests; executed locally and never persisted as conversation. */
  readRequests?: ChatReadRequest[];
  /** Optional public research finding. Never a hidden reasoning trace or write. */
  checkpoint?: ChatReadingFinding;
  /** Transient worker-authored UI label and concise cited voice answer. No write authority. */
  voice?: ChatVoicePresentation;
  /** Host-built citations and coverage, never accepted from provider output. */
  evidence?: ChatEvidence[];
  coverage?: ChatCoverage;
  /** Transient host-observed web outcome, never trusted from provider output. */
  webResearch?: { attempted: number; completed: number; issue?: string };
}

export interface ChatVoicePresentation { label: string; summary: string }

export interface ChatReadingFinding {
  /** A concise useful update with exact [[eN]] citations, or empty while reading. */
  finding: string;
  /** Brief task decisions and their evidence basis; never chain-of-thought. */
  decisions: string[];
  openQuestions: string[];
}

export interface ChatPromptSuggestion {
  /** The exact text shown in the UI and inserted into the composer. */
  prompt: string;
  intent: "discuss" | "edit" | "create";
  evidenceIds: string[];
}

export type WebResearchDepth = "quick" | "standard" | "deep";

export interface ChatReadRequest {
  kind: "search" | "cluster" | "note" | "source" | "note-full" | "source-full" | "related" | "web";
  id: string;
  query: string;
  /** UTF-16 offset for exact text, directory offset for search/cluster. */
  start: number | null;
  /** New web lookups only. Omission supports older in-flight reader responses. */
  depth?: WebResearchDepth | null;
}

export interface ChatEvidence {
  id: string;
  kind: "note" | "source" | "web";
  /** Web offsets refer to retained evidence, never the full remote page.
   * Absent evidenceType means a legacy source excerpt. A cited_summary is
   * provider-generated text with a source citation, not a quote from that page. */
  web?: { url: string; retrievedAt: string; publishedAt?: string; evidenceType?: "source_excerpt" | "cited_summary" };
  entityId: EntityId;
  title: string;
  version: string;
  start: number;
  end: number;
  text: string;
  offsetUnit: "utf16";
}

export interface ChatCoverage {
  availableNotes: number;
  availableSources: number;
  openedNotes: number;
  openedSources: number;
  searches: number;
  webSearches?: number;
  limited: boolean;
}

export interface ChatNoteAction {
  title: string;
  summary: string;
  body: string;
  tags: string[];
  aliases: string[];
}

export type ChatEditMode = "focused" | "rewrite";
export interface ChatNoteEdit { before: string; after: string }
export interface ChatEditProposal {
  spaceId: string;
  noteId: string;
  title: string;
  baseBody: string;
  mode?: ChatEditMode;
  rewrite?: string;
  edits: ChatNoteEdit[];
}

export interface ApiKeyStatus {
  configured: boolean;
}

export interface ApiKeyTestResult {
  valid: boolean;
  message: string;
}

export interface ExportMarkdownNote {
  title: string;
  body: string;
  tags?: string[];
}

export interface ExportMarkdownResult {
  exportedCount: number;
  directory: string;
  cancelled: boolean;
}

export interface ExportWebResult {
  path: string;
  cancelled: boolean;
}

export interface NoteImageAttachment {
  id: EntityId;
  fileName: string;
  mimeType: string;
  byteSize: number;
  /** A portable Orion URL in desktop builds, or a data URL in browser preview. */
  src: string;
}

export interface GeneratedNoteImage {
  fileName: string;
  mimeType: "image/png" | "image/jpeg";
  byteSize: number;
  /** Transient provider output. Persist it only after the user accepts the preview. */
  base64Data: string;
}

/** UTF-16 ranges in timingText; times come from the generated audio. */
export interface SpeechWordTiming {
  startChar: number;
  endChar: number;
  startSeconds: number;
  endSeconds: number;
}

export interface GeneratedSpeech {
  mimeType: "audio/mpeg";
  byteSize: number;
  base64Data: string;
  wordTimings?: SpeechWordTiming[];
  timingSource?: "elevenlabs" | "whisper";
  timingText?: string;
}
