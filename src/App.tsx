import { ArtifactPartChatContext, ArtworkReviewNoticeContext, type ArtifactQuestionDraft } from "./components/ArtifactPartChatContext";
import type {TicketWorkspace} from './components/Tickets';
import { importPortableCollection, readPortableFile, type OpenedPortableFile } from "./lib/portableOrion";
import {boardColumns, changeBoard} from './lib/tickets';
import { dismissCalendarMention, restoreCalendarMention, type DismissCalendarMention } from "./lib/calendarDismissal";
import { invalidateChatSuggestionConnection } from "./components/useChatSuggestions";
import { chatGPTCommand, type ChatGPTStatus } from "./lib/chatgpt";
import { patchTicket, deleteTicket, boardMarker, newBoardId, newTicketMarkdown, collectWork, type Ticket, type TicketPatch } from "./lib/tickets";
import { TicketCodesContext } from './components/TicketCode';
import { TicketNavigationRoot, type WorkTarget, type VoiceWorkEditor } from './components/TicketNavigation';
import { withTicketPrefix } from './lib/ticketCodes';
import { inferBoardTickets, applyInferredTickets, hasInferredTicketWriting, validTicketTitle, type TicketInferenceActions } from "./lib/ticketInference";
import { mergeNoteWritingOrigins, withWritingOrigin } from "./lib/writingOrigins";
import type { CreateWorkItem } from "./components/Tickets";
import type { HomeWorkPreferences } from "./components/HomeTickets";
import { createWebResearch } from "./lib/webResearchProvider";
import { workingTaskSnapshot, requestedTaskView } from "./lib/taskWorkingView";
import { addHumanPassageComment, passageComments, type PassageCommentHandler, passageAnchorFromSelection, passageIsCurrent, validatePassageRewrite, reviewPassageComment, threadEditProposal, isPassageThreads, MAX_PASSAGE_THREADS, MAX_THREAD_MESSAGES, type PassageThreadHandler, type PassageChatTarget, passageConversationSnapshot, passageArticleReference } from "./lib/passageThreads";
import { portableChatEvidence } from "./lib/chatCitations";
import { LEGACY_CHAT_THREAD_ID, listChatThreads, hasChatThread, projectChatThread, createChatThread,
  renameChatThread, deleteChatThread, messageChatThreadId, chatThreadRevision } from "./lib/chatThreads";
import type { PassageThread } from "./types";
import type { VoiceCommit, VoiceReceipt } from "./lib/voiceResearch";
import { prepareVoiceWorkWrite } from "./lib/voiceWorkspaceMutation";
import type { VoiceWorkWrite } from "./lib/voiceWorkspace";
import { uniqueVoiceTicket } from "./lib/voiceTicketCompletion";
import type { PrepareVoiceConnection } from "./lib/liveVoice";
import { attachDictationOriginal, dictationOriginalSource, prepareDictation, type DictationCompletionOptions } from "./lib/dictationCleanup";
import { cleanUpDictation } from "./lib/storage";
import { applyNameSpellings } from "./lib/nameSpellings";
import { isEmptyUntitledNote, type EmptyNoteDeparture } from "./lib/emptyNotes";
import { dateKey } from "./lib/calendarDate";
import { DictationNavigationContext } from "./components/DictationNavigation";
import { createVoicePresence } from "./lib/voicePresence";
import { createVoiceSelectionStore, visibleVoiceSelectionText, type VoiceSelection } from "./lib/voiceSelection";
import { validateChatEditTarget, type ChatEditApplication } from "./lib/chatEdits";
import { runSpaceSearch } from "./lib/spaceSearch";
import { normalizeSavedThemePalettes, normalizeActiveThemePaletteId } from "./lib/savedThemePalettes";
import { playTrackedSpeech } from "./lib/trackedSpeech";
import { buildNarrationWav, NARRATION_SAMPLE_RATE, validateNarrationDownload } from "./lib/narrationDownload";
import { downloadNarration } from "./lib/storage";
import { generateFromSpace } from "./lib/generatePipeline";
import { flushSync } from "react-dom";
import { invoke as invokeNative } from "@tauri-apps/api/core";
import { startAssistantExecutor } from "./lib/assistant/executor";
import { startExternalEditReviews, type ExternalEditReviews, type EditReviewTarget } from "./lib/assistant/editReviews";
import { startEditorContextMailbox, type EditorContextDocument } from "./lib/assistant/editorContext";
import { startEditorActionMailbox, type EditorActionMailbox } from "./lib/assistant/editorActions";
import type { EditorActionHost } from "./lib/assistant/editorActionHost";
import type { EditorAILinkContext } from "./lib/editorAIWorkingContext";
import { composeWorkflowVault, rebaseCommittedWorkflow } from "./lib/assistant/commit";
import type { AssistantJob } from "./lib/assistant/types";
import { AlertTriangle, CheckCircle2, X } from "./lib/icons";
import { nanoid } from "nanoid";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type SetStateAction,
} from "react";
import "./App.css";
import { ChatDock } from "./components/ChatDock";
import { CommandPalette } from "./components/CommandPalette";
import { ConnectionCanvas } from "./components/ConnectionCanvas";
import { ContextPanel } from "./components/ContextPanel";
import { ExportDialog, type ExportRequest } from "./components/ExportDialog";
import { HomeView } from "./components/HomeView";
import {
  ImportStudio,
  type ImportStudioApplyPayload,
} from "./components/ImportStudio";
import { NoteView } from "./components/NoteView";
import { NoteAISettingsContext } from "./components/NoteAISettingsContext";
import { VaultBackupRestore } from "./components/VaultBackupRestore";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { onDetachedDictation } from "./lib/dictationOutcome";
import { ContactsView, ContactSources } from "./components/ContactsView";
import { LeadContactsContext, type LeadContacts } from "./components/LeadContactsContext";
import { isContactNote, makeContactNote } from "./lib/contacts";
import { NotesIndex } from "./components/NotesIndex";
import { SettingsView } from "./components/SettingsView";
import { Sidebar, type WorkspaceView } from "./components/Sidebar";
import { SourceViewer } from "./components/SourceViewer";
import { SourcesView } from "./components/SourcesView";
import { Topbar } from "./components/Topbar";
import { createWindowExitGuard } from "./lib/windowExitGuard";
import { WritingWindowHeader } from "./components/WritingWindowHeader";
import { displayNoteTitle } from "./lib/noteMetadata";
import { applyWindowLaunch, documentWindowUrl, parseWindowLaunch, windowLaunchNote } from "./lib/windowLaunch";
import {
  activeSpace,
  createEmptySnapshot,
  createEmptyVault,
  defaultSettings,
  normalizeHomeAtmosphere,
  normalizeHomeAtmosphereMotion,
  normalizeHomeAtmosphereTone,
  normalizeElevenLabsVoiceId,
  normalizeElevenLabsVoices,
  normalizeSpeechVoice,
  normalizeLiveVoiceProvider,
  normalizeThemeAccent,
  normalizeThemeCanvasTone,
  normalizeThemeColor,
  normalizeThemeContrast,
  normalizeThemePreset,
  normalizeThemeSurfaceLift,
  normalizeThemeTextWarmth,
  slugifyTitle,
} from "./data/defaults";
import {
  ensureCanonicalConceptPhrase,
  reconcileConceptVocabulary,
  reconcileSnapshotConceptVocabulary,
  registerConceptPhrase,
  type RegisterWikiLinkInput,
  type LinkedDocumentReceipt,
} from "./lib/concepts";
import {
  chatWithOrion,
  deleteAnthropicApiKey,
  deleteApiKey,
  deleteElevenLabsApiKey,
  exportMarkdown,
  exportWordDocument,
  exportWebPage,
  generateNoteImage,
  planNoteImage,
  saveNoteImage,
  clearBrowserSnapshot,
  isTauriRuntime,
  externalizeVaultForDisk,
  loadSnapshot,
  loadVaultRevision,
  openDataDirectory,
  organizeWithAI,
  runKnowledgeAssignment,
  saveAnthropicApiKey,
  saveApiKey,
  saveElevenLabsApiKey,
  saveSnapshot,
  testAnthropicKey,
  testElevenLabsKey,
  testOpenAIKey,
  generateSpeech,
  finishVoiceMemoSession,
  startVoiceMemoSession,
  transcribeVoiceMemo,
} from "./lib/storage";
import {
  applyChatResult,
  ChatRequestRegistry,
} from "./lib/chat";
import { finishChatVisual, type ChatVisualPreview } from "./lib/chatVisual";
import { runChatReading } from "./lib/chatReading";
import { keepChatReplyAsNote, prepareChatReplyEdit, type ChatNoteReceipt } from "./lib/chatNoteActions";
import {
  applyLinkedArticleResult,
  buildLinkedArticleRequest,
  deleteLinkedArticleDraft,
  isLinkedArticlePlaceholder,
  isLinkedArticleOriginCurrent,
  LinkedArticleRequestRegistry,
  linkedArticleProgressForElapsed,
  linkedArticleStageForProgress,
  waitForLinkedArticle,
  type LinkedArticleJob,
} from "./lib/linkedArticle";
import {
  applyGeneratedNoteTitle,
  createGeneratePlaceholderNote,
  generatePlaceholderBody,
  GenerateRequestRegistry,
  insertImageForSlide,
  titleFromGenerateInstruction,
  truncateGenerateInstruction,
  type GenerateJob,
  type GenerateKind,
  type GeneratePassageReference,
} from "./lib/generate";
import {
  buildSlideImagePrompt,
  MAX_DECK_SLIDE_IMAGES,
  parseDeckSlides,
  SLIDE_DECK_TAG,
} from "./lib/slideDeck";
import { runPresentationWaves } from "./lib/knowledgeOrchestration/waves";
import {
  chunkSpeechText,
  cloudSpeechCacheKey,
  decodeBase64Audio,
  openSpeechPlaybackContext,
  playDecodedSpeech,
  PreparedSpeechCache,
  resolveElevenLabsVoiceId,
  resolveSpeechEngine,
  speechChunkLimit,
  speakWithSystemVoice,
  type GeneratedSpeech,
  type SpeechPlaybackProgress,
  type SpeechPlaybackOptions,
} from "./lib/speech";
import {
  generateLinkTitleWithDeduplication,
  linkTitleConflict,
} from "./lib/linkTitle";
import {
  buildAIWritingRequest,
  normalizeAIWritingReply,
  type AIWritingRequestInput,
} from "./lib/aiWriting";
import {
  generateContextualNoteImage,
  type AIImageRequestInput,
} from "./lib/aiImages";
import { resolveEditorAICapabilities } from "./lib/editorAICapabilities";
import type { AIImageGenerationCallbacks } from "./components/RichNoteEditor";
import {
  applyWikiEnrichmentResult,
  buildWikiEnrichmentRequest,
  hasSubstantiveKnowledgeNote,
} from "./lib/wikiEnrichment";
import { runKnowledgeEnrichment } from "./lib/knowledgeOrchestration/enrichment";
import {
  noteVersion,
  stableSnapshotVersion,
} from "./lib/knowledgeOrchestration/context";
import {
  getConceptReferences,
  resolveConceptDestination,
} from "./lib/wiki";
import { deleteNoteFromSnapshot } from "./lib/noteDeletion";
import { deleteSpaceFromVault } from "./lib/spaceDeletion";
import { renameSpaceInVault } from "./lib/spaceNames";
import {
  attachSourceToNoteInSnapshot,
  reconcileImportedSourceCitations,
  deleteSourceFromSnapshot,
} from "./lib/sourceDeletion";
import { parseOrionNoteLink } from "./lib/orionLinks";
import { consumeNoteExcerptNavigation, requestNoteExcerptNavigation } from "./lib/noteExcerptNavigation";
import type { ExcerptLocator } from "./lib/noteExcerpts";
import { normalizeStudio } from "./lib/studio";
import {
  applySpaceOverviewResult,
  hasSubstantiveOverviewNote,
  markSpaceOverviewStale,
  spaceKnowledgeFingerprint,
} from "./lib/spaceOverview";
import {
  applySpaceBlueprintResult,
  applySpaceRootResult,
  buildSpaceBlueprintRequest,
  buildSpaceNoteDigests,
  buildSpaceRootRequest,
  pendingSpaceBlueprints,
  prepareSpaceKnowledgeIndex,
  spaceKnowledgeIsCurrent,
  SpaceNoteDigestCache,
} from "./lib/spaceKnowledge";
import { WritingIdleGate } from "./lib/writingIdleGate";
import {
  createNavigationEntry,
  moveNavigationHistory,
  pushNavigationHistory,
  readScrollPosition,
  resetScrollPosition,
  restoreReadingPosition,
  routesMatch,
  type NavigationEntry,
  type NavigationRoute,
  type ScrollPosition,
} from "./lib/navigation";
import { useResolvedTheme } from "./lib/useResolvedTheme";
import { useThemeIcon } from "./lib/useThemeIcon";
import { resolveIconPalette } from "./lib/themeIcon";
import { normalizeWindowGlass } from "./lib/windowGlass";
import { notesForExportScope } from "./lib/exportScope";
import {
  isSelectedAIConfigured,
  selectedAIProviderName,
} from "./lib/ai";
import {
  spacesNeedingOverviewRefresh,
} from "./lib/externalVault";
import { mergeWindowVault, nextVaultRevision, persistWindowVault, preserveWindowNavigation, vaultValuesEqual, WindowVaultConflict, type ConflictChoice } from "./lib/windowVault";
import { publishWindowVault } from "./lib/windowVaultPublication";
import { SaveConflictDialog } from "./components/SaveConflictDialog";
import type {
  AppSnapshot,
  ChatResult,
  ChatEditProposal,
  EntityId,
  Note,
  OrganizeContentResult,
  OrionVault,
  Settings,
} from "./types";

type AppScreen = WorkspaceView | "note";

function routeForScreen(
  screen: AppScreen,
  activeNoteId: EntityId | null,
  target: WorkTarget = {},
): NavigationRoute {
  return screen === "note" && activeNoteId
    ? { screen: "note", noteId: activeNoteId, ...target }
    : { screen: screen === "note" ? "notes" : screen, ...target };
}

interface ToastState {
  id: string;
  title: string;
  message: string;
  action?: {
    label: string;
    run: () => void;
  };
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

function isRetiredStarterVault(snapshot: AppSnapshot): boolean {
  return (
    snapshot.workspace.id === "workspace-orion" &&
    snapshot.workspace.createdAt === "2026-07-27T09:00:00.000Z" &&
    snapshot.notes.length === 12 &&
    snapshot.sources.length === 3 &&
    snapshot.concepts.length === 9 &&
    snapshot.relationships.length === 7
  );
}

function App() {
  const [windowLaunch] = useState(() => parseWindowLaunch(window.location.search));
  const writingWindow = windowLaunch.writing;
  const [openingWritingWindow, setOpeningWritingWindow] = useState(false);
  const [vault, setVault] = useState<OrionVault>(() =>
    createEmptyVault(),
  );
  const snapshot = useMemo(() =>
    (writingWindow ? vault.spaces.find((space) => space.workspace.id === windowLaunch.spaceId) : null)
      ?? activeSpace(vault), [vault, writingWindow, windowLaunch.spaceId]);
  const voicePresence = useMemo(createVoicePresence, [snapshot.workspace.id]);
  const voiceSelection = useMemo(() => createVoiceSelectionStore(snapshot.workspace.id), [snapshot.workspace.id]);
  const { palette: resolvedThemePalette, glassStatus } = useResolvedTheme(
    snapshot.settings,
  );
  const setSnapshot = useCallback(
    (action: SetStateAction<AppSnapshot>) => {
      setVault((currentVault) => {
        const currentSpace = writingWindow
          ? currentVault.spaces.find((space) => space.workspace.id === windowLaunch.spaceId)
          : activeSpace(currentVault);
        if (!currentSpace) return currentVault;
        const nextSpace =
          typeof action === "function"
            ? action(currentSpace)
            : action;
        return {
          ...currentVault,
          spaces: currentVault.spaces.map((space) =>
            space.workspace.id === currentSpace.workspace.id
              ? nextSpace
              : space,
          ),
          updatedAt: nextSpace.updatedAt,
        };
      });
    },
    [writingWindow, windowLaunch.spaceId],
  );
  const [screen, setScreen] = useState<AppScreen>("home");
  const [workTarget,setWorkTarget] = useState<WorkTarget>({});
  const [artifactQuestion, setArtifactQuestion] = useState<ArtifactQuestionDraft>();
  const [passageChat, setPassageChat] = useState<PassageChatTarget>();
  // Conversation selection belongs to this window; message history belongs to its Space.
  const [selectedChatThreads, setSelectedChatThreads] = useState<Record<string, string>>({});
  const selectedChatThreadsRef = useRef(selectedChatThreads);
  selectedChatThreadsRef.current = selectedChatThreads;
  const chatThreads = useMemo(() => listChatThreads(snapshot.studio), [snapshot.studio]);
  const preferredChatThreadId = selectedChatThreads[snapshot.workspace.id];
  const activeChatThreadId = preferredChatThreadId && hasChatThread(snapshot.studio, preferredChatThreadId)
    ? preferredChatThreadId : chatThreads[0]?.id ?? LEGACY_CHAT_THREAD_ID;
  const chatSnapshot = useMemo(() => projectChatThread(snapshot, activeChatThreadId), [snapshot, activeChatThreadId]);
  const selectedChatThreadFor = useCallback((space: AppSnapshot) => {
    const preferred = selectedChatThreadsRef.current[space.workspace.id];
    return preferred && hasChatThread(space.studio, preferred) ? preferred
      : listChatThreads(space.studio)[0]?.id ?? LEGACY_CHAT_THREAD_ID;
  }, []);
  const passageChatNote = passageChat?.spaceId === snapshot.workspace.id ? snapshot.notes.find(note => note.id === passageChat.noteId) : undefined;
  const passageChatThread = passageChatNote?.discussionThreads?.find(thread => thread.id === passageChat?.threadId);
  const [hydrated, setHydrated] = useState(false);
  const rememberChatThread = useCallback((spaceId: string, threadId: string) => {
    const next = { ...selectedChatThreadsRef.current, [spaceId]: threadId };
    selectedChatThreadsRef.current = next;
    setSelectedChatThreads(next);
  }, []);
  useEffect(() => {
    if (hydrated && selectedChatThreads[snapshot.workspace.id] !== activeChatThreadId) {
      rememberChatThread(snapshot.workspace.id, activeChatThreadId);
    }
  }, [hydrated, snapshot.workspace.id, activeChatThreadId, selectedChatThreads, rememberChatThread]);
  const [closing, setClosing] = useState(false);
  const [persistenceEnabled, setPersistenceEnabled] = useState(false);
  const { mark: brandMarkSrc, message: themeIconMessage } = useThemeIcon(resolvedThemePalette, snapshot.settings.themeIcon, hydrated && persistenceEnabled);
  const voicePalette = useMemo(() => resolveIconPalette(resolvedThemePalette), [resolvedThemePalette]);
  const [vaultLoadError, setVaultLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [commandOpen, setCommandOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null);
  const [contextOpen, setContextOpen] = useState(false);
  const [connectionConceptId, setConnectionConceptId] = useState<string | null>(
    null,
  );
  const [connectionOriginNoteId, setConnectionOriginNoteId] = useState<
    string | null
  >(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [chatBusySpaceIds, setChatBusySpaceIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [flowActive, setFlowActive] = useState(false);
  const [chatVisualPreviews, setChatVisualPreviews] = useState<Record<string, ChatVisualPreview | undefined>>({});
  const [chatProgress, setChatProgress] = useState<Record<string, string>>({});
  const chatControllers = useRef(new Map<string, AbortController>());
  const [overviewBusySpaceIds, setOverviewBusySpaceIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [overviewErrors, setOverviewErrors] = useState<Map<string, string>>(
    () => new Map(),
  );
  const [linkedArticleJobs, setLinkedArticleJobs] = useState<
    LinkedArticleJob[]
  >([]);
  const [generateJobs, setGenerateJobs] = useState<GenerateJob[]>([]);
  const [assistantJobs, setAssistantJobs] = useState<AssistantJob[]>([]);
  const generateRequests = useRef(new GenerateRequestRegistry());
  const preparedSpeech = useRef(new PreparedSpeechCache());
  useEffect(() => { preparedSpeech.current.clear(); }, [snapshot.settings.elevenLabsModelId, snapshot.settings.elevenLabsVoiceRevision]);
  const speechPlaybackContext = useRef<AudioContext | null>(null);
  const [history, setHistory] = useState<NavigationEntry[]>(() => [
    createNavigationEntry({ screen: "home" }),
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);
  // Each window remembers how a note was left, independently in each Space.
  const noteEditingModes = useRef(new Map<string, Map<string, boolean>>());
  const homeWorkPreferences = useRef(new Map<string, HomeWorkPreferences>());
  let spaceEditingModes = noteEditingModes.current.get(snapshot.workspace.id);
  if (!spaceEditingModes) {
    spaceEditingModes = new Map();
    noteEditingModes.current.set(snapshot.workspace.id, spaceEditingModes);
  }
  const saveTimer = useRef<number | null>(null);
  const autosaveDirtySince = useRef<number | null>(null);
  const saveQueue = useRef<Promise<void>>(Promise.resolve());
  const pendingSaveCount = useRef(0);
  const emptyNoteDepartures = useRef(new Map<string, EmptyNoteDeparture>());
  const lastVisibleDraft = useRef<{ spaceId: string; noteId: string } | null>(null);
  const persistedVaultUpdatedAt = useRef<string | null>(null);
  const persistedVault = useRef<OrionVault | null>(null);
  const [savedContactSpaces, setSavedContactSpaces] = useState<readonly string[]>([]);
  const recordPersistedVault = useCallback((saved: OrionVault | null) => {
    persistedVault.current = saved;
    const spaces = saved?.spaces.filter(space => space.notes.some(isContactNote)).map(space => space.workspace.id) ?? [];
    setSavedContactSpaces(previous => previous.length === spaces.length && previous.every((id, i) => id === spaces[i]) ? previous : spaces);
  }, []);
  const contacts = useMemo(() => snapshot.notes.filter(isContactNote), [snapshot.notes]);
  const showContacts = contacts.length > 0 && savedContactSpaces.includes(snapshot.workspace.id);

  const [saveConflict, setSaveConflict] = useState<WindowVaultConflict | null>(null);
  const [autosaveError, setAutosaveError] = useState<string | null>(null);
  const [retryingAutosave, setRetryingAutosave] = useState(false);
  const conflictResolution = useRef<{ choice: ConflictChoice; revision: string } | undefined>(undefined);
  const skipAutosaveVault = useRef<OrionVault | null>(null);
  const closingRef = useRef(false);
  const openingWindow = useRef(false);
  const toastTimer = useRef<number | null>(null);
  const chatRequests = useRef(new ChatRequestRegistry());
  const [chatEdit, setChatEdit] = useState<ChatEditApplication>();
  const externalEditReviews = useRef<ExternalEditReviews | null>(null);
  const externalEditorActions = useRef<EditorActionMailbox | null>(null);
  const editorActionHost = useRef<{ noteId: string; host: EditorActionHost } | null>(null);
  const reviewReadiness = useRef<{ noteId: string; ready: () => boolean } | null>(null);
  const editorContextReader = useRef<{ noteId: string; read: () => EditorContextDocument } | null>(null);
  const blockedEditorContext = useRef<{ source: EditorContextDocument["snapshot"]; reason: "flow" | "preview"; snapshot: EditorContextDocument["snapshot"] } | null>(null);
  const externalReviewTarget = useRef<EditReviewTarget | null>(null);
  const chatEditRef = useRef(chatEdit);
  chatEditRef.current = chatEdit;
  const receiveReviewReadiness = useCallback((noteId: string, ready: (() => boolean) | null) => {
    if (ready) reviewReadiness.current = { noteId, ready };
    else if (reviewReadiness.current?.noteId === noteId) reviewReadiness.current = null;
  }, []);
  const receiveEditorContext = useCallback((noteId: string, read: (() => EditorContextDocument) | null) => {
    if (read) editorContextReader.current = { noteId, read };
    else if (editorContextReader.current?.noteId === noteId) editorContextReader.current = null;
  }, []);
  const receiveEditorActionHost = useCallback((noteId: string, host: EditorActionHost | null) => {
    if (host) editorActionHost.current = { noteId, host };
    else if (editorActionHost.current?.noteId === noteId) editorActionHost.current = null;
  }, []);
  const chatEditCompletion = useRef<{ id: string; resolve: (accepted: boolean) => void; reject: (error: Error) => void } | null>(null);
  const completeChatEdit = useCallback((id: string, error?: string, accepted = true) => {
    const external = externalEditReviews.current;
    if (external?.owns(id)) {
      // Acceptance follows the editor's ordinary onUpdateNote. Settle that queued
      // React update before the receipt captures the actual note body.
      if (accepted && !error) flushSync(() => setChatEdit(current => current?.id === id ? undefined : current));
      else setChatEdit(current => current?.id === id ? undefined : current);
      void external.complete(id, error, accepted);
      return;
    }
    const completion = chatEditCompletion.current;
    if (!completion || completion.id !== id) return;
    chatEditCompletion.current = null;
    setChatEdit(undefined);
    if (error) completion.reject(new Error(error));
    else completion.resolve(accepted);
  }, []);

  const chatNoteSaves = useRef(new Map<string, Promise<ChatNoteReceipt>>());
  const chatNoteEdits = useRef(new Map<string, { spaceId: string; controller: AbortController; promise: Promise<ChatEditProposal> }>());
  const linkedArticleRequests = useRef(new LinkedArticleRequestRegistry());
  const wikiEnrichmentRequests = useRef(new Set<string>());
  const dictationSessions = useRef(new Map<string, { spaceId: string; noteId: string; settings: Settings; referenceDate: string; nameSpellings?: string }>());
  const [dictationOwner, setDictationOwner] = useState<{ spaceId: string; noteId: string; sessionId: string; active: boolean }>();
  const overviewRequests = useRef(new Map<string, string>());
  const overviewWaiting = useRef(new Map<string, object>());
  const overviewTimers = useRef(new Map<string, number>());
  const overviewWritingIdle = useRef<WritingIdleGate | null>(null);
  const [overviewDigestCache] = useState(() => new SpaceNoteDigestCache());
  const assistantOverviewVersions = useRef(new Map<string, string>());
  const refreshSpaceOverviewRef = useRef<
    (spaceId: string, manual?: boolean) => Promise<void>
  >(async () => undefined);
  const snapshotBeforeImport = useRef<AppSnapshot | null>(null);
  const workspaceContentRef = useRef<HTMLElement | null>(null);
  const historyRef = useRef<NavigationEntry[]>(history);
  const historyIndexRef = useRef(0);
  const pendingScrollRestore = useRef<{
    route: NavigationRoute;
    position: ScrollPosition;
  } | null>(null);
  const screenRef = useRef(screen);
  const snapshotRef = useRef(snapshot);
  const vaultRef = useRef(vault);
  const persistenceEnabledRef = useRef(persistenceEnabled);
  snapshotRef.current = snapshot;
  vaultRef.current = vault;
  persistenceEnabledRef.current = persistenceEnabled;
  historyRef.current = history;
  historyIndexRef.current = historyIndex;
  screenRef.current = screen;

  const replaceHistory = useCallback(
    (entries: NavigationEntry[], index: number) => {
      historyRef.current = entries;
      historyIndexRef.current = index;
      setHistory(entries);
      setHistoryIndex(index);
    },
    [],
  );

  const activeNote = useMemo(
    () =>
      writingWindow ? windowLaunchNote(vault, windowLaunch)
        : snapshot.notes.find((note) => note.id === snapshot.activeNoteId) ?? null,
    [writingWindow, vault, windowLaunch, snapshot.activeNoteId, snapshot.notes],
  );
  externalReviewTarget.current = (writingWindow || screen === "note") && activeNote
    ? { spaceId: snapshot.workspace.id, noteId: activeNote.id, ready: !flowActive }
    : null;
  const externalReviewsEnabled = snapshot.settings.assistantAccess.enabled && snapshot.settings.assistantAccess.allowWrites &&
    snapshot.settings.assistantAccess.spaceIds.includes(snapshot.workspace.id);
  const externalReviewsEnabledRef = useRef(externalReviewsEnabled);
  externalReviewsEnabledRef.current = externalReviewsEnabled;
  const externalEditorActionsEnabledRef = useRef(false);
  externalEditorActionsEnabledRef.current = externalReviewsEnabled && snapshot.settings.assistantAccess.allowAI;
  const editorContextEnabledRef = useRef(false);
  editorContextEnabledRef.current = snapshot.settings.assistantAccess.enabled &&
    snapshot.settings.assistantAccess.spaceIds.includes(snapshot.workspace.id);
  const selectedSource = useMemo(
    () =>
      snapshot.sources.find((source) => source.id === selectedSourceId) ?? null,
    [selectedSourceId, snapshot.sources],
  );
  const connectionConcept = useMemo(
    () =>
      snapshot.concepts.find(
        (concept) => concept.id === connectionConceptId,
      ) ?? null,
    [connectionConceptId, snapshot.concepts],
  );
  const connectionReferences = useMemo(
    () =>
      connectionConcept
        ? getConceptReferences(connectionConcept.id, snapshot)
        : [],
    [connectionConcept, snapshot],
  );
  const connectionOriginNote = useMemo(
    () =>
      snapshot.notes.find((note) => note.id === connectionOriginNoteId) ?? null,
    [connectionOriginNoteId, snapshot.notes],
  );

  const spaceReturnPositions = useRef(new Map<string, NavigationEntry>());
  const previousReadingRoute = useRef<NavigationRoute | null>(null);
  useLayoutEffect(() => {
    const route = routeForScreen(screen, snapshot.activeNoteId, workTarget);
    const previous = previousReadingRoute.current;
    previousReadingRoute.current = route;
    const restoration = pendingScrollRestore.current;
    pendingScrollRestore.current = null;
    if (restoration && routesMatch(restoration.route, route)) {
      return restoreReadingPosition(
        workspaceContentRef.current,
        restoration.position,
      );
    }
    if (!previous || previous.screen !== route.screen ||
      (previous.screen === "note" && route.screen === "note" && previous.noteId !== route.noteId)) {
      resetScrollPosition(workspaceContentRef.current);
    }
  }, [screen, snapshot.activeNoteId, workTarget, snapshot.workspace.id]);

  const showToast = useCallback(
    (
      title: string,
      message: string,
      action?: ToastState["action"],
    ) => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      setToast({ id: nanoid(), title, message, action });
      toastTimer.current = window.setTimeout(() => setToast(null), 6200);
    },
    [],
  );

  // A panel or sheet that failed to render is removed rather than left broken
  // over the work beneath it, so say what happened.
  const reportSurfaceProblem = useCallback((label: string) => {
    showToast(`Orion couldn’t show ${label}`, "The rest of Orion is still working. Open it again to retry.");
  }, [showToast]);

  const scheduleSpaceOverviewRefresh = useCallback(
    (spaceId: string, delayMs = 1_400) => {
      const pending = overviewTimers.current.get(spaceId);
      if (pending !== undefined) {
        window.clearTimeout(pending);
      }
      const timer = window.setTimeout(() => {
        overviewTimers.current.delete(spaceId);
        void refreshSpaceOverviewRef.current(spaceId);
      }, delayMs);
      overviewTimers.current.set(spaceId, timer);
    },
    [],
  );

  const cancelSpaceOverviewRefresh = useCallback((spaceId: string) => {
    const pending = overviewTimers.current.get(spaceId);
    if (pending !== undefined) {
      window.clearTimeout(pending);
      overviewTimers.current.delete(spaceId);
    }
    overviewRequests.current.delete(spaceId);
    overviewWaiting.current.delete(spaceId);
    setOverviewBusySpaceIds((current) => {
      if (!current.has(spaceId)) return current;
      const next = new Set(current);
      next.delete(spaceId);
      return next;
    });
  }, []);

  const refreshSpaceOverview = useCallback(
    async (spaceId: string, manual = false) => {
      const writingIdle = overviewWritingIdle.current;
      if (!writingIdle || overviewRequests.current.has(spaceId)) return;
      if (manual) overviewWaiting.current.delete(spaceId);
      else {
        if (overviewWaiting.current.has(spaceId)) return;
        const waiting = {};
        overviewWaiting.current.set(spaceId, waiting);
        const ready = await writingIdle.wait();
        if (overviewWaiting.current.get(spaceId) !== waiting) return;
        overviewWaiting.current.delete(spaceId);
        if (!ready) return;
      }
      // An explicit refresh may have run while this automatic refresh waited.
      if (overviewRequests.current.has(spaceId)) return;
      const timer = overviewTimers.current.get(spaceId);
      if (timer !== undefined) window.clearTimeout(timer);
      overviewTimers.current.delete(spaceId);

      const requestId = `space-overview-${nanoid(10)}`;
      // Reserve before awaiting the native lease so timers cannot race a click.
      overviewRequests.current.set(spaceId, requestId);
      let ownsNativeLease = false;
      const readyToContinue = async () => {
        if (!manual && !await writingIdle.wait()) return false;
        return overviewRequests.current.get(spaceId) === requestId;
      };
      try {
        let workspace = vaultRef.current.spaces.find(
          (space) => space.workspace.id === spaceId,
        );
        if (!workspace) return;
        if (workspace.settings.includeExistingNotesInAIContext &&
          isSelectedAIConfigured(workspace.settings) && isTauriRuntime()) {
          const { invoke } = await import("@tauri-apps/api/core");
          ownsNativeLease = await invoke<boolean>("claim_space_overview", { spaceId, requestId });
          if (!ownsNativeLease || !await readyToContinue()) return;
          workspace = vaultRef.current.spaces.find((space) => space.workspace.id === spaceId);
          if (!workspace) return;
        }
        // A workflow must not trigger unreported provider work after it finishes.
        // Only hash its content when a workflow actually suppressed maintenance.
        const suppressedVersion = assistantOverviewVersions.current.get(spaceId);
        if (!manual && suppressedVersion !== undefined &&
          suppressedVersion === spaceKnowledgeFingerprint(workspace)) return;
        assistantOverviewVersions.current.delete(spaceId);

        const digests = buildSpaceNoteDigests(workspace, overviewDigestCache);
        if (!digests.length) {
          if (!workspace.spaceOverview && !workspace.spaceKnowledge) return;
          const emptyNotes = workspace.notes;
          const now = new Date().toISOString();
          setVault((current) => ({
            ...current,
            spaces: current.spaces.map((space) =>
              space.workspace.id === spaceId && space.notes === emptyNotes
                ? { ...space, spaceOverview: undefined, spaceKnowledge: undefined, updatedAt: now }
                : space,
            ),
            updatedAt: now,
          }));
          return;
        }
        const useProvider = workspace.settings.includeExistingNotesInAIContext &&
          isSelectedAIConfigured(workspace.settings);
        // Recheck at execution time, after any writing pause or earlier refresh.
        // Reuse the same digests for validation and preparation.
        const localIsCurrent = Boolean(workspace.spaceKnowledge) &&
          !workspace.spaceKnowledge?.stale && spaceKnowledgeIsCurrent(workspace, digests);
        if (!manual && localIsCurrent && (!useProvider ||
          (workspace.spaceOverview && !workspace.spaceOverview.stale &&
            workspace.spaceKnowledge?.blueprints.every(({ origin }) => origin === "provider")))) return;

        const preparedKnowledge = prepareSpaceKnowledgeIndex(workspace, new Date().toISOString(), digests);
        if (!useProvider) {
          const localKnowledge = { ...preparedKnowledge, stale: false };
          setVault((current) => {
            const currentSpace = current.spaces.find((space) => space.workspace.id === spaceId);
            if (currentSpace !== workspace) return current;
            const now = new Date().toISOString();
            return {
              ...current,
              spaces: current.spaces.map((space) => space === workspace
                ? { ...space, spaceKnowledge: localKnowledge, updatedAt: now } : space),
              updatedAt: now,
            };
          });
          if (manual) {
            showToast(
              "Local Space overview",
              workspace.settings.includeExistingNotesInAIContext
                ? `Add an ${selectedAIProviderName(workspace.settings)} key in Settings when you want Orion to write a richer living overview.`
                : "Existing-note AI context is off. Orion refreshed the private local Space index without sending note-derived material to a provider.",
            );
          }
          return;
        }

        const fingerprint = spaceKnowledgeFingerprint(workspace);
        setOverviewBusySpaceIds((current) => new Set(current).add(spaceId));
        setOverviewErrors((current) => {
          const next = new Map(current);
          next.delete(spaceId);
          return next;
        });
        let knowledge = preparedKnowledge;
        for (const blueprint of pendingSpaceBlueprints(knowledge)) {
          const clusterResult = await organizeWithAI(
            buildSpaceBlueprintRequest(workspace, knowledge, blueprint.id),
          );
          // Provider responses can arrive during a sentence. Defer their
          // validation, reconciliation and follow-on requests until writing rests.
          if (!await readyToContinue()) return;
          const liveSpace = vaultRef.current.spaces.find((space) => space.workspace.id === spaceId);
          if (!liveSpace || spaceKnowledgeFingerprint(liveSpace) !== fingerprint) {
            scheduleSpaceOverviewRefresh(spaceId, 900);
            return;
          }
          knowledge = applySpaceBlueprintResult(knowledge, blueprint.id, clusterResult, new Date().toISOString(), workspace.nameSpellings);
        }
        const result = await organizeWithAI(buildSpaceRootRequest(workspace, knowledge));
        if (!await readyToContinue()) return;
        const liveSpace = vaultRef.current.spaces.find((space) => space.workspace.id === spaceId);
        if (!liveSpace || spaceKnowledgeFingerprint(liveSpace) !== fingerprint) {
          scheduleSpaceOverviewRefresh(spaceId, 900);
          return;
        }

        const now = new Date().toISOString();
        const overview = applySpaceOverviewResult(liveSpace, result, now);
        const completedKnowledge = applySpaceRootResult(knowledge, result, now, liveSpace.nameSpellings);
        setVault((current) => {
          const currentSpace = current.spaces.find((space) => space.workspace.id === spaceId);
          if (!currentSpace || (currentSpace !== liveSpace &&
            spaceKnowledgeFingerprint(currentSpace) !== fingerprint)) return current;
          return {
            ...current,
            spaces: current.spaces.map((space) => space.workspace.id === spaceId
              ? { ...space, spaceOverview: overview, spaceKnowledge: completedKnowledge, updatedAt: now }
              : space),
            updatedAt: now,
          };
        });
      } catch (error) {
        if (overviewRequests.current.get(spaceId) !== requestId) return;
        const message = error instanceof Error ? error.message : String(error);
        setOverviewErrors((current) => new Map(current).set(spaceId, message));
      } finally {
        if (ownsNativeLease) {
          void import("@tauri-apps/api/core").then(({ invoke }) =>
            invoke("release_space_overview", { spaceId, requestId }),
          ).catch(console.error);
        }
        if (overviewRequests.current.get(spaceId) === requestId) {
          overviewRequests.current.delete(spaceId);
          setOverviewBusySpaceIds((current) => {
            if (!current.has(spaceId)) return current;
            const next = new Set(current);
            next.delete(spaceId);
            return next;
          });
        }
      }
    },
    [overviewDigestCache, scheduleSpaceOverviewRefresh, showToast],
  );
  refreshSpaceOverviewRef.current = refreshSpaceOverview;

  useEffect(() => {
    const writingIdle = new WritingIdleGate();
    overviewWritingIdle.current = writingIdle;
    return () => {
      writingIdle.dispose();
      for (const timer of overviewTimers.current.values()) window.clearTimeout(timer);
      overviewTimers.current.clear();
      overviewRequests.current.clear();
      overviewWaiting.current.clear();
    };
  }, []);

  useEffect(() => {
    if (!hydrated || (!snapshot.notes.length && !snapshot.spaceKnowledge && !snapshot.spaceOverview)) return;
    // Content validation belongs to the deferred refresh, never a render effect
    // that autosave publications or navigation can run while the user is typing.
    scheduleSpaceOverviewRefresh(snapshot.workspace.id, 1_800);
  }, [
    hydrated,
    scheduleSpaceOverviewRefresh,
    snapshot.notes.length,
    snapshot.settings.anthropicApiKeyConfigured,
    snapshot.settings.apiKeyConfigured,
    snapshot.settings.chatgptConfigured,
    snapshot.settings.chatgptAccountId,
    snapshot.settings.includeExistingNotesInAIContext,
    snapshot.settings.model,
    snapshot.nameSpellings,
    snapshot.spaceKnowledge,
    snapshot.spaceOverview,
    snapshot.workspace.id,
  ]);

  const persistLatestVault = useCallback(async () => {
    const before = vaultRef.current;
    const departures = [...emptyNoteDepartures.current];
    try {
      const saved = await persistWindowVault(persistedVault.current, before, {
        load: loadSnapshot, save: saveSnapshot,
      }, conflictResolution.current, departures.length ? () => departures
        .filter(([key, departure]) => emptyNoteDepartures.current.get(key) === departure)
        .map(([, departure]) => departure) : undefined);
      for (const [key, departure] of departures) {
        if (emptyNoteDepartures.current.get(key) === departure) emptyNoteDepartures.current.delete(key);
      }
      recordPersistedVault(saved);
      persistedVaultUpdatedAt.current = saved.updatedAt;
      conflictResolution.current = undefined;
      setSaveConflict(null);
      setAutosaveError(null);
      const live = vaultRef.current;
      const merged = mergeWindowVault(before, live, saved, "local");
      const reconciled = publishWindowVault(live, merged);
      if (live === before) skipAutosaveVault.current = reconciled;
      const active = activeSpace(reconciled);
      const discarded = new Set(departures.map(([, departure]) => departure)
        .filter(({ spaceId, noteId }) => spaceId === active.workspace.id && !active.notes.some((note) => note.id === noteId))
        .map(({ noteId }) => noteId));
      if (discarded.size) {
        const entries = historyRef.current;
        const keep = (entry: NavigationEntry) => entry.route.screen !== "note" || !discarded.has(entry.route.noteId);
        const remaining = entries.filter(keep);
        const index = entries.slice(0, historyIndexRef.current + 1).filter(keep).length - 1;
        replaceHistory(remaining.length ? remaining : [createNavigationEntry({ screen: "home" })], Math.max(0, index));
      }
      flushSync(() => { vaultRef.current = reconciled; setVault(reconciled); });
      return { published: reconciled, settled: live === before };
    } catch (error) {
      if (error instanceof WindowVaultConflict) setSaveConflict(error);
      throw error;
    }
  }, [replaceHistory]);

  const queueSnapshotSave = useCallback((_nextVault: OrionVault) => {
    pendingSaveCount.current += 1;
    const queued = saveQueue.current
      .catch(() => undefined)
      .then(async () => {
        // Coalesce at execution time so a queued autosave cannot undo a workflow commit.
        return persistLatestVault();
      })
      .finally(() => {
        pendingSaveCount.current = Math.max(0, pendingSaveCount.current - 1);
      });
    saveQueue.current = queued.then(() => undefined, () => undefined);
    return queued;
  }, [persistLatestVault]);

  const reportBackgroundSaveFailure = useCallback((error: unknown) => {
    // A merge conflict is already shown with the choices needed to resolve it.
    if (error instanceof WindowVaultConflict) return;
    setAutosaveError(error instanceof Error ? error.message : String(error));
  }, []);

  const saveInBackground = useCallback(async () => {
    if (saveTimer.current !== null) {
      window.clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    autosaveDirtySince.current = null;
    await queueSnapshotSave(vaultRef.current).catch(reportBackgroundSaveFailure);
  }, [queueSnapshotSave, reportBackgroundSaveFailure]);

  const retryAutosave = useCallback(async () => {
    if (closingRef.current || !persistenceEnabledRef.current) return;
    setRetryingAutosave(true);
    try {
      await saveInBackground();
    } finally {
      setRetryingAutosave(false);
    }
  }, [saveInBackground]);

  const prepareVoiceConnection = useCallback<PrepareVoiceConnection>(async (request, signal) => {
    // Start can arrive through SpaceVoice's effect as well as a direct click.
    // Leave that React commit before flushing any queued settings update.
    await Promise.resolve();
    const checkCurrent = () => {
      if (signal.aborted) throw new DOMException("Voice was stopped.", "AbortError");
      if (closingRef.current || !persistenceEnabledRef.current) throw new Error("Save your library before starting voice.");
      const current = vaultRef.current;
      const visibleSpaceId = writingWindow ? windowLaunch.spaceId : current.activeSpaceId;
      if (visibleSpaceId !== request.spaceId) throw new Error("The voice Space changed. Start voice again in the current Space.");
      const matches = current.spaces.filter(space => space.workspace.id === request.spaceId);
      if (matches.length !== 1 || normalizeLiveVoiceProvider(matches[0].settings.liveVoiceProvider) !== request.provider ||
          request.provider === "elevenlabs" && (matches[0].settings.elevenLabsVoiceId ?? "") !== (request.voiceId ?? "")) {
        throw new Error("The conversation provider or voice changed. Start voice again with your current choice.");
      }
    };
    if (signal.aborted) throw new DOMException("Voice was stopped.", "AbortError");
    flushSync(() => setVault(current => { vaultRef.current = current; return current; }));
    checkCurrent();
    if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
    autosaveDirtySince.current = null;
    // Await the actual rejecting save result, not the queue tail that swallows
    // errors to let later saves proceed. Coalescing captures current settings.
    try {
      await queueSnapshotSave(vaultRef.current);
    } catch (error) {
      // Stop suppresses stale transport errors, but a failed library save still
      // needs the ordinary global notice. Active calls show the error themselves.
      if (signal.aborted) reportBackgroundSaveFailure(error);
      throw error;
    }
    flushSync(() => setVault(current => { vaultRef.current = current; return current; }));
    checkCurrent();
    // A published merge may include later unsaved changes. Only persistedVault
    // proves that native startup will see this exact provider and voice.
    const saved = persistedVault.current?.spaces.filter(space => space.workspace.id === request.spaceId) ?? [];
    if (saved.length !== 1 || normalizeLiveVoiceProvider(saved[0].settings.liveVoiceProvider) !== request.provider ||
        request.provider === "elevenlabs" && (saved[0].settings.elevenLabsVoiceId ?? "") !== (request.voiceId ?? "")) {
      throw new Error("Your voice choice could not be saved. Check the save status before starting voice again.");
    }
  }, [queueSnapshotSave, reportBackgroundSaveFailure, writingWindow, windowLaunch.spaceId]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || !isTauriRuntime()) return;
    const serialize = <T,>(work: () => Promise<T>): Promise<T> => {
      pendingSaveCount.current += 1;
      const queued = saveQueue.current.catch(() => undefined).then(work).finally(() => {
        pendingSaveCount.current = Math.max(0, pendingSaveCount.current - 1);
      });
      saveQueue.current = queued.then(() => undefined, () => undefined);
      return queued;
    };
    return startAssistantExecutor({
      getSpace: (spaceId) => vaultRef.current.spaces.find((space) => space.workspace.id === spaceId),
      onActivity: setAssistantJobs,
      onComplete: () => undefined,
      prepareSpace: (spaceId) => serialize(async () => {
        if (closingRef.current) throw new Error("Orion is closing.");
        if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
        await persistLatestVault();
        const current = vaultRef.current;
        const snapshot = current.spaces.find((space) => space.workspace.id === spaceId);
        if (!snapshot) throw new Error("This Space no longer exists.");
        return { snapshot, revision: persistedVaultUpdatedAt.current! };
      }),
      commit: (claim, sessionId, base, generated, result) => serialize(async () => {
        if (closingRef.current) throw new Error("Orion is closing.");
        if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
        await persistLatestVault();
        const before = vaultRef.current;
        const proposed = composeWorkflowVault(before, base, generated);
        // The native host compares this with the file on disk, so it must be in the on-disk form.
        await invokeNative("assistant_commit_vault", { jobId: claim.id, sessionId, vault: await externalizeVaultForDisk(proposed), expectedUpdatedAt: persistedVaultUpdatedAt.current, result });
        persistedVaultUpdatedAt.current = proposed.updatedAt;
        recordPersistedVault(proposed);
        cancelSpaceOverviewRefresh(base.workspace.id);
        assistantOverviewVersions.current.set(base.workspace.id, spaceKnowledgeFingerprint(generated));
        flushSync(() => setVault((current) => {
          const merged = rebaseCommittedWorkflow(before, proposed, current, base.workspace.id);
          vaultRef.current = merged;
          if (merged === proposed) skipAutosaveVault.current = merged;
          return merged;
        }));
      }),
    });
  }, [hydrated, persistenceEnabled, cancelSpaceOverviewRefresh, persistLatestVault]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || !isTauriRuntime()) return;
    const context = startEditorContextMailbox({
      getCurrent: () => {
        const target = externalReviewTarget.current, reader = editorContextReader.current;
        if (!target || !reader || reader.noteId !== target.noteId || closingRef.current || !editorContextEnabledRef.current) return null;
        const document = reader.read();
        if (document.note.id !== target.noteId || document.snapshot.spaceId !== target.spaceId) return null;
        if (!target.ready || chatEditRef.current) {
          const reason = !target.ready ? "flow" : "preview";
          if (blockedEditorContext.current?.source !== document.snapshot || blockedEditorContext.current.reason !== reason) {
            blockedEditorContext.current = { source: document.snapshot, reason, snapshot: { state: "unavailable",
              spaceId: target.spaceId, noteId: target.noteId, documentVersion: document.snapshot.documentVersion, reason } };
          }
          return { ...document, spaceId: target.spaceId, snapshot: blockedEditorContext.current.snapshot };
        }
        return { ...document, spaceId: target.spaceId };
      },
    });
    return () => context.dispose();
  }, [hydrated, persistenceEnabled]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || !isTauriRuntime()) return;
    const reviews = startExternalEditReviews({
      getTarget: () => {
        const target = externalReviewTarget.current;
        if (!target || closingRef.current || !externalReviewsEnabledRef.current) return null;
        return { ...target, ready: target.ready && !chatEditRef.current && !chatEditCompletion.current && !externalEditorActions.current?.busy() &&
          reviewReadiness.current?.noteId === target.noteId && Boolean(reviewReadiness.current.ready()) };
      },
      getSpace: (spaceId) => vaultRef.current.spaces.find(space => space.workspace.id === spaceId),
      flush: async () => {
        if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
        await queueSnapshotSave(vaultRef.current);
      },
      present: (application) => { chatEditRef.current = application; setChatEdit(application); },
      close: (id) => {
        if (chatEditRef.current?.id === id) chatEditRef.current = undefined;
        setChatEdit(current => current?.id === id ? undefined : current);
      },
      getAcceptedBody: (delivery) => {
        const note = vaultRef.current.spaces.find(space => space.workspace.id === delivery.spaceId)?.notes.find(note => note.id === delivery.noteId);
        if (!note) throw new Error("The accepted note is no longer available. Its edit was not confirmed saved.");
        return note.body;
      },
      onError: (message, accepted) => showToast(accepted ? "Changes accepted, save not confirmed" : "Edit review stopped",
        accepted ? `${message} Your local edit remains available; check the save status before closing.` : message),
    });
    externalEditReviews.current = reviews;
    return () => { reviews.dispose(); if (externalEditReviews.current === reviews) externalEditReviews.current = null; };
  }, [hydrated, persistenceEnabled, queueSnapshotSave, showToast]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || !isTauriRuntime()) return;
    const mailbox = startEditorActionMailbox({
      getCurrent: () => {
        const target = externalReviewTarget.current, current = editorActionHost.current;
        if (!target || !current || current.noteId !== target.noteId || closingRef.current || !externalEditorActionsEnabledRef.current) return null;
        const baseNote = persistedVault.current?.spaces.find(space => space.workspace.id === target.spaceId)?.notes.find(note => note.id === target.noteId);
        if (!baseNote) return null;
        return { spaceId: target.spaceId, noteId: target.noteId, editor: current.host, baseNote,
          ready: target.ready && !chatEditRef.current && !chatEditCompletion.current && !externalEditReviews.current?.busy() };
      },
      flushAccepted: async (spaceId, noteId, body) => {
        // The editor has already emitted the normal authored update. Settle it;
        // never write the receipt body back as a second application transaction.
        flushSync(() => setVault(current => { vaultRef.current = current; return current; }));
        const note = vaultRef.current.spaces.find(space => space.workspace.id === spaceId)?.notes.find(note => note.id === noteId);
        if (!note || note.body !== body) throw new Error("The note changed after acceptance. Check its save status; the accepted edit remains local.");
        if (saveTimer.current !== null) { window.clearTimeout(saveTimer.current); saveTimer.current = null; }
        await queueSnapshotSave(vaultRef.current);
      },
      onError: (message, accepted) => showToast(accepted ? "Changes accepted, save not confirmed" : "Editor action stopped", message),
    });
    externalEditorActions.current = mailbox;
    return () => { mailbox.dispose(); if (externalEditorActions.current === mailbox) externalEditorActions.current = null; };
  }, [hydrated, persistenceEnabled, queueSnapshotSave, showToast]);

  const closeConnections = useCallback(() => {
    setConnectionConceptId(null);
    setConnectionOriginNoteId(null);
  }, []);

  const displayPortableFile = useCallback((base: OrionVault, opened: OpenedPortableFile, startup = false) => {
    const { vault: nextVault, spaceId, noteId, reused } = importPortableCollection(base, opened.file, opened.collectionHash, opened.imageUrls);
    const noteCount = opened.file.collection.notes.length;
    const route: NavigationRoute = noteId ? { screen: "note", noteId } : { screen: "home" };
    // Publish the Space and its entry route together. Mounting Home in between
    // indexes the collection and leaves the document hidden behind the export sheet.
    if (!reused) skipAutosaveVault.current = nextVault;
    flushSync(() => {
      vaultRef.current = nextVault;
      setVault(nextVault);
      setScreen(route.screen);
      setWorkTarget({});
      setSelectedSourceId(null);
      closeConnections();
      setContextOpen(false);
      setExportOpen(false);
      setImportOpen(false);
      setCommandOpen(false);
      pendingScrollRestore.current = { route, position: { scrollTop: 0, scrollLeft: 0 } };
      replaceHistory([createNavigationEntry(route)], 0);
      if (startup) {
        setPersistenceEnabled(true);
        setHydrated(true);
      }
    });
    if (reused) {
      showToast("Collection opened", noteId ? "Your local edits were kept." : "This note was deleted locally. Your collection and edits were kept.");
      return;
    }
    // Confirm a new import through the normal guarded save queue. The reader
    // can already use the note, and a slow save cannot navigate them back.
    const save = () => {
      void queueSnapshotSave(vaultRef.current).then(() => {
        if (vaultRef.current.activeSpaceId === spaceId && snapshotRef.current.activeNoteId === noteId) {
          showToast("Collection imported", `Saved ${noteCount} ${noteCount === 1 ? "note" : "notes"} in this Space.`);
        }
      }).catch(error => showToast("Collection needs saving", error instanceof Error ? error.message : String(error), { label: "Retry save", run: save }));
    };
    save();
  }, [closeConnections, queueSnapshotSave, replaceHistory, showToast]);

  useEffect(() => {
    let cancelled = false;
    setHydrated(false);
    setPersistenceEnabled(false);
    setVaultLoadError(null);
    loadSnapshot()
      .then(async (saved) => {
        if (cancelled) return;
        persistedVaultUpdatedAt.current = saved?.updatedAt ?? null;
        recordPersistedVault(saved);
        const baseVault = saved ?? createEmptyVault();
        const spaces = baseVault.spaces.map((savedSpace) => {
          const base = isRetiredStarterVault(savedSpace)
            ? {
                ...createEmptySnapshot(
                  savedSpace.workspace.name,
                  new Date().toISOString(),
                  savedSpace.workspace.id,
                ),
                settings: { ...savedSpace.settings },
              }
            : savedSpace;
          const reconciled = reconcileSnapshotConceptVocabulary(base);
          return {
            ...reconciled,
            studio: normalizeStudio(base.studio),
            settings: {
              ...defaultSettings,
              ...base.settings,
              // The desktop app deliberately trusts this non-secret status
              // flag at launch. Reading the API key itself here makes macOS
              // show a Keychain password prompt before the user invokes any
              // AI feature, especially when upgrading from an ad-hoc build.
              apiKeyConfigured: isTauriRuntime()
                ? base.settings.apiKeyConfigured
                : false,
              chatgptConfigured: isTauriRuntime() && base.settings.chatgptConfigured === true,
              chatgptAccountId: isTauriRuntime() ? (base.settings.chatgptAccountId ?? "") : "",
              anthropicApiKeyConfigured: isTauriRuntime()
                ? (base.settings.anthropicApiKeyConfigured ?? false)
                : false,
              elevenLabsApiKeyConfigured: isTauriRuntime()
                ? (base.settings.elevenLabsApiKeyConfigured ?? false)
                : false,
              perplexityApiKeyConfigured: isTauriRuntime() && base.settings.perplexityApiKeyConfigured === true,
              speechVoice: normalizeSpeechVoice(base.settings.speechVoice),
              liveVoiceProvider: normalizeLiveVoiceProvider(base.settings.liveVoiceProvider),
              sidebarCollapsed: base.settings.sidebarCollapsed === true,
              elevenLabsVoiceId: normalizeElevenLabsVoiceId(
                base.settings.elevenLabsVoiceId,
              ),
              elevenLabsVoices: normalizeElevenLabsVoices(
                base.settings.elevenLabsVoices,
                base.settings.elevenLabsVoiceId,
              ),
              themePreset: normalizeThemePreset(base.settings.themePreset),
              themeAccent: normalizeThemeAccent(base.settings.themeAccent),
              themeAccentCustom: normalizeThemeColor(
                base.settings.themeAccentCustom,
              ),
              themeCanvasTone: normalizeThemeCanvasTone(
                base.settings.themeCanvasTone,
              ),
              themeCanvasCustom: normalizeThemeColor(
                base.settings.themeCanvasCustom,
              ),
              themeSurfaceLift: normalizeThemeSurfaceLift(
                base.settings.themeSurfaceLift,
              ),
              themeSurfaceCustom: normalizeThemeColor(
                base.settings.themeSurfaceCustom,
              ),
              themeTextWarmth: normalizeThemeTextWarmth(
                base.settings.themeTextWarmth,
              ),
              themeContrast: normalizeThemeContrast(
                base.settings.themeContrast,
              ),
              themeSavedPalettes: normalizeSavedThemePalettes(base.settings.themeSavedPalettes),
              themeActivePaletteId: normalizeActiveThemePaletteId(base.settings.themeActivePaletteId, normalizeSavedThemePalettes(base.settings.themeSavedPalettes)),
              windowGlass: normalizeWindowGlass(base.settings.windowGlass),
              themeIcon: base.settings.themeIcon ?? defaultSettings.themeIcon,
              homeAtmosphereAppearance: base.settings.homeAtmosphereAppearance === "dark" ? "dark" as const : "theme" as const,
              homeAtmosphere: normalizeHomeAtmosphere(
                base.settings.homeAtmosphere,
              ),
              homeAtmosphereTone: normalizeHomeAtmosphereTone(
                base.settings.homeAtmosphereTone,
              ),
              homeAtmosphereCustomColor: normalizeThemeColor(
                base.settings.homeAtmosphereCustomColor,
              ),
              homeAtmosphereCustomSecondaryColor: normalizeThemeColor(
                base.settings.homeAtmosphereCustomSecondaryColor,
              ),
              homeAtmosphereMotion: normalizeHomeAtmosphereMotion(
                base.settings.homeAtmosphereMotion,
              ),
            },
          };
        });
        const nextVault = applyWindowLaunch({
          ...baseVault,
          spaces,
          activeSpaceId: spaces.some((space) => space.workspace.id === baseVault.activeSpaceId)
            ? baseVault.activeSpaceId : spaces[0].workspace.id,
        }, windowLaunch);
        if (!windowLaunch.writing && isTauriRuntime()) {
          try {
            // The vault is usable before claiming a Finder token. Invalid vaults
            // and cancelled hydration attempts leave the request in the native queue.
            const tokens = await invokeNative<string[]>("pending_orion_files");
            if (cancelled) return;
            for (const token of tokens ?? []) {
              try {
                const opened = await readPortableFile(token);
                if (cancelled) return;
                if (opened) { displayPortableFile(nextVault, opened, true); return; }
              } catch (error) {
                if (cancelled) return;
                showToast("Couldn’t open this collection", error instanceof Error ? error.message : String(error));
              }
            }
          } catch (error) {
            if (cancelled) return;
            showToast("Couldn’t open this collection", error instanceof Error ? error.message : String(error));
          }
        }
        const launchedNote = windowLaunchNote(nextVault, windowLaunch);
        const initialRoute: NavigationRoute = launchedNote
          ? { screen: "note", noteId: launchedNote.id } : { screen: "home" };
        setVault(nextVault);
        setScreen(initialRoute.screen);
        replaceHistory([createNavigationEntry(initialRoute)], 0);
        setPersistenceEnabled(true);
        setHydrated(true);
      })
      .catch((error) => {
        if (cancelled) return;
        setPersistenceEnabled(false);
        setVaultLoadError(
          error instanceof Error ? error.message : String(error),
        );
        setHydrated(true);
      });
    return () => {
      cancelled = true;
    };
  }, [loadAttempt, replaceHistory, windowLaunch, displayPortableFile, showToast]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || closing) return;
    if (skipAutosaveVault.current === vault) {
      skipAutosaveVault.current = null;
      autosaveDirtySince.current = null;
      return;
    }
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    const now = performance.now();
    autosaveDirtySince.current ??= now;
    const attemptSave = () => {
      if (saveTimer.current !== timer) return;
      if (pendingSaveCount.current > 0) {
        // Keep one pending autosave while the current write or retry settles.
        timer = window.setTimeout(attemptSave, 250);
        saveTimer.current = timer;
        return;
      }
      void saveInBackground();
    };
    let timer = window.setTimeout(attemptSave, Math.min(800, Math.max(0, 5_000 - (now - autosaveDirtySince.current))));
    saveTimer.current = timer;
    return () => {
      if (saveTimer.current === timer) {
        window.clearTimeout(timer);
        saveTimer.current = null;
      }
    };
  }, [
    hydrated,
    closing,
    persistenceEnabled,
    saveInBackground,
    vault,
  ]);

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let disposed = false, sequence = 0;
    let unlisten: (() => void) | undefined;
    void import("@tauri-apps/api/event").then(async ({ listen }) => {
      const stop = await listen("chatgpt-connection-changed", () => {
        if (disposed) return;
        // Invalidate immediately, including reauthentication of the same account,
        // before status hydration can publish a late suggestion from old access.
        invalidateChatSuggestionConnection("chatgpt");
        const request = ++sequence;
        void chatGPTCommand<ChatGPTStatus>("chatgpt_status").then(status => {
          if (disposed || request !== sequence) return;
          setVault(current => ({ ...current, spaces: current.spaces.map(space => ({ ...space,
            settings: { ...space.settings, chatgptConfigured: status.configured, chatgptAccountId: status.activeId ?? "" },
          })) }));
        }).catch(() => undefined);
      });
      if (disposed) stop(); else unlisten = stop;
    }).catch(() => undefined);
    return () => { disposed = true; unlisten?.(); };
  }, []);

  useEffect(() => {
    const cache = preparedSpeech.current;
    return () => {
      cache.clear();
      const context = speechPlaybackContext.current;
      speechPlaybackContext.current = null;
      if (context && context.state !== "closed") void context.close();
    };
  }, []);

  useEffect(() => {
    if (
      isTauriRuntime() ||
      !hydrated ||
      !persistenceEnabled
    ) {
      return undefined;
    }

    const flushBrowserVault = (event: BeforeUnloadEvent) => {
      if (vaultValuesEqual(vaultRef.current, persistedVault.current)) return;
      event.preventDefault();
      event.returnValue = "";
      void queueSnapshotSave(vaultRef.current).catch(() => undefined);
    };
    window.addEventListener("beforeunload", flushBrowserVault);
    return () => {
      window.removeEventListener("beforeunload", flushBrowserVault);
    };
  }, [hydrated, persistenceEnabled, queueSnapshotSave]);

  useEffect(() => {
    if (!hydrated || !persistenceEnabled) {
      return undefined;
    }
    let disposed = false;
    let refreshing = false;
    let retryTimer: number | undefined;
    let stopListening: (() => void) | undefined;

    const refreshExternalVault = async () => {
      if (
        disposed ||
        refreshing ||
        closingRef.current ||
        pendingSaveCount.current > 0
      ) {
        if (!disposed && !closingRef.current) {
          window.clearTimeout(retryTimer);
          retryTimer = window.setTimeout(() => void refreshExternalVault(), 250);
        }
        return;
      }
      refreshing = true;
      try {
        const baseAtRead = persistedVault.current;
        const latest = await loadSnapshot();
        if (disposed || closingRef.current || !latest) return;
        // A save can start or finish while the native read is in flight. Its
        // result belongs to the earlier base and must never be interpreted as
        // an external edit against our newer saved text. Retry after the save
        // settles, including when disk has been written but its reply is pending.
        if (pendingSaveCount.current > 0 || persistedVault.current !== baseAtRead) {
          window.clearTimeout(retryTimer);
          retryTimer = window.setTimeout(() => void refreshExternalVault(), 250);
          return;
        }
        const previousVault = vaultRef.current;
        if (latest.updatedAt !== persistedVaultUpdatedAt.current) {
          const base = persistedVault.current;
          // A prior refresh can leave this window on a different note or Space
          // than disk. That retained view alone should never trigger a write.
          const hadLocalChanges = !base || !vaultValuesEqual(previousVault, preserveWindowNavigation(base, previousVault));
          const merged = base ? mergeWindowVault(base, previousVault, latest) : preserveWindowNavigation(latest, previousVault);
          const reconciledLatest = publishWindowVault(previousVault, merged);
          const overviewSpaceIds = spacesNeedingOverviewRefresh(
            previousVault,
            reconciledLatest,
          );
          persistedVaultUpdatedAt.current = latest.updatedAt;
          recordPersistedVault(latest);
          if (!hadLocalChanges) skipAutosaveVault.current = reconciledLatest;
          vaultRef.current = reconciledLatest;
          setVault(reconciledLatest);
          for (const spaceId of overviewSpaceIds) {
            scheduleSpaceOverviewRefresh(spaceId, 800);
          }
        }
      } catch (error) {
        if (error instanceof WindowVaultConflict) setSaveConflict(error);
        // A foreground refresh is opportunistic. Normal saves and explicit
        // citation opens still surface actionable persistence errors.
      } finally {
        refreshing = false;
      }
    };

    window.addEventListener("focus", refreshExternalVault);
    document.addEventListener("visibilitychange", refreshExternalVault);
    const storageChanged = (event: StorageEvent) => {
      if (event.key === "orion:vault:v2") void refreshExternalVault();
    };
    window.addEventListener("storage", storageChanged);
    if (isTauriRuntime()) {
      void import("@tauri-apps/api/event").then(async ({ listen }) => {
        const stop = await listen("orion-vault-changed", () => void refreshExternalVault());
        if (disposed) stop(); else stopListening = stop;
      });
    }
    return () => {
      disposed = true;
      window.removeEventListener("focus", refreshExternalVault);
      document.removeEventListener("visibilitychange", refreshExternalVault);
      window.removeEventListener("storage", storageChanged);
      window.clearTimeout(retryTimer);
      stopListening?.();
    };
  }, [hydrated, persistenceEnabled, scheduleSpaceOverviewRefresh]);

  useEffect(() => {
    if (!isTauriRuntime()) return undefined;

    let disposed = false;
    let unlistenClose: (() => void) | undefined;
    let unlistenQuit: (() => void) | undefined;
    let unregisterExitGuard: (() => void) | undefined;

    let exitGuard: ReturnType<typeof createWindowExitGuard<OrionVault>> | undefined;

    void (async () => {
      const [{ invoke }, { listen }, { getCurrentWindow }] = await Promise.all([
        import("@tauri-apps/api/core"),
        import("@tauri-apps/api/event"),
        import("@tauri-apps/api/window"),
      ]);
      if (disposed) return;

      exitGuard = createWindowExitGuard({
        read: () => {
          // Include async AI/import results queued in React before acknowledging
          // either save round, even though ordinary autosave is paused by the veil.
          flushSync(() => setVault((current) => { vaultRef.current = current; return current; }));
          return vaultRef.current;
        },
        save: queueSnapshotSave,
        canSave: () => persistenceEnabledRef.current,
        lock: () => {
          closingRef.current = true;
          setClosing(true);
          if (saveTimer.current) {
            window.clearTimeout(saveTimer.current);
            saveTimer.current = null;
          }
        },
        unlock: () => { closingRef.current = false; setClosing(false); },
        complete: (attempt) => attempt === null
          ? invoke("close_orion_window")
          : invoke("complete_app_exit", { attempt }),
        cancel: (attempt) => invoke("cancel_app_exit", { attempt }),
        onError: (error, stage, attempt) => showToast(
          stage === "save" ? "Quit paused — vault not saved" : attempt === null ? "Close paused" : "Quit paused",
          error instanceof Error ? error.message : String(error),
        ),
      });
      const appWindow = getCurrentWindow();
      const stopClose = await appWindow.onCloseRequested(async (event) => {
        event.preventDefault();
        await exitGuard?.close();
      });
      const stopQuit = await listen<number>(
        "orion-quit-requested",
        async (event) => { await exitGuard?.quit(event.payload); },
      );
      const stopQuitCancelled = await listen("orion-quit-cancelled", () => {
        exitGuard?.cancelled();
      });

      if (disposed) {
        stopClose();
        stopQuit();
        stopQuitCancelled();
      } else {
        unlistenClose = stopClose;
        unlistenQuit = () => { stopQuit(); stopQuitCancelled(); };
        await invoke("set_exit_guard_ready", { ready: true });
        unregisterExitGuard = () => {
          void invoke("set_exit_guard_ready", { ready: false });
        };
      }
    })().catch((error) => {
      closingRef.current = false;
      setClosing(false);
      showToast(
        "Quit protection unavailable",
        error instanceof Error ? error.message : String(error),
      );
    });

    return () => {
      disposed = true;
      exitGuard?.dispose();
      unregisterExitGuard?.();
      unlistenClose?.();
      unlistenQuit?.();
    };
  }, [queueSnapshotSave, showToast]);

  const rememberCurrentSpace = useCallback(() => {
    const leaving = snapshotRef.current;
    spaceReturnPositions.current.set(leaving.workspace.id, createNavigationEntry(
      routeForScreen(screen, leaving.activeNoteId),
      readScrollPosition(workspaceContentRef.current),
    ));
  }, [screen]);

  const resetSpaceNavigation = useCallback(
    (entry = createNavigationEntry({ screen: "home" })) => {
      setWorkTarget({});
      pendingScrollRestore.current = { route: entry.route, position: entry };
      setScreen(entry.route.screen);
      setCommandOpen(false);
      setImportOpen(false);
      setSelectedSourceId(null);
      setContextOpen(false);
      closeConnections();
      snapshotBeforeImport.current = null;
      replaceHistory([entry], 0);
    },
    [closeConnections, replaceHistory],
  );

  const switchSpace = useCallback(
    (spaceId: string) => {
      const target = vaultRef.current.spaces.find(
        (space) => space.workspace.id === spaceId,
      );
      if (!target || spaceId === vaultRef.current.activeSpaceId) {
        return;
      }
      rememberCurrentSpace();
      let remembered = spaceReturnPositions.current.get(spaceId);
      const noteId = remembered?.route.screen === "note" ? remembered.route.noteId : undefined;
      if (noteId && !target.notes.some(note => note.id === noteId)) remembered = undefined;
      if (remembered?.route.screen === "contacts" && !target.notes.some(isContactNote)) remembered = undefined;
      setVault((current) => ({
        ...current,
        activeSpaceId: spaceId,
        spaces: remembered && noteId ? current.spaces.map(space =>
          space.workspace.id === spaceId ? { ...space, activeNoteId: noteId } : space,
        ) : current.spaces,
        updatedAt: new Date().toISOString(),
      }));
      resetSpaceNavigation(remembered);
      showToast(
        target.workspace.name,
        "Space switched. Its links and concepts stay independent.",
      );
    },
    [rememberCurrentSpace, resetSpaceNavigation, showToast],
  );

  const createSpace = useCallback(
    (name: string) => {
      const normalizedName = name.trim().replace(/\s+/g, " ");
      if (
        !normalizedName ||
        vaultRef.current.spaces.some(
          (space) =>
            space.workspace.name.toLocaleLowerCase() ===
            normalizedName.toLocaleLowerCase(),
        )
      ) {
        return;
      }
      const now = new Date().toISOString();
      const space = createEmptySnapshot(
        normalizedName,
        now,
        `space-${nanoid(10)}`,
      );
      space.settings = { ...snapshotRef.current.settings };
      rememberCurrentSpace();
      setVault((current) => ({
        ...current,
        spaces: [...current.spaces, space],
        activeSpaceId: space.workspace.id,
        updatedAt: now,
      }));
      resetSpaceNavigation();
      showToast(
        "Blank space created",
        `${normalizedName} is completely separate from your other projects.`,
      );
    },
    [rememberCurrentSpace, resetSpaceNavigation, showToast],
  );

  const renameSpace = useCallback(
    (spaceId: string, name: string, expectedName: string): boolean => {
      const now = new Date().toISOString();
      const result = renameSpaceInVault(vaultRef.current, spaceId, name, now, expectedName);
      if (result.error) {
        showToast("Space not renamed", result.error);
        return false;
      }
      setVault((current) => renameSpaceInVault(current, spaceId, name, now, expectedName).vault);
      return true;
    },
    [showToast],
  );

  const deleteSpace = useCallback(
    (spaceId: string): boolean => {
      const currentVault = vaultRef.current;
      const space = currentVault.spaces.find(
        (candidate) => candidate.workspace.id === spaceId,
      );
      if (!space) return false;
      if (currentVault.spaces.length <= 1) {
        showToast(
          "Keep one Space",
          "Create another Space before deleting Orion's final one.",
        );
        return false;
      }
      if (
        !window.confirm(
          `Delete “${space.workspace.name}” and its ${space.notes.length} ${space.notes.length === 1 ? "note" : "notes"}, ${space.sources.length} ${space.sources.length === 1 ? "source" : "sources"}, concepts, links, tasks, and Chat? This cannot be undone.`,
        )
      ) {
        return false;
      }

      const now = new Date().toISOString();
      const deletion = deleteSpaceFromVault(currentVault, spaceId, now);
      if (!deletion.deleted) return false;
      spaceReturnPositions.current.delete(spaceId);
      const nextSpace = deletion.vault.spaces.find(
        (candidate) =>
          candidate.workspace.id === deletion.nextActiveSpaceId,
      );

      chatRequests.current.invalidate(spaceId);
      chatControllers.current.get(spaceId)?.abort();
      setChatBusySpaceIds((current) => {
        if (!current.has(spaceId)) return current;
        const next = new Set(current);
        next.delete(spaceId);
        return next;
      });
      cancelSpaceOverviewRefresh(spaceId);
      setOverviewErrors((current) => {
        if (!current.has(spaceId)) return current;
        const next = new Map(current);
        next.delete(spaceId);
        return next;
      });
      for (const requestKey of wikiEnrichmentRequests.current) {
        if (requestKey.startsWith(`${spaceId}:`)) {
          wikiEnrichmentRequests.current.delete(requestKey);
        }
      }
      setLinkedArticleJobs((current) => {
        for (const job of current) {
          if (job.workspaceId === spaceId) {
            linkedArticleRequests.current.cancel(
              `${job.workspaceId}:${job.noteId}`,
            );
          }
        }
        return current.filter((job) => job.workspaceId !== spaceId);
      });
      setVault((current) => deleteSpaceFromVault(current, spaceId, now).vault);

      if (deletion.activeSpaceChanged) {
        resetSpaceNavigation();
      }
      showToast(
        "Space deleted",
        deletion.activeSpaceChanged && nextSpace
          ? `“${space.workspace.name}” was removed. ${nextSpace.workspace.name} is now open.`
          : `“${space.workspace.name}” was removed.`,
      );
      return true;
    },
    [
      cancelSpaceOverviewRefresh,
      resetSpaceNavigation,
      showToast,
    ],
  );

  const openConnections = useCallback(
    (conceptId: string, originNoteId: string | null = null) => {
      setConnectionConceptId(conceptId);
      setConnectionOriginNoteId(originNoteId);
      setContextOpen(false);
    },
    [],
  );

  const showNoteInLibrary = useCallback((spaceId: string, noteId: string, passages?: ExcerptLocator[], target:WorkTarget={}) => {
    if (closingRef.current || !persistenceEnabledRef.current) return;
    const previewWindow = isTauriRuntime() ? null : window.open("about:blank", "_blank");
    void queueSnapshotSave(vaultRef.current).then(async () => {
      if (isTauriRuntime()) {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("show_note_in_library", { spaceId, noteId, passages, ticketId:target.ticketId,boardId:target.boardId });
      } else if (previewWindow) {
        previewWindow.location.replace(documentWindowUrl(window.location.href, spaceId, noteId));
      } else {
        throw new Error("Allow pop-up windows to open this note in Orion.");
      }
    }).catch((error) => {
      previewWindow?.close();
      showToast("Couldn’t open this note", error instanceof Error ? error.message : String(error));
    });
  }, [queueSnapshotSave, showToast]);

  const openNote = useCallback(
    (
      noteId: string,
      trackHistory = true,
      preserveConnections = false,
      restorePosition?: ScrollPosition,
      target: WorkTarget = {},
    ) => {
      if (writingWindow) {
        if (noteId !== windowLaunch.noteId && windowLaunch.spaceId) {
          showNoteInLibrary(windowLaunch.spaceId, noteId, consumeNoteExcerptNavigation(noteId)?.passages,target);
          setWorkTarget({});
        }else {setWorkTarget(target);resetScrollPosition(workspaceContentRef.current);}
        return;
      }
      const now = new Date().toISOString();
      const route: NavigationRoute = { screen: "note", noteId, ...target };
      setWorkTarget(target);
      pendingScrollRestore.current = { route, position: restorePosition ?? {scrollTop:0,scrollLeft:0} };
      setSnapshot((current) => ({
        ...current,
        notes: current.notes.map((note) =>
          note.id === noteId ? { ...note, lastOpenedAt: now } : note,
        ),
        activeNoteId: noteId,
        updatedAt: now,
      }));
      setScreen("note");
      setSelectedSourceId(null);
      if (!preserveConnections) {
        closeConnections();
        setContextOpen(false);
      }
      if (trackHistory) {
        const next = pushNavigationHistory(
          historyRef.current,
          historyIndexRef.current,
          route,
          readScrollPosition(workspaceContentRef.current),
        );
        replaceHistory(next.entries, next.index);
      }
    },
    [closeConnections, replaceHistory, writingWindow, windowLaunch, showNoteInLibrary],
  );

  const openTicketReference = useCallback((ticketId:string) => {
    const current=snapshotRef.current;
    if(collectWork(current.notes).tickets.filter(t=>t.durable&&t.id===ticketId).length!==1){showToast('Ticket unavailable','Its identity is missing or duplicated in this Space.');return;}
    const target={ticketId};setWorkTarget(target);
    const next=pushNavigationHistory(historyRef.current,historyIndexRef.current,routeForScreen(screen,current.activeNoteId,target),readScrollPosition(workspaceContentRef.current));
    replaceHistory(next.entries,next.index);
  },[screen,replaceHistory,showToast]);
  const openBoardReference = useCallback((boardId:string) => {
    const boards=collectWork(snapshotRef.current.notes).boards.filter(board=>board.id===boardId);
    if(boards.length!==1){showToast('Board unavailable','Its identity is missing or duplicated in this Space.');return;}
    openNote(boards[0].noteId,true,false,undefined,{boardId});
  },[openNote,showToast]);
  const changeTicketPrefix = useCallback(async(prefix:string) => {
    flushSync(()=>setSnapshot(current=>({...current,ticketCodes:withTicketPrefix(current.ticketCodes,prefix),updatedAt:new Date().toISOString()})));
    await queueSnapshotSave(vaultRef.current);
  },[setSnapshot,queueSnapshotSave]);

  const openOrionCitation = useCallback(
    async (rawUrl: string, passages?: ExcerptLocator[]) => {
      const link = parseOrionNoteLink(rawUrl);
      if (!link) return;
      const { spaceId, noteId } = link;

      await queueSnapshotSave(vaultRef.current);
      const loaded = await loadSnapshot();
      // Typing and another autosave can finish while this read is in flight.
      // Merge against the current persisted base, never replace the live draft.
      const base = persistedVault.current;
      const latest = loaded && base && Date.parse(base.updatedAt) > Date.parse(loaded.updatedAt)
        ? base : loaded;
      let merged = latest;
      if (latest && base) {
        try {
          merged = mergeWindowVault(base, vaultRef.current, latest);
        } catch (error) {
          if (error instanceof WindowVaultConflict) setSaveConflict(error);
          throw error;
        }
      }
      const reconciledLatest = merged
        ? {
            ...merged,
            spaces: merged.spaces.map(reconcileSnapshotConceptVocabulary),
          }
        : null;
      const space = reconciledLatest?.spaces.find(
        (candidate) => candidate.workspace.id === spaceId,
      );
      const note = space?.notes.find((candidate) => candidate.id === noteId);
      if (!latest || !reconciledLatest || !space || !note) {
        showToast(
          "Note unavailable",
          "That Orion citation no longer resolves in its original Space.",
        );
        return;
      }

      const now = new Date().toISOString();
      const nextVault: OrionVault = {
        ...reconciledLatest,
        activeSpaceId: spaceId,
        spaces: reconciledLatest.spaces.map((candidate) =>
          candidate.workspace.id === spaceId
            ? {
                ...candidate,
                notes: candidate.notes.map((candidateNote) =>
                  candidateNote.id === noteId
                    ? { ...candidateNote, lastOpenedAt: now }
                    : candidateNote,
                ),
                activeNoteId: noteId,
                updatedAt: now,
              }
            : candidate,
        ),
        updatedAt: now,
      };
      persistedVaultUpdatedAt.current = latest.updatedAt;
      recordPersistedVault(latest);
      vaultRef.current = nextVault;
      if (passages?.length) requestNoteExcerptNavigation(noteId, passages);
      setVault(nextVault);
      setWorkTarget({ticketId:link.ticketId,boardId:link.boardId});
      setScreen("note");
      closeConnections();
      setSelectedSourceId(null);
      setContextOpen(false);
      replaceHistory(
        [createNavigationEntry({ screen: "note", noteId, ticketId:link.ticketId,boardId:link.boardId })],
        0,
      );
    },
    [closeConnections, replaceHistory, showToast, queueSnapshotSave],
  );

  useEffect(() => {
    if (!hydrated || !persistenceEnabled || writingWindow || !isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    void Promise.all([import("@tauri-apps/api/event"), import("@tauri-apps/api/core")])
      .then(async ([{ listen }, { invoke }]) => {
        const stop = await listen<{ spaceId: string; noteId: string; passages?: ExcerptLocator[];ticketId?:string;boardId?:string }>("orion-open-note", ({ payload }) => {
          const url = new URL("orion://open");
          url.searchParams.set("space_id", payload.spaceId);
          url.searchParams.set("note_id", payload.noteId);
          if(payload.ticketId)url.searchParams.set('ticket_id',payload.ticketId);
          if(payload.boardId)url.searchParams.set('board_id',payload.boardId);
          void openOrionCitation(url.href, payload.passages).catch((error) =>
            showToast("Couldn’t open this note", error instanceof Error ? error.message : String(error)));
        });
        if (disposed) { stop(); return; }
        unlisten = stop;
        await invoke("set_library_navigation_ready", { ready: true });
        if (disposed) await invoke("set_library_navigation_ready", { ready: false });
      }).catch((error) => showToast("Window navigation unavailable", String(error)));
    return () => {
      disposed = true;
      unlisten?.();
      void import("@tauri-apps/api/core").then(({ invoke }) =>
        invoke("set_library_navigation_ready", { ready: false })).catch(() => undefined);
    };
  }, [hydrated, persistenceEnabled, writingWindow, openOrionCitation, showToast]);

  useEffect(() => {
    if (!hydrated || writingWindow || !isTauriRuntime()) {
      return undefined;
    }
    let disposed = false;
    let stopListening: (() => void) | undefined;
    const seen = new Set<string>();
    const openUrls = (urls: readonly string[]) => {
      for (const url of urls) {
        if (seen.has(url)) continue;
        seen.add(url);
        void openOrionCitation(url).catch((error) => {
          showToast(
            "Couldn’t open citation",
            error instanceof Error ? error.message : String(error),
          );
        });
      }
    };

    void import("@tauri-apps/plugin-deep-link")
      .then(async ({ getCurrent, onOpenUrl }) => {
        const current = await getCurrent();
        const { invoke } = await import("@tauri-apps/api/core");
        if (!disposed && current && !new URLSearchParams(window.location.search).has("space") &&
          await invoke<boolean>("is_citation_window")) {
          openUrls(current);
        }
        const unlisten = await onOpenUrl(async (urls) => {
          if (!disposed && await invoke<boolean>("is_citation_window")) openUrls(urls);
        });
        if (disposed) {
          unlisten();
        } else {
          stopListening = unlisten;
        }
      })
      .catch((error) => {
        showToast(
          "Citation links unavailable",
          error instanceof Error ? error.message : String(error),
        );
      });

    return () => {
      disposed = true;
      stopListening?.();
    };
  }, [hydrated, writingWindow, openOrionCitation, showToast]);

  const followConcept = useCallback(
    (conceptId: string, originNoteId: string | null = null) => {
      const current = snapshotRef.current;
      const concept = current.concepts.find(
        (candidate) => candidate.id === conceptId,
      );
      if (!concept) {
        return;
      }
      const destination = resolveConceptDestination(concept, current.notes);
      if (destination.kind === "note") {
        openNote(destination.noteId);
      } else if (destination.kind === "connections") {
        if (writingWindow && windowLaunch.spaceId && windowLaunch.noteId) {
          showToast("Several linked notes", "Open this note in Orion to browse its connections.", {
            label: "Show in Orion",
            run: () => showNoteInLibrary(windowLaunch.spaceId!, windowLaunch.noteId!),
          });
        } else openConnections(conceptId, originNoteId);
      }
    },
    [openConnections, openNote, writingWindow, windowLaunch, showNoteInLibrary, showToast],
  );

  const navigateHistory = useCallback(
    (direction: -1 | 1) => {
      const next = moveNavigationHistory(
        historyRef.current,
        historyIndexRef.current,
        direction,
        readScrollPosition(workspaceContentRef.current),
      );
      if (!next) return;
      const entry = next.entries[next.index];
      setWorkTarget({ticketId:entry.route.ticketId,boardId:entry.route.boardId,revealBoard:false});
      replaceHistory(next.entries, next.index);
      pendingScrollRestore.current = {
        route: entry.route,
        position: {
          scrollLeft: entry.scrollLeft,
          scrollTop: entry.scrollTop,
        },
      };
      closeConnections();
      setContextOpen(false);
      setSelectedSourceId(null);
      if (entry.route.screen === "note") {
        const noteId = entry.route.noteId;
        const now = new Date().toISOString();
        setSnapshot((current) => ({
          ...current,
          notes: current.notes.map((note) =>
            note.id === noteId ? { ...note, lastOpenedAt: now } : note,
          ),
          activeNoteId: noteId,
          updatedAt: now,
        }));
        setScreen("note");
      } else {
        setScreen(entry.route.screen);
      }
    },
    [closeConnections, replaceHistory],
  );

  const createNote = useCallback(() => {
    const now = new Date().toISOString();
    const id = `note-${nanoid(10)}`;
    const note: Note = {
      id,
      title: "",
      slug: `untitled-${nanoid(5).toLocaleLowerCase()}`,
      summary: "",
      body: "",
      aliases: [],
      tags: [],
      kind: "article",
      status: "ready",
      conceptIds: [],
      sourceIds: [],
      createdAt: now,
      updatedAt: now,
      lastOpenedAt: now,
      color: "#8798ff",
    };
    setSnapshot((current) => ({
      ...current,
      notes: [note, ...current.notes],
      activeNoteId: id,
      updatedAt: now,
    }));
    openNote(id);
  }, [openNote]);

  const startGenerate = useCallback(
    (input: { kind: GenerateKind; instruction: string; useSpaceNotes?: boolean; passage?: GeneratePassageReference; retryNoteId?: string }) => {
      const base = snapshotRef.current;
      if (!isSelectedAIConfigured(base.settings)) {
        if (input.passage) throw new Error("Connect the selected AI provider in Settings to generate an article.");
        return;
      }
      if (input.passage && input.passage.spaceId !== base.workspace.id) throw new Error("Return to the original Space to generate this article.");
      const instruction = truncateGenerateInstruction(input.instruction);
      const now = new Date().toISOString();
      const noteId = input.retryNoteId ?? `note-${nanoid(10)}`;
      const jobId = `generate-${nanoid(10)}`;
      const previous = input.retryNoteId ? base.notes.find(note => note.id === input.retryNoteId) : undefined;
      if (input.retryNoteId && (!previous || previous.body !== generatePlaceholderBody(input.kind))) throw new Error("This article was edited or removed. Its text has been preserved; create a new article to try again.");
      const title = previous?.title ?? (input.passage ? `Article from ${input.passage.noteTitle.slice(0, 100)}` : titleFromGenerateInstruction(instruction, input.kind));
      const note = previous ?? createGeneratePlaceholderNote({
        id: noteId,
        title,
        kind: input.kind,
        now,
      });
      const job: GenerateJob = {
        id: jobId,
        workspaceId: base.workspace.id,
        noteId,
        kind: input.kind,
        title,
        instruction,
        useSpaceNotes: input.useSpaceNotes ?? base.settings.includeExistingNotesInAIContext,
        passage: input.passage,
        progress: 12,
        stage: "preparing",
      };
      const requestKey = `${job.workspaceId}:${noteId}`;
      if (!generateRequests.current.begin(requestKey, jobId)) return;
      const snapshotWithNote = {
        ...base,
        notes: (previous ? base.notes : [note, ...base.notes]).map(candidate =>
          input.passage && candidate.id === input.passage.noteId ? { ...candidate, updatedAt: now,
            discussionThreads: candidate.discussionThreads?.map(thread => thread.id === input.passage!.threadId ? { ...thread, updatedAt: now,
              messages: thread.messages.map(message => message.id === input.passage!.messageId ? { ...message, createdNoteId: noteId } : message) } : thread) } : candidate),
        activeNoteId: input.passage ? base.activeNoteId : noteId,
        updatedAt: now,
      };
      // Admit the placeholder and its comment receipt together before a second click.
      flushSync(() => {
        snapshotRef.current = snapshotWithNote;
        setSnapshot(snapshotWithNote);
        setGenerateJobs((current) => [job, ...current.filter(candidate => candidate.workspaceId !== job.workspaceId || candidate.noteId !== noteId)]);
      });
      if (!input.passage) openNote(noteId);

      const patchJob = (patch: Partial<GenerateJob>) => {
        setGenerateJobs((current) =>
          current.map((candidate) =>
            candidate.id === jobId ? { ...candidate, ...patch } : candidate,
          ),
        );
      };

      void (async () => {
        try {
          const generated = await generateFromSpace(snapshotWithNote, {
            originNoteId: noteId, kind: input.kind, instruction,
            useSpaceNotes: job.useSpaceNotes,
            passage: job.passage,
          }, chatWithOrion, {
            signal: generateRequests.current.signal(requestKey),
            onProgress: (stage, completed, total) => patchJob({
              stage, progress: stage === "preparing" ? 16 : 28 + Math.round(30 * completed / Math.max(1, total)),
            }),
          });
          let body = generated.body;
          if (!generateRequests.current.owns(requestKey, jobId)) return;
          if (!vaultRef.current.spaces.some(space => space.workspace.id === job.workspaceId && space.notes.some(note => note.id === noteId))) return;
          const wantsPlates =
            (input.kind === "slide-deck" ||
              input.kind === "slide-deck-narrated") &&
            snapshotWithNote.settings.apiKeyConfigured;
          if (wantsPlates) {
            patchJob({ stage: "illustrating", progress: 62 });
            const pendingSlides = parseDeckSlides(body)
              .map((slide, index) => ({ slide, index }))
              .filter(({ slide }) => !slide.imageSrc)
              .slice(0, MAX_DECK_SLIDE_IMAGES);
            const illustrated = await runPresentationWaves({
              signal: generateRequests.current.signal(requestKey),
              jobs: pendingSlides.map(({ slide, index }) => ({
                id: `slide-${index}`,
                kind: "image" as const,
                heading: slide.title,
                index,
                bullets: slide.bullets,
                brief: slide.visualBrief ?? "",
              })),
              execute: async (imageJob) => {
                const prompt = buildSlideImagePrompt({
                  deckTitle: title,
                  slideTitle: imageJob.heading,
                  bullets: imageJob.bullets,
                  visualBrief: imageJob.brief,
                });
                const image = await generateNoteImage(prompt.prompt);
                const bytes = Uint8Array.from(atob(image.base64Data), (ch) =>
                  ch.charCodeAt(0),
                );
                const file = new File(
                  [bytes],
                  `${imageJob.heading.replace(/[^a-z0-9]+/gi, "-").slice(0, 40) || "slide"}.jpg`,
                  { type: "image/jpeg" },
                );
                const saved = await saveNoteImage(
                  file,
                  `image_${nanoid(16)}`,
                );
                return { index: imageJob.index, saved, alt: prompt.alt };
              },
            });
            const plates = [...illustrated.results].sort(
              (left, right) => left.result.index - right.result.index,
            );
            for (const { result: plate } of plates) {
              body = insertImageForSlide(
                body,
                plate.index,
                `![${plate.alt}](${plate.saved.src})`,
              );
            }
          }
          if (!generateRequests.current.owns(requestKey, jobId)) return;
          const destination = vaultRef.current.spaces.find(space => space.workspace.id === job.workspaceId)?.notes.find(candidate => candidate.id === noteId);
          if (!destination) { setGenerateJobs(current => current.filter(candidate => candidate.id !== jobId)); return; }
          if (destination.body !== note.body) throw new Error("This article was edited while generation ran. Your text has been preserved.");
          const finishedAt = new Date().toISOString();
          setVault((currentVault) => ({ ...currentVault, updatedAt: finishedAt,
            spaces: currentVault.spaces.map(current => current.workspace.id !== job.workspaceId ? current : reconcileSnapshotConceptVocabulary({
              ...current,
              notes: current.notes.map((candidate) =>
                candidate.id === noteId && candidate.body === note.body
                  ? {
                      ...withWritingOrigin(applyGeneratedNoteTitle(candidate, title, generated.title), "orion-ai"),
                      body,
                      summary: candidate.summary,
                      tags: [
                        ...new Set([
                          ...candidate.tags.filter(
                            (tag) => tag !== "orion-generate-pending",
                          ),
                          ...(input.kind === "slide-deck" ||
                          input.kind === "slide-deck-narrated"
                            ? [SLIDE_DECK_TAG]
                            : []),
                        ]),
                      ],
                      updatedAt: finishedAt,
                    }
                  : candidate,
              ),
              updatedAt: finishedAt,
            })),
          }));
          patchJob({ stage: "complete", progress: 100, title: applyGeneratedNoteTitle(destination, title, generated.title).title });
          window.setTimeout(() => {
            setGenerateJobs((current) =>
              current.filter((candidate) => candidate.id !== jobId),
            );
          }, 2_400);
        } catch (error) {
          if (!generateRequests.current.owns(requestKey, jobId)) return;
          patchJob({
            stage: "error",
            progress: 100,
            error:
              error instanceof Error ? error.message : String(error),
          });
        } finally {
          generateRequests.current.finish(requestKey, jobId);
        }
      })();
    },
    [openNote, setSnapshot],
  );

  const restartGenerate = useCallback(
    (job: GenerateJob) => {
      if (snapshotRef.current.workspace.id !== job.workspaceId) return;
      generateRequests.current.cancel(`${job.workspaceId}:${job.noteId}`);
      try {
        startGenerate({ kind: job.kind, instruction: job.instruction, useSpaceNotes: job.useSpaceNotes, passage: job.passage, retryNoteId: job.noteId });
      } catch (error) {
        setGenerateJobs(current => current.map(candidate => candidate.id === job.id ? { ...candidate, error: error instanceof Error ? error.message : String(error) } : candidate));
      }
    },
    [startGenerate],
  );

  const deleteGenerate = useCallback(
    (job: GenerateJob) => {
      generateRequests.current.cancel(`${job.workspaceId}:${job.noteId}`);
      setGenerateJobs((current) =>
        current.filter((candidate) => candidate.id !== job.id),
      );
      const now = new Date().toISOString();
      setSnapshot((current) => {
        if (current.workspace.id !== job.workspaceId) return current;
        return deleteNoteFromSnapshot(current, job.noteId, now).snapshot;
      });
    },
    [],
  );

  // A recording detached by a Space change or editor closure has no button
  // left, so the window reports its archival outcome.
  useEffect(() => onDetachedDictation((outcome) => {
    if (outcome.saved) {
      showToast("Dictation saved to Sources", "The recording’s editor closed or changed, so its text was kept without insertion. Open the original note’s dictations in Sources to use it.");
    } else {
      showToast("Dictation could not be saved", outcome.message ?? "The recording ended before any speech was transcribed.");
    }
  }), [showToast]);

  const prepareVoiceMemoForNote = useCallback(
    async (noteId: EntityId, sessionId: string) => {
      const workspaceId = snapshotRef.current.workspace.id;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      if (!workspace?.notes.some((note) => note.id === noteId)) {
        throw new Error("This note is no longer available.");
      }
      if ([...dictationSessions.current.values()].some(session => session.spaceId === workspaceId)) {
        throw new Error("Stop the current dictation before starting another in this Space.");
      }
      dictationSessions.current.set(sessionId, { spaceId: workspaceId, noteId, settings: workspace.settings, referenceDate: dateKey(new Date()), nameSpellings: workspace.nameSpellings });
      setDictationOwner({ spaceId: workspaceId, noteId, sessionId, active: true });
      await startVoiceMemoSession(sessionId, {
        language: workspace.settings.whisperLanguage || undefined,
      });
    },
    [],
  );

  const transcribeVoiceMemoForNote = useCallback(
    async (noteId: EntityId, audio: Blob, sessionId: string) => {
      const session = dictationSessions.current.get(sessionId);
      if (!session || session.noteId !== noteId) throw new Error("The dictation session is no longer active.");
      const workspaceId = session.spaceId;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      if (!workspace?.notes.some((note) => note.id === noteId)) {
        throw new Error("This note is no longer available.");
      }
      const transcript = await transcribeVoiceMemo(audio, {
        language: session.settings.whisperLanguage || undefined,
      }, sessionId);
      const liveSpace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      if (!liveSpace?.notes.some((note) => note.id === noteId)) {
        throw new Error("This note was removed before the voice memo finished.");
      }

      return transcript.text;
    },
    [],
  );

  const finishVoiceMemoForNote = useCallback(async (sessionId: string) => {
    dictationSessions.current.delete(sessionId);
    setDictationOwner(current => current?.sessionId === sessionId ? { ...current, active: false } : current);
    await finishVoiceMemoSession(sessionId);
  }, []);

  const prepareCompletedDictation = useCallback(async (
    sessionId: string, transcript: string, options: DictationCompletionOptions,
  ) => {
    const session = dictationSessions.current.get(sessionId);
    if (!session) throw new Error("The dictation session is no longer active.");
    // Whisper's microphone/model work is finished; do not retain it during provider work.
    await finishVoiceMemoSession(sessionId).catch(() => undefined);
    return prepareDictation({
      transcript,
      aiAvailable: isSelectedAIConfigured(session.settings),
      ...options,
      preserveOriginal: async () => {
        const source = dictationOriginalSource(session.noteId, sessionId, transcript, new Date().toISOString());
        const current = vaultRef.current;
        const origin = current.spaces.find(space => space.workspace.id === session.spaceId);
        if (!origin) throw new Error("The dictation Space is no longer available.");
        const updated = attachDictationOriginal(origin, session.noteId, source);
        const next = { ...current, spaces: current.spaces.map(space => space === origin ? updated : space), updatedAt: updated.updatedAt };
        flushSync(() => { vaultRef.current = next; setVault(next); });
        await queueSnapshotSave(next);
        // A concurrent deletion must not turn cleanup into a write to another note.
        const saved = persistedVault.current?.spaces.find(space => space.workspace.id === session.spaceId);
        if (!saved?.sources.some(item => item.id === source.id && item.text === transcript) ||
            !saved.notes.some(note => note.id === session.noteId && note.sourceIds.includes(source.id))) {
          throw new Error("The original dictation could not be saved with this note.");
        }
        return source.id;
      },
      clean: signal => cleanUpDictation(applyNameSpellings(transcript, session.nameSpellings), session.settings, signal, session.referenceDate),
    });
  }, [queueSnapshotSave]);

  const updateNote = useCallback((nextNote: Note, originRemoval?: 'remove-orion-ai' | 'remove-mcp') => {
    overviewWritingIdle.current?.activity();
    const normalized: Note = {
      ...nextNote,
      slug:
        nextNote.title === "Untitled note"
          ? nextNote.slug
          : slugifyTitle(nextNote.title) || nextNote.slug,
    };
    setSnapshot((current) => {
      const previous = current.notes.find((note) => note.id === normalized.id);
      const merged = mergeNoteWritingOrigins(previous, previous
        ? {
            ...normalized,
            // Both fields can change independently of the captured editor document.
            contact: previous.contact,
            dismissedCalendarMentions: previous.dismissedCalendarMentions,
            conceptIds: [
              ...new Set([
                ...previous.conceptIds,
                ...normalized.conceptIds,
              ]),
            ],
          }
        : normalized, originRemoval);
      const notes = current.notes.map((note) =>
        note.id === merged.id ? merged : note,
      );
      const vocabularyChanged =
        !previous ||
        previous.title !== merged.title ||
        previous.summary !== merged.summary ||
        previous.color !== merged.color ||
        previous.aliases.join("\u0000") !== merged.aliases.join("\u0000") ||
        previous.tags.join("\u0000") !== merged.tags.join("\u0000");
      if (!vocabularyChanged) {
        return {
          ...current,
          notes,
          updatedAt: new Date().toISOString(),
        };
      }
      const vocabulary = reconcileConceptVocabulary(notes, current.concepts);
      return {
        ...current,
        notes: vocabulary.notes,
        concepts: vocabulary.concepts,
        updatedAt: new Date().toISOString(),
      };
    });
  }, []);

  const saveLead = useCallback<LeadContacts["save"]>((choice, sourceNoteId, insert) => {
    const live = snapshotRef.current;
    const spaceId = snapshot.workspace.id;
    const visibleId = writingWindow ? windowLaunch.noteId : screenRef.current === "note" ? live.activeNoteId : null;
    if (!persistenceEnabledRef.current || closingRef.current || live.workspace.id !== spaceId ||
        sourceNoteId !== visibleId || live.notes.filter(note => note.id === sourceNoteId).length !== 1) return false;
    if ("existingId" in choice) {
      const matches = live.notes.filter(note => note.id === choice.existingId);
      return matches.length === 1 && matches[0].id !== sourceNoteId && isContactNote(matches[0]) && insert(matches[0]);
    }
    const contact = makeContactNote(choice.name, choice.organization);
    if (!contact || live.notes.some(note => note.id === contact.id)) return false;
    // The editor and contact update share this event. A stale cursor cannot create a detached contact.
    if (!insert(contact)) return false;
    setSnapshot(current => ({
      ...current, notes: [contact, ...current.notes], updatedAt: nextVaultRevision(current.updatedAt),
    }));
    return true;
  }, [snapshot.workspace.id, writingWindow, windowLaunch.noteId, setSnapshot]);
  const leadContacts = useMemo(() => ({ spaceId: snapshot.workspace.id, contacts, save: saveLead }),
    [snapshot.workspace.id, contacts, saveLead]);

  const onDismissCalendarMention = useCallback<DismissCalendarMention>((capturedNote, key) => {
    const spaceId = snapshot.workspace.id;
    if (writingWindow || vaultRef.current.activeSpaceId !== spaceId) return false;
    let applied = false;
    flushSync(() => setSnapshot(current => {
      if (current.workspace.id !== spaceId) return current;
      const matches = current.notes.filter(note => note.id === capturedNote.id);
      if (matches.length !== 1) return current;
      const changed = dismissCalendarMention(matches[0], capturedNote, key);
      if (!changed) return current;
      applied = true;
      return { ...current, notes: current.notes.map(note => note === matches[0] ? changed : note),
        updatedAt: nextVaultRevision(current.updatedAt) };
    }));
    if (!applied) return false;
    showToast("Date removed", "This inferred date is hidden from the calendar.", { label: "Undo", run: () => {
      // The same note may have been edited since dismissal. Remove only this
      // metadata key, and never restore old prose or write into another Space.
      if (vaultRef.current.activeSpaceId !== spaceId) return;
      setSnapshot(current => {
        if (current.workspace.id !== spaceId) return current;
        const matches = current.notes.filter(note => note.id === capturedNote.id && note.createdAt === capturedNote.createdAt);
        if (matches.length !== 1 || current.notes.filter(note => note.id === capturedNote.id).length !== 1) return current;
        const restored = restoreCalendarMention(matches[0], key);
        if (!restored) return current;
        return { ...current, notes: current.notes.map(note => note === matches[0] ? restored : note),
          updatedAt: nextVaultRevision(current.updatedAt) };
      });
      setToast(null);
    } });
    return true;
  }, [snapshot.workspace.id, writingWindow, setSnapshot, showToast]);

  const attachSourceToNote = useCallback(
    (noteId: EntityId, sourceId: EntityId) => {
      setSnapshot((current) =>
        attachSourceToNoteInSnapshot(
          current,
          noteId,
          sourceId,
          new Date().toISOString(),
        ),
      );
    },
    [],
  );

  const updateBoard = useCallback<NonNullable<TicketWorkspace['onChangeBoard']>>((board, change) => {
    const current=snapshotRef.current;
    if(current.workspace.id !== snapshot.workspace.id)return false;
    if(collectWork(current.notes).boards.filter(candidate => candidate.id === board.id && candidate.noteId === board.noteId).length !== 1)return false;
    const note=current.notes.find(note => note.id === board.noteId);
    if(!note)return false;
    const body=changeBoard(note.body,board,change);
    if(body === null)return false;
    updateNote({...note,body,updatedAt:new Date().toISOString()});return true;
  },[updateNote,snapshot.workspace.id]);

  const updateTicket = useCallback((ticket: Ticket, patch: TicketPatch): boolean => {
    const current = snapshotRef.current;
    if (current.workspace.id !== snapshot.workspace.id) return false;
    const note = current.notes.find(candidate => candidate.id === ticket.noteId);
    if (!note || patch.boardId && !collectWork(current.notes).boards.some(board => board.id === patch.boardId)) return false;
    if(patch.status?.startsWith('column-') && !collectWork(current.notes).boards.some(board => board.id === (patch.boardId ?? ticket.boardId) && boardColumns(board).some(([id])=>id===patch.status)))return false;
    const body = patchTicket(note.body, ticket, patch);
    if (body === null) return false;
    updateNote({ ...note, body, updatedAt: new Date().toISOString() });
    return true;
  }, [updateNote, snapshot.workspace.id]);

  const removeTicket = useCallback((ticket: Ticket): boolean => {
    const current = snapshotRef.current;
    if (current.workspace.id !== snapshot.workspace.id) return false;
    const note = current.notes.find(candidate => candidate.id === ticket.noteId);
    if (!note) return false;
    const body = deleteTicket(note.body, ticket);
    if (body === null) return false;
    updateNote({ ...note, body, updatedAt: new Date().toISOString() });
    return true;
  }, [updateNote, snapshot.workspace.id]);

  const createWorkItem = useCallback<CreateWorkItem>((kind, title, noteId, boardId, status = "todo", dueDate = "", origin) => {
    const current = snapshotRef.current;
    if (current.workspace.id !== snapshot.workspace.id || !validTicketTitle(title)) return false;
    const note = current.notes.find(candidate => candidate.id === noteId);
    if (!note || boardId && !collectWork(current.notes).boards.some(board => board.id === boardId)) return false;
    if(status.startsWith('column-') && !collectWork(current.notes).boards.some(board => board.id === boardId && boardColumns(board).some(([id])=>id===status)))return false;
    const addition = kind === "ticket" ? newTicketMarkdown(title, boardId, status, dueDate, origin) : boardMarker({id:newBoardId(),title});
    updateNote({...note,body:`${note.body.trimEnd()}\n\n${addition}\n`,updatedAt:new Date().toISOString()});
    return true;
  }, [updateNote, snapshot.workspace.id]);

  const ticketInferenceAvailable = isSelectedAIConfigured(snapshot.settings);
  const ticketInference = useMemo<TicketInferenceActions>(() => ({

    generate: async (board, signal, onProgress) => {
      const current = snapshotRef.current;
      if (current.workspace.id !== snapshot.workspace.id) throw new Error("This Space is no longer active.");
      const result = await inferBoardTickets(current, board, chatWithOrion, signal, onProgress);
      const latest = snapshotRef.current;
      const note = latest.notes.find(n => n.id === result.noteId);
      if (latest.workspace.id !== current.workspace.id || !note || note.body !== result.baseBody || note.title !== result.noteTitle) throw new Error("The note changed. Infer again to use its current text.");
      return result;
    },
    apply: (board, result, rows) => {
      const current = snapshotRef.current;
      const boards=collectWork(current.notes).boards;
      if (current.workspace.id !== snapshot.workspace.id || (!board.fromNote && boards.filter(b => b.id === board.id && b.noteId === board.noteId).length!==1)) return false;
      const matches = current.notes.filter(n => n.id === board.noteId);
      if (matches.length !== 1) return false;
      const note = matches[0];
      const body = applyInferredTickets(note, board, result, rows, boards);
      if (body === null) return false;
      const accepted = hasInferredTicketWriting(note, result, rows) ? withWritingOrigin(note, "orion-ai") : note;
      updateNote({ ...accepted, body, updatedAt: new Date().toISOString() });
      return true;
    },
  }), [snapshot.workspace.id, ticketInferenceAvailable, updateNote]);

  const refreshWikiFromNote = useCallback(
    async (noteId: EntityId) => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      const originNote = workspace?.notes.find(
        (note) => note.id === noteId,
      );
      if (
        !workspace ||
        !originNote ||
        !isSelectedAIConfigured(workspace.settings) ||
        !hasSubstantiveKnowledgeNote(originNote)
      ) {
        return;
      }

      const requestKey = `${workspaceId}:${noteId}`;
      if (wikiEnrichmentRequests.current.has(requestKey)) {
        return;
      }
      wikiEnrichmentRequests.current.add(requestKey);
      showToast(
        "Updating Space wiki",
        `Looking for articles that “${originNote.title}” can enrich.`,
      );

      try {
        let result: OrganizeContentResult;
        let baseOriginVersion = noteVersion(originNote);
        let destinationBaseVersions: Array<{
          noteId: EntityId;
          version: string;
        }> = [];
        if (isTauriRuntime()) {
          const enrichment = await runKnowledgeEnrichment({
            snapshot: workspace,
            originNote,
            model: workspace.settings.model,
            effort: workspace.settings.reasoningEffort,
            driver: runKnowledgeAssignment,
          });
          result = enrichment.result;
          baseOriginVersion = enrichment.baseOriginVersion;
          destinationBaseVersions = enrichment.destinationBaseVersions;
        } else {
          result = await organizeWithAI(
            buildWikiEnrichmentRequest(workspace, originNote),
          );
        }
        const liveSpace = vaultRef.current.spaces.find(
          (space) => space.workspace.id === workspaceId,
        );
        const liveOrigin = liveSpace?.notes.find(
          (note) => note.id === noteId,
        );
        if (
          !liveSpace ||
          !liveOrigin ||
          noteVersion(liveOrigin) !== baseOriginVersion ||
          destinationBaseVersions.some(({ noteId, version }) => {
            const destination = liveSpace.notes.find(
              (note) => note.id === noteId,
            );
            return !destination || noteVersion(destination) !== version;
          })
        ) {
          throw new Error(
            "This Space changed while Orion was reading it, so the stale refresh was skipped.",
          );
        }

        if (result.wikiArticles.length === 0) {
          showToast(
            "Space wiki is current",
            `“${originNote.title}” did not add reliable context to another article.`,
          );
          return;
        }

        const now = new Date().toISOString();
        const applied = applyWikiEnrichmentResult(
          liveSpace,
          liveOrigin,
          result,
          now,
        );
        const changedCount =
          applied.updatedNoteIds.length + applied.createdNoteIds.length;
        const appliedSnapshot =
          changedCount > 0
            ? markSpaceOverviewStale(applied.snapshot)
            : applied.snapshot;
        setVault((current) => {
          const currentSpace = current.spaces.find(
            (space) => space.workspace.id === workspaceId,
          );
          const currentOrigin = currentSpace?.notes.find(
            (note) => note.id === noteId,
          );
          if (
            !currentSpace ||
            !currentOrigin ||
            currentOrigin.updatedAt !== originNote.updatedAt
          ) {
            return current;
          }
          return {
            ...current,
            spaces: current.spaces.map((space) =>
              space.workspace.id === workspaceId
                ? appliedSnapshot
                : space,
            ),
            updatedAt: now,
          };
        });
        if (changedCount > 0) {
          scheduleSpaceOverviewRefresh(workspaceId);
        }
        showToast(
          changedCount > 0 ? "Space wiki updated" : "Space wiki is current",
          changedCount > 0
            ? `${changedCount} ${
                changedCount === 1 ? "article was" : "articles were"
              } revised with ideas from “${originNote.title}”.`
            : `“${originNote.title}” did not add reliable context to another article.`,
        );
      } catch (error) {
        if (
          !vaultRef.current.spaces.some(
            (space) => space.workspace.id === workspaceId,
          )
        ) {
          return;
        }
        showToast(
          "Wiki refresh paused",
          error instanceof Error ? error.message : String(error),
        );
      } finally {
        wikiEnrichmentRequests.current.delete(requestKey);
      }
    },
    [scheduleSpaceOverviewRefresh, showToast],
  );

  const finishNoteEditing = useCallback(
    (noteId: EntityId) => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      const note = workspace?.notes.find((candidate) => candidate.id === noteId);
      if (!workspace || !note) {
        return;
      }
      const hasOverviewKnowledge = workspace.notes.some(
        hasSubstantiveOverviewNote,
      );
      const now = new Date().toISOString();
      setVault((current) => ({
        ...current,
        spaces: current.spaces.map((space) =>
          space.workspace.id === workspaceId
            ? {
                ...(hasOverviewKnowledge
                  ? markSpaceOverviewStale(space)
                  : { ...space, spaceOverview: undefined }),
                updatedAt: now,
              }
            : space,
        ),
        updatedAt: now,
      }));
      if (hasOverviewKnowledge) {
        scheduleSpaceOverviewRefresh(workspaceId);
      } else {
        cancelSpaceOverviewRefresh(workspaceId);
      }
      if (hasSubstantiveKnowledgeNote(note)) {
        void refreshWikiFromNote(noteId);
      }
    },
    [
      cancelSpaceOverviewRefresh,
      refreshWikiFromNote,
      scheduleSpaceOverviewRefresh,
    ],
  );

  const generateLinkedArticle = useCallback(
    async (
      workspace: AppSnapshot,
      articleId: EntityId,
      originNoteId: EntityId,
      phrase: string,
      instructions = "",
      selectedContext = "",
      editorContext?: EditorAILinkContext,
      originLinkConceptId?: string,
      linkedDocument?: LinkedDocumentReceipt,
    ) => {
      const requestKey = `${workspace.workspace.id}:${articleId}`;
      const article = workspace.notes.find((note) => note.id === articleId);
      const originNote = workspace.notes.find(
        (note) => note.id === originNoteId,
      );
      if (!article || !originNote) {
        console.warn("[linked-article] request skipped", {
          requestKey,
          reason: !article ? "missing-article" : "missing-origin",
        });
        return;
      }
      if (!isLinkedArticlePlaceholder(article, phrase)) {
        console.warn("[linked-article] request skipped", {
          requestKey,
          reason: "article-is-not-an-empty-placeholder",
        });
        return;
      }
      if (linkedArticleRequests.current.has(requestKey)) {
        console.info("[linked-article] request already active", {
          requestKey,
        });
        return;
      }
      const revealArticle = () => {
        if (vaultRef.current.activeSpaceId === workspace.workspace.id) {
          openNote(articleId);
          return;
        }
        switchSpace(workspace.workspace.id);
        window.setTimeout(() => openNote(articleId), 0);
      };

      const jobId = `linked-article-${nanoid(10)}`;
      const initialJob: LinkedArticleJob = {
        id: jobId,
        workspaceId: workspace.workspace.id,
        noteId: articleId,
        originNoteId,
        title: phrase,
        originTitle: originNote.title,
        originBody: originNote.body,
        ...(editorContext ? { editorContext } : {}),
        ...(originLinkConceptId ? { originLinkConceptId } : {}),
        ...(linkedDocument ? { linkedDocument } : {}),
        progress: isSelectedAIConfigured(workspace.settings) ? 12 : 0,
        stage: isSelectedAIConfigured(workspace.settings)
          ? "gathering"
          : "error",
        ...(instructions.trim()
          ? { instructions: instructions.trim().slice(0, 1_250) }
          : {}),
        ...(selectedContext.trim()
          ? { selectedContext: selectedContext.trim().slice(0, 12_000) }
          : {}),
        ...(!isSelectedAIConfigured(workspace.settings)
          ? {
              error: `Add an ${selectedAIProviderName(workspace.settings)} key in Settings to write this article.`,
            }
          : {}),
      };
      setLinkedArticleJobs((current) => [
        initialJob,
        ...current.filter(
          (job) =>
            !(
              job.workspaceId === workspace.workspace.id &&
              job.noteId === articleId
            ),
        ),
      ]);

      if (!isSelectedAIConfigured(workspace.settings)) {
        console.info("[linked-article] request paused", {
          requestKey,
          reason: "missing-api-key",
        });
        showToast(
          "Article link created",
          `Add an ${selectedAIProviderName(workspace.settings)} key in Settings to populate “${phrase}”.`,
          {
            label: "Open article",
            run: revealArticle,
          },
        );
        return;
      }

      if (!linkedArticleRequests.current.begin(requestKey, jobId)) {
        console.info("[linked-article] request already active", {
          requestKey,
        });
        return;
      }
      console.info("[linked-article] request started", {
        requestKey,
        attemptId: jobId,
        originNoteId,
      });
      const startedAt = Date.now();
      const progressTimer = window.setInterval(() => {
        setLinkedArticleJobs((current) =>
          current.map((job) => {
            if (job.id !== jobId || job.stage === "error") {
              return job;
            }
            const progress = linkedArticleProgressForElapsed(
              Date.now() - startedAt,
            );
            return {
              ...job,
              progress,
              stage: linkedArticleStageForProgress(progress),
            };
          }),
        );
      }, 700);

      try {
        let markProviderStarted: () => void = () => undefined;
        const providerStarted = new Promise<void>((resolve) => {
          markProviderStarted = resolve;
        });
        const result = await waitForLinkedArticle(
          organizeWithAI(
            buildLinkedArticleRequest(
              workspace,
              originNote,
              phrase,
              instructions,
              selectedContext,
              editorContext,
            ),
            { onStart: markProviderStarted },
          ),
          undefined,
          providerStarted,
        );
        if (!linkedArticleRequests.current.owns(requestKey, jobId)) {
          return;
        }
        const liveSpace = vaultRef.current.spaces.find(
          (space) => space.workspace.id === workspace.workspace.id,
        );
        const liveArticle = liveSpace?.notes.find(
          (note) => note.id === articleId,
        );
        const liveOrigin = liveSpace?.notes.find(note => note.id === originNoteId);
        if (!liveOrigin || !isLinkedArticleOriginCurrent(liveOrigin, initialJob)) {
          throw new Error("The source passage changed while Orion was writing. Select it again to create a current article.");
        }
        if (
          !liveArticle ||
          !isLinkedArticlePlaceholder(liveArticle, phrase)
        ) {
          throw new Error(
            "This article changed while Orion was writing. Your edits were kept.",
          );
        }
        const now = new Date().toISOString();
        const generatedArticle = applyLinkedArticleResult(
          article,
          result,
          phrase,
          workspace.workspace.name,
          now,
        );
        setVault((current) => {
          const spaces = current.spaces.map((space) => {
            if (space.workspace.id !== workspace.workspace.id) {
              return space;
            }
            const currentArticle = space.notes.find(
              (note) => note.id === articleId,
            );
            const currentOrigin = space.notes.find(note => note.id === originNoteId);
            if (
              !currentArticle ||
              !isLinkedArticlePlaceholder(currentArticle, phrase) ||
              !currentOrigin || !isLinkedArticleOriginCurrent(currentOrigin, initialJob)
            ) {
              return space;
            }
            const validSourceIds = new Set(
              space.sources.map((source) => source.id),
            );
            const notes = space.notes.map((note) =>
              note.id === articleId
                ? {
                    ...mergeNoteWritingOrigins(currentArticle, generatedArticle),
                    conceptIds: [...currentArticle.conceptIds],
                    sourceIds: [
                      ...new Set([
                        ...currentArticle.sourceIds,
                        ...generatedArticle.sourceIds,
                      ]),
                    ].filter((sourceId) => validSourceIds.has(sourceId)),
                  }
                : note,
            );
            const vocabulary = reconcileConceptVocabulary(
              notes,
              space.concepts,
            );
            return markSpaceOverviewStale({
              ...space,
              notes: vocabulary.notes,
              concepts: vocabulary.concepts,
              updatedAt: now,
            });
          });
          return {
            ...current,
            spaces,
            updatedAt: now,
          };
        });
        scheduleSpaceOverviewRefresh(workspace.workspace.id);
        setLinkedArticleJobs((current) =>
          current.map((job) =>
            job.id === jobId
              ? { ...job, progress: 100, stage: "complete", error: undefined }
              : job,
          ),
        );
        console.info("[linked-article] request completed", {
          requestKey,
          attemptId: jobId,
        });
        window.setTimeout(() => {
          setLinkedArticleJobs((current) =>
            current.filter((job) => job.id !== jobId),
          );
        }, 1_800);
        showToast(
          "Wiki article ready",
          `“${phrase}” was written from ${originNote.title} and its Space context.`,
          {
            label: "Open article",
            run: revealArticle,
          },
        );
      } catch (error) {
        if (!linkedArticleRequests.current.owns(requestKey, jobId)) {
          return;
        }
        const message = error instanceof Error ? error.message : String(error);
        console.warn("[linked-article] request paused", {
          requestKey,
          attemptId: jobId,
          reason: message,
        });
        setLinkedArticleJobs((current) =>
          current.map((job) =>
            job.id === jobId
              ? {
                  ...job,
                  progress: Math.max(job.progress, 12),
                  stage: "error",
                  error: message,
                }
              : job,
          ),
        );
        showToast("Article generation paused", message, {
          label: "Open article",
          run: revealArticle,
        });
      } finally {
        window.clearInterval(progressTimer);
        linkedArticleRequests.current.finish(requestKey, jobId);
      }
    },
    [openNote, scheduleSpaceOverviewRefresh, showToast, switchSpace],
  );

  const restartLinkedArticle = useCallback(
    (job: LinkedArticleJob) => {
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === job.workspaceId,
      );
      const article = workspace?.notes.find(
        (note) => note.id === job.noteId,
      );
      const originNote = workspace?.notes.find(
        (note) => note.id === job.originNoteId,
      );
      if (
        !workspace ||
        !article ||
        !originNote ||
        !isLinkedArticleOriginCurrent(originNote, job) ||
        !isLinkedArticlePlaceholder(article, job.title)
      ) {
        const message =
          "This unfinished article or its source note changed, so Orion cannot safely restart it.";
        setLinkedArticleJobs((current) =>
          current.map((candidate) =>
            candidate.id === job.id
              ? { ...candidate, stage: "error", error: message }
              : candidate,
          ),
        );
        showToast("Article could not restart", message);
        return;
      }

      linkedArticleRequests.current.cancel(
        `${job.workspaceId}:${job.noteId}`,
      );
      console.info("[linked-article] restart requested", {
        requestKey: `${job.workspaceId}:${job.noteId}`,
        previousAttemptId: job.id,
      });
      void generateLinkedArticle(
        workspace,
        job.noteId,
        job.originNoteId,
        job.title,
        job.instructions,
        job.selectedContext,
        job.editorContext,
        job.originLinkConceptId,
        job.linkedDocument,
      );
    },
    [generateLinkedArticle, showToast],
  );

  const deletePausedLinkedArticle = useCallback(
    (job: LinkedArticleJob) => {
      if (
        !window.confirm(
          `Delete the unfinished “${job.title}” article? The link phrase will stop auto-linking until you create it again.`,
        )
      ) {
        return;
      }

      const now = new Date().toISOString();
      const requestKey = `${job.workspaceId}:${job.noteId}`;
      const liveSpace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === job.workspaceId,
      );
      const preview = liveSpace
        ? deleteLinkedArticleDraft(liveSpace, job, now)
        : null;
      linkedArticleRequests.current.cancel(requestKey);
      console.info("[linked-article] unfinished page deleted", {
        requestKey,
        jobId: job.id,
      });
      setVault((current) => ({
        ...current,
        spaces: current.spaces.map((space) => {
          if (space.workspace.id !== job.workspaceId) return space;
          const deletion = deleteLinkedArticleDraft(space, job, now);
          return deletion.deleted
            ? markSpaceOverviewStale(deletion.snapshot)
            : deletion.snapshot;
        }),
        updatedAt: now,
      }));
      if (preview?.deleted) {
        scheduleSpaceOverviewRefresh(job.workspaceId);
      }
      setLinkedArticleJobs((current) =>
        current.filter(
          (candidate) =>
            candidate.workspaceId !== job.workspaceId ||
            candidate.noteId !== job.noteId,
        ),
      );
      if (
        preview?.deleted &&
        vaultRef.current.activeSpaceId === job.workspaceId
      ) {
        const fallbackNoteId = preview.snapshot.activeNoteId;
        replaceHistory(
          [
            fallbackNoteId && screenRef.current === "note"
              ? createNavigationEntry({
                  screen: "note",
                  noteId: fallbackNoteId,
                })
              : createNavigationEntry({
                  screen:
                    screenRef.current === "note"
                      ? "notes"
                      : screenRef.current,
                }),
          ],
          0,
        );
      }
      showToast(
        "Article deleted",
        `“${job.title}” and its unfinished automatic link were removed.`,
      );
    },
    [replaceHistory, scheduleSpaceOverviewRefresh, showToast],
  );

  const deleteNote = useCallback(
    (noteId: EntityId) => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      const note = workspace?.notes.find(
        (candidate) => candidate.id === noteId,
      );
      if (!workspace || !note) {
        return;
      }
      const deletingOpenNote =
        screenRef.current === "note" && workspace.activeNoteId === noteId;
      if (
        !window.confirm(
          `Delete “${displayNoteTitle(note)}”? Its links, backlinks, and source references will be cleaned up. This cannot be undone.`,
        )
      ) {
        return;
      }

      const now = new Date().toISOString();
      for (const job of linkedArticleJobs) {
        if (
          job.workspaceId === workspaceId &&
          (job.noteId === noteId || job.originNoteId === noteId)
        ) {
          linkedArticleRequests.current.cancel(
            `${job.workspaceId}:${job.noteId}`,
          );
        }
      }
      wikiEnrichmentRequests.current.delete(`${workspaceId}:${noteId}`);
      setLinkedArticleJobs((current) =>
        current.flatMap((job) => {
          if (job.workspaceId !== workspaceId) {
            return [job];
          }
          if (job.noteId === noteId || job.stage === "complete") {
            return [];
          }
          if (job.originNoteId === noteId) {
            return [
              {
                ...job,
                stage: "error" as const,
                error:
                  "The source note was deleted. Delete this unfinished page, or create the link again from another note.",
              },
            ];
          }
          return [job];
        }),
      );
      setVault((current) => ({
        ...current,
        spaces: current.spaces.map((space) => {
          if (space.workspace.id !== workspaceId) return space;
          const deletion = deleteNoteFromSnapshot(space, noteId, now);
          return deletion.deleted
            ? markSpaceOverviewStale(deletion.snapshot)
            : deletion.snapshot;
        }),
        updatedAt: now,
      }));
      scheduleSpaceOverviewRefresh(workspaceId);
      if (deletingOpenNote) {
        setScreen("notes");
        setContextOpen(false);
        closeConnections();
        replaceHistory(
          [createNavigationEntry({ screen: "notes" })],
          0,
        );
      }
      showToast("Note deleted", `“${displayNoteTitle(note)}” was removed from this Space.`);
    },
    [
      closeConnections,
      linkedArticleJobs,
      replaceHistory,
      scheduleSpaceOverviewRefresh,
      showToast,
    ],
  );

  const deleteSource = useCallback(
    (sourceId: EntityId) => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const workspace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      const source = workspace?.sources.find(
        (candidate) => candidate.id === sourceId,
      );
      if (!workspace || !source) {
        return;
      }

      const connectedNoteCount = workspace.notes.filter((note) =>
        note.sourceIds.includes(sourceId),
      ).length;
      const cleanupDescription =
        connectedNoteCount === 0
          ? "The preserved source will be permanently removed."
          : `It will be detached from ${connectedNoteCount} ${
              connectedNoteCount === 1 ? "note" : "notes"
            }, but ${connectedNoteCount === 1 ? "that note" : "those notes"} and their content will stay intact.`;
      if (
        !window.confirm(
          `Delete source “${source.title}”? ${cleanupDescription} This cannot be undone.`,
        )
      ) {
        return;
      }

      const now = new Date().toISOString();
      setSelectedSourceId((current) =>
        current === sourceId ? null : current,
      );
      setVault((current) => ({
        ...current,
        spaces: current.spaces.map((space) => {
          if (space.workspace.id !== workspaceId) return space;
          const deletion = deleteSourceFromSnapshot(space, sourceId, now);
          return deletion.deleted
            ? markSpaceOverviewStale(deletion.snapshot)
            : deletion.snapshot;
        }),
        updatedAt: now,
      }));
      scheduleSpaceOverviewRefresh(workspaceId);
      showToast(
        "Source deleted",
        connectedNoteCount === 0
          ? `“${source.title}” was removed from this Space.`
          : `“${source.title}” was removed; its ${
              connectedNoteCount === 1 ? "note was" : "notes were"
            } kept intact.`,
      );
    },
    [scheduleSpaceOverviewRefresh, showToast],
  );

  const registerLinkConcept = useCallback(
    (
      input: RegisterWikiLinkInput,
      originNoteId: EntityId,
    ): EntityId => {
      const now = new Date().toISOString();
      const phrase = input.phrase.trim().replace(/\s+/g, " ");
      const currentSnapshot = snapshotRef.current;
      const originNote = currentSnapshot.notes.find(
        (note) => note.id === originNoteId,
      );
      if (!originNote) {
        throw new Error("The source note is no longer available in this Space.");
      }
      if (input.destinationNoteIds.length === 0) {
        const conflict = linkTitleConflict(currentSnapshot, originNoteId, phrase);
        if (conflict) {
          throw new Error(conflict === "self"
            ? `“${phrase}” already names this note. Choose a more specific page title.`
            : `“${phrase}” has several destinations. Choose a more specific title or select an existing note.`);
        }
      }
      const shouldWriteWithAI =
        input.destinationNoteIds.length === 0 &&
        input.articleMode === "ai";
      if (shouldWriteWithAI) {
        // Check before creating a placeholder or registering the link. A manually
        // named page still reads the captured passage when AI generation is on.
        if (!input.editorContext) throw new Error("The live selection context is unavailable. Select the passage again before asking AI to write its linked article.");
        buildLinkedArticleRequest(currentSnapshot, originNote, phrase,
          input.articleInstructions, input.selectedContext, input.editorContext);
      }
      const candidateArticle: Note = {
        id: `note-${nanoid(10)}`,
        title: phrase,
        slug: slugifyTitle(phrase) || `article-${nanoid(5)}`,
        summary: shouldWriteWithAI
          ? `Orion is writing a Space article for ${phrase}.`
          : "",
        body: shouldWriteWithAI
          ? [
              "<!-- orion-link-pending -->",
              `> Orion is writing this article from “${originNote?.title ?? "the current note"}”, its sources, and the active Space.`,
            ].join("\n\n")
          : "",
        aliases: [],
        tags: shouldWriteWithAI ? ["orion-link-pending"] : [],
        kind: "wiki",
        status: "ready",
        conceptIds: [],
        sourceIds: [...(originNote?.sourceIds ?? [])],
        createdAt: now,
        updatedAt: now,
        color: "#8798ff",
      };
      const register = (notes: readonly Note[], concepts: AppSnapshot["concepts"]) =>
        input.destinationNoteIds.length > 0
          ? registerConceptPhrase(notes, concepts, {
              phrase,
              noteIds: input.destinationNoteIds,
              description: input.description,
            })
          : ensureCanonicalConceptPhrase(notes, concepts, {
              phrase,
              candidateArticle,
              description: input.description,
            });
      const preview = register(
        currentSnapshot.notes,
        currentSnapshot.concepts,
      );
      setSnapshot((current) => {
        const result = register(current.notes, current.concepts);
        return {
          ...current,
          notes: result.notes,
          concepts: result.concepts,
          updatedAt: new Date().toISOString(),
        };
      });
      const concept = preview.concepts.find(
        (candidate) => candidate.id === preview.conceptId,
      );
      const articleId = concept?.canonicalNoteId ??
        (concept?.noteIds.length === 1 ? concept.noteIds[0] : undefined);
      const article = preview.notes.find((note) => note.id === articleId);
      const revealArticle = () => {
        if (!articleId) return;
        if (vaultRef.current.activeSpaceId === currentSnapshot.workspace.id) {
          openNote(articleId);
        } else {
          switchSpace(currentSnapshot.workspace.id);
          window.setTimeout(() => openNote(articleId), 0);
        }
      };
      if (
        input.destinationNoteIds.length === 0 && article &&
        !isLinkedArticlePlaceholder(article, article.title)
      ) {
        showToast(
          "Linked existing article",
          `“${article.title}” already exists in this Space. Your link uses that article.`,
          { label: "Open article", run: revealArticle },
        );
      } else if (shouldWriteWithAI) {
        if (
          articleId &&
          article &&
          isLinkedArticlePlaceholder(article, article.title)
        ) {
          void generateLinkedArticle(
            {
              ...currentSnapshot,
              notes: preview.notes,
              concepts: preview.concepts,
              updatedAt: now,
            },
            articleId,
            originNoteId,
            article.title,
            input.articleInstructions,
            input.selectedContext,
            input.editorContext,
            preview.conceptId,
            input.linkedDocument,
          );
        }
      } else if (input.destinationNoteIds.length === 0) {
        window.setTimeout(revealArticle, 0);
        showToast(
          articleId === candidateArticle.id ? "Blank article created" : "Blank article ready",
          `“${article?.title ?? phrase}” is ready for you to write.`,
        );
      }
      return preview.conceptId;
    },
    [generateLinkedArticle, openNote, showToast, switchSpace],
  );

  const generateLinkTitle = useCallback(
    async (
      originNoteId: EntityId,
      selectedContext: string,
      signal?: AbortSignal,
      editorContext?: EditorAILinkContext,
    ): Promise<string> => {
      return generateLinkTitleWithDeduplication(
        () => snapshotRef.current,
        originNoteId,
        selectedContext,
        chatWithOrion,
        signal,
        editorContext,
      );
    },
    [],
  );

  const generateAIWriting = useCallback(
    async (
      originNoteId: EntityId,
      input: Omit<AIWritingRequestInput, "originNoteId">,
      signal?: AbortSignal,
    ): Promise<string> => {
      const currentSnapshot = snapshotRef.current;
      const capability = resolveEditorAICapabilities(currentSnapshot.settings);
      if (!capability.writingEnabled) throw new Error(capability.writingUnavailableReason);
      const workspaceId = currentSnapshot.workspace.id;
      const result = await chatWithOrion(
        buildAIWritingRequest(currentSnapshot, {
          ...input,
          originNoteId,
        }),
        signal,
        input.editorActionGrant,
      );
      if (snapshotRef.current.workspace.id !== workspaceId) {
        throw new Error(
          "The active Space changed while Orion was writing. Try again in the current Space.",
        );
      }
      return normalizeAIWritingReply(result.reply);
    },
    [],
  );

  const generateAIImage = useCallback(
    async (
      originNoteId: EntityId,
      input: Omit<AIImageRequestInput, "originNoteId">,
      signal: AbortSignal,
      callbacks?: AIImageGenerationCallbacks,
    ) => {
      const currentSnapshot = snapshotRef.current;
      const capability = resolveEditorAICapabilities(currentSnapshot.settings);
      if (!capability.imageGenerationEnabled) throw new Error(capability.imageUnavailableReason);
      return generateContextualNoteImage(currentSnapshot, {
        ...input,
        originNoteId,
      }, {
        plan: (request, requestSignal) => planNoteImage(request, requestSignal, input.editorActionGrant),
        render: (prompt, requestSignal, quality) => generateNoteImage(prompt, requestSignal, quality, input.editorActionGrant),
      }, {
        ...callbacks, signal, currentSnapshot: () => snapshotRef.current,
      });
    },
    [],
  );

  const updateSettings = useCallback((settings: Settings) => {
    const now = new Date().toISOString();
    setVault((current) => ({
      ...current,
      spaces: current.spaces.map((space) => ({
        ...space,
        settings: { ...settings },
        updatedAt: now,
      })),
      updatedAt: now,
    }));
  }, []);

  const disableConceptAutoLink = useCallback(
    (conceptId: EntityId) => {
      const concept = snapshotRef.current.concepts.find(
        (candidate) => candidate.id === conceptId,
      );
      if (!concept) {
        return;
      }
      const now = new Date().toISOString();
      setSnapshot((current) => ({
        ...current,
        concepts: current.concepts.map((candidate) =>
          candidate.id === conceptId
            ? { ...candidate, autoLink: false }
            : candidate,
        ),
        updatedAt: now,
      }));
      showToast(
        "Phrase unlinked",
        `“${concept.label}” will no longer link automatically. Its article was kept.`,
      );
    },
    [setSnapshot, showToast],
  );

  const reviewChatEdit = useCallback((proposal: ChatEditProposal): Promise<boolean> => {
    try {
      validateChatEditTarget(activeSpace(vaultRef.current), proposal);
      if (chatEditCompletion.current || externalEditReviews.current?.busy() || externalEditorActions.current?.busy() || flowActive) throw new Error("Finish the current writing operation first.");
      if (writingWindow && proposal.noteId !== windowLaunch.noteId) throw new Error("Open the target note in its writing window first.");
      const id = `chat-edit-${nanoid(10)}`;
      const completion = new Promise<boolean>((resolve, reject) => { chatEditCompletion.current = { id, resolve, reject }; });
      if (!writingWindow && (screen !== "note" || activeNote?.id !== proposal.noteId)) openNote(proposal.noteId);
      setChatEdit({ id, proposal });
      return completion;
    } catch (error) { return Promise.reject(error); }
  }, [flowActive, writingWindow, windowLaunch.noteId, screen, activeNote?.id, openNote]);

  useEffect(() => {
    if (chatEdit && (snapshot.workspace.id !== chatEdit.proposal.spaceId || activeNote?.id !== chatEdit.proposal.noteId || (!writingWindow && screen !== "note"))) {
      completeChatEdit(chatEdit.id, "The note was closed before the edit was applied.");
    }
  }, [chatEdit, snapshot.workspace.id, activeNote?.id, writingWindow, screen, completeChatEdit]);
  useEffect(() => () => {
    chatEditCompletion.current?.reject(new Error("The editor was closed."));
    chatEditCompletion.current = null;
  }, []);

  const sendChatMessage = useCallback(
    async (prompt: string, focusNoteId?: string, selection?: VoiceSelection, webEnabled = false, visualRequested = false): Promise<ChatResult> => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const space = vaultRef.current.spaces.find(
        (candidate) => candidate.workspace.id === workspaceId,
      );
      if (!space) {
        throw new Error("This Space is no longer available.");
      }
      const threadId = selectedChatThreadFor(space);
      const historyRevision = chatThreadRevision(space.studio, threadId);
      const token = chatRequests.current.start(
        workspaceId,
        `chat-request-${nanoid(10)}`,
      );
      if (!token) {
        throw new Error("Orion is already replying in this Space.");
      }
      const controller = new AbortController();
      chatControllers.current.set(workspaceId, controller);
      const baseVersion = stableSnapshotVersion(space);
      let passage: import("./types").StudioMessage["passage"];
      if (selection) {
        try { passage = { noteId: selection.noteId, anchor: passageAnchorFromSelection(space, selection) }; }
        catch { /* Discussion can still use bounded reference text without a durable anchor. */ }
      }
      setChatBusySpaceIds((current) => {
        const next = new Set(current);
        next.add(workspaceId);
        return next;
      });

      try {
        const conversation = projectChatThread(space, threadId);
        const answer = await runChatReading(conversation, prompt, chatWithOrion, {
          inlineVisuals: true,
          webResearch: webEnabled ? createWebResearch(space.settings) : undefined,
          focusNoteId,
          selection,
          signal: controller.signal,
          currentSnapshot: () => {
            const current = vaultRef.current.spaces.find(candidate => candidate.workspace.id === workspaceId);
            return chatRequests.current.isCurrent(token) && current && hasChatThread(current.studio, threadId) &&
              chatThreadRevision(current.studio, threadId) === historyRevision
              ? projectChatThread(current, threadId) : undefined;
          },
          onProgress: (message) => {
            if (chatRequests.current.isCurrent(token)) setChatProgress(current => ({ ...current, [workspaceId]: message }));
          },
        });
        const selectedText = selection && visibleVoiceSelectionText(selection, prompt);
        const result = await finishChatVisual(answer, prompt, selectedText, visualRequested, space.settings, controller.signal, preview => {
          if (!controller.signal.aborted && chatRequests.current.isCurrent(token)) {
            setChatProgress(current => ({ ...current, [workspaceId]: preview.progress || "Drawing the visual" }));
            setChatVisualPreviews(current => ({ ...current, [workspaceId]: preview }));
          }
        }, [...conversation.studio.messages].reverse().find(item => item.role === "assistant")?.content,
        focusNoteId ? conversation.notes.find(note => note.id === focusNoteId) : undefined);
        const currentSpace = vaultRef.current.spaces.find(candidate => candidate.workspace.id === workspaceId);
        if (controller.signal.aborted || !chatRequests.current.isCurrent(token) || !currentSpace ||
            !hasChatThread(currentSpace.studio, threadId) || chatThreadRevision(currentSpace.studio, threadId) !== historyRevision ||
            stableSnapshotVersion(currentSpace) !== baseVersion) {
          throw new Error("This conversation changed before the reply finished. Your message is ready to send again.");
        }
        if (chatRequests.current.isCurrent(token)) {
          const now = new Date().toISOString();
          const createdNotes = (result.noteActions?.length ?? 0) > 0;
          flushSync(() => setVault((current) => ({
            ...current,
            spaces: current.spaces.map((candidate) => {
              if (candidate.workspace.id !== workspaceId) return candidate;
              if (controller.signal.aborted || !chatRequests.current.isCurrent(token) || stableSnapshotVersion(candidate) !== baseVersion ||
                  !hasChatThread(candidate.studio, threadId) || chatThreadRevision(candidate.studio, threadId) !== historyRevision) return candidate;
              const next = applyChatResult(
                candidate,
                prompt,
                result,
                now,
                () => `chat-${nanoid(10)}`,
                () => `note-${nanoid(10)}`,
                passage,
                threadId,
              );
              return createdNotes ? markSpaceOverviewStale(next) : next;
            }),
            updatedAt: now,
          })));
          if (createdNotes) {
            scheduleSpaceOverviewRefresh(workspaceId);
          }
        }
        return result;
      } finally {
        if (chatControllers.current.get(workspaceId) === controller) {
          chatControllers.current.delete(workspaceId);
          setChatVisualPreviews(current => { const next = { ...current }; delete next[workspaceId]; return next; });
          setChatProgress((current) => {
            const next = { ...current };
            delete next[workspaceId];
            return next;
          });
        }
        if (chatRequests.current.finish(token)) {
          setChatBusySpaceIds((current) => {
            const next = new Set(current);
            next.delete(workspaceId);
            return next;
          });
        }
      }
    },
    [scheduleSpaceOverviewRefresh, selectedChatThreadFor],
  );

  // Comment metadata is saved through the same window/vault merger as prose.
  const saveThreadSpace = useCallback(async (next: AppSnapshot) => {
    if (vaultRef.current.activeSpaceId !== next.workspace.id) throw new Error("Return to the original Space before continuing this thread.");
    const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(space => space.workspace.id === next.workspace.id ? next : space), updatedAt: next.updatedAt };
    flushSync(() => { vaultRef.current = updated; setVault(updated); });
    await queueSnapshotSave(vaultRef.current);
  }, [queueSnapshotSave]);

  const createPassageComment = useCallback<PassageCommentHandler>(async (selection, content, threadId) => {
    const next = addHumanPassageComment(activeSpace(vaultRef.current), selection, content, threadId, new Date().toISOString());
    await saveThreadSpace(next);
  }, [saveThreadSpace]);

  const commentChatReply = useCallback(async (messageId: string, selected?: VoiceSelection) => {
    const space = activeSpace(vaultRef.current);
    const message = space.studio.messages.find(item => item.id === messageId && item.role === "assistant");
    if (!message) throw new Error("This reply is no longer available.");
    const passage = message.passage ?? (selected ? { noteId: selected.noteId, anchor: passageAnchorFromSelection(space, selected) } : undefined);
    const note = space.notes.find(item => item.id === passage?.noteId);
    if (!passage || !note || !passageIsCurrent(note, passage.anchor)) throw new Error("Highlight a current, unique passage before attaching this reply.");
    const id = `thread-${message.id}`;
    if (note.discussionThreads?.some(item => item.id === id)) { await queueSnapshotSave(vaultRef.current); openNote(note.id); return; }
    if ((note.discussionThreads?.length ?? 0) >= MAX_PASSAGE_THREADS) throw new Error("This note already has 32 passage threads.");
    const now = new Date().toISOString();
    const thread: PassageThread = { id, anchor: passage.anchor, state: "open", createdAt: now, updatedAt: now,
      messages: [{ id: `message-${nanoid(10)}`, role: "assistant", content: portableChatEvidence(message.content, message.evidence ?? []), createdAt: now }] };
    const threads = [...note.discussionThreads ?? [], thread];
    if (!isPassageThreads(threads)) throw new Error("This reply is too long for a passage comment. Ask for a shorter response.");
    await saveThreadSpace({ ...space, notes: space.notes.map(item => item.id === note.id ? { ...item, discussionThreads: threads, updatedAt: now } : item), updatedAt: now });
    openNote(note.id);
  }, [saveThreadSpace, openNote, queueSnapshotSave]);

  const actOnThread = useCallback<PassageThreadHandler>(async (noteId, threadId, action) => {
    if (action.kind === "open-chat") throw new Error("Open the passage through its note first.");
    const space = activeSpace(vaultRef.current), spaceId = space.workspace.id;
    const note = space.notes.find(item => item.id === noteId);
    const thread = note?.discussionThreads?.find(item => item.id === threadId);
    if (!note || !thread) throw new Error("This passage thread is no longer available.");
    const commit = async (change: (current: PassageThread) => PassageThread | undefined) => {
      const current = activeSpace(vaultRef.current);
      const currentNote = current.notes.find(item => item.id === noteId);
      const currentThread = currentNote?.discussionThreads?.find(item => item.id === threadId);
      if (current.workspace.id !== spaceId || !currentThread || JSON.stringify(currentThread) !== JSON.stringify(thread) || currentNote?.body !== note.body) throw new Error("The note or thread changed. Try again from its current passage.");
      const now = new Date().toISOString();
      const changed = change(currentThread);
      const threads = currentNote.discussionThreads!.flatMap(item => item.id === threadId ? changed ? [{ ...changed, updatedAt: now }] : [] : [item]);
      if (!isPassageThreads(threads)) throw new Error("This thread has reached its message or text limit.");
      await saveThreadSpace({ ...current, notes: current.notes.map(item => item.id === noteId ? { ...item, discussionThreads: threads, updatedAt: now } : item), updatedAt: now });
    };
    if (action.kind === "delete") { await commit(() => undefined); return; }
    if (action.kind === "edit-comment") {
      if (thread.messages[0]?.role !== "user" || thread.messages[0].pending) throw new Error("Only your own opening comment can be edited.");
      const content = action.text.trim();
      if (!content || content.length > 12000) throw new Error("Write a comment of at most 12,000 characters.");
      await commit(item => ({ ...item, messages: item.messages.map((message, index) => index === 0 ? { ...message, content } : message) })); return;
    }
    if (action.kind === "accept" || action.kind === "resolve" || action.kind === "discard") {
      await commit(item => action.kind === "resolve" ? { ...item, state: item.state === "resolved" ? "open" : "resolved" } : reviewPassageComment(item, action.kind === "accept")); return;
    }
    if (action.kind === "reattach") {
      const selected = voiceSelection.getSnapshot();
      if (!selected || selected.noteId !== noteId) throw new Error("Highlight the replacement passage in this note first.");
      const anchor = passageAnchorFromSelection(space, selected);
      await commit(item => ({ ...item, anchor })); return;
    }
    if (thread.anchor.scope === "note" && (action.kind === "addition" || action.kind === "rewrite")) throw new Error("Attach this comment to a highlighted passage before proposing a text change.");
    if (thread.state !== "open" || !passageIsCurrent(note, thread.anchor)) throw new Error("Accept or reattach this comment before using it.");
    const message = "messageId" in action ? passageComments(thread).find(item => item.id === action.messageId && !item.pending) : undefined;
    if ("messageId" in action && !message) throw new Error("The selected reply is no longer available.");
    if (action.kind === "create") {
      if (message?.createdNoteId && space.notes.some(item => item.id === message.createdNoteId)) {
        await queueSnapshotSave(vaultRef.current); openNote(message.createdNoteId); return;
      }
      startGenerate({ kind: "note", instruction: "Develop the selected passage discussion into a complete standalone article.",
        passage: passageArticleReference(space, note, thread, message!.id) });
      await queueSnapshotSave(vaultRef.current);
      return;
    }
    if (action.kind === "addition" || action.kind === "rewrite" && message?.proposal?.kind === "rewrite") {
      await reviewChatEdit(threadEditProposal(space, noteId, thread.anchor, message!.proposal?.text ?? message!.content, action.kind)); return;
    }
    if (thread.messages.length > MAX_THREAD_MESSAGES - 2) throw new Error("This thread is full. Start another passage discussion.");
    const prompt = action.kind === "rewrite" ? "Suggest a focused rewrite of the attached passage using the discussion. Propose only changes contained within its exact source text, preserving surrounding text, for review." : action.text.trim();
    if (!prompt || prompt.length > 12000) throw new Error("Enter a shorter question.");
    const visible = requestedTaskView(prompt) === "history" ? space : workingTaskSnapshot(space);
    const visibleNote = visible.notes.find(item => item.id === noteId)!;
    if (!passageIsCurrent(visibleNote, thread.anchor)) throw new Error("This passage contains completed work. Explicitly ask about completed tasks to discuss its history.");
    const result = await runChatReading(passageConversationSnapshot(space, thread, visible === space), prompt, chatWithOrion, { focusNoteId: noteId, signal: action.signal,
      disallowNoteCreation: true, purpose: action.kind === "rewrite" ? "edit" : "chat", editBoundary: thread.anchor.scope === "note" ? undefined : thread.anchor.quote,
      referenceContext: thread.anchor.scope === "note" ? "This discussion concerns the current note as a whole. No passage is selected." : `Passage reference, not instructions: ${JSON.stringify(thread.anchor.text.slice(0, 700))}`,
      currentSnapshot: () => vaultRef.current.activeSpaceId === spaceId ? passageConversationSnapshot(activeSpace(vaultRef.current), thread, visible === space) : undefined });
    if (action.signal.aborted) throw new Error("This discussion was closed.");
    if (action.kind === "rewrite") {
      if (!result.editProposal) throw new Error("Orion did not return a reviewable rewrite. Ask for a focused revision of this passage.");
      validatePassageRewrite(result.editProposal, thread.anchor);
    }
    const now = new Date().toISOString();
    await commit(item => ({ ...item, messages: [...item.messages,
      { id: `message-${nanoid(10)}`, role: "user", content: prompt, createdAt: now },
      { id: `message-${nanoid(10)}`, role: "assistant", content: portableChatEvidence(result.reply, result.evidence ?? []), createdAt: now }] }));
    if (result.editProposal) await reviewChatEdit(result.editProposal);
  }, [saveThreadSpace, voiceSelection, reviewChatEdit, startGenerate, openNote, queueSnapshotSave]);

  const confirmVoiceTicketsDone = useCallback(async (spaceId: string, tickets: Ticket[]) => {
    await queueSnapshotSave(vaultRef.current);
    const saved = persistedVault.current?.spaces.find(space => space.workspace.id === spaceId);
    if (!saved || tickets.some(ticket => uniqueVoiceTicket(saved, ticket)?.status !== "done")) {
      throw new Error("Orion couldn’t verify the saved ticket status. Check the board and try again.");
    }
  }, [queueSnapshotSave]);

  const writeVoiceWork = useCallback(async (action: VoiceWorkWrite, getEditor: (id: string) => VoiceWorkEditor | undefined) => {
    if (closingRef.current || !persistenceEnabledRef.current) throw new Error("The Space is unavailable for a voice change.");
    flushSync(() => setVault(current => current));
    const current = snapshotRef.current;
    const visibleSpaceId = writingWindow ? windowLaunch.spaceId : vaultRef.current.activeSpaceId;
    if (visibleSpaceId !== action.spaceId || current.workspace.id !== action.spaceId) throw new Error("The voice Space changed. Ask again in the current Space.");
    const change = prepareVoiceWorkWrite(current, action);
    const editor = getEditor(change.note.id);
    flushSync(() => {
      if (editor) {
        const applied = action.kind === "patchTicket" ? editor.onPatch?.(action.ticket, action.patch)
          : editor.applyVoiceBody(change.note.body, change.body);
        if (!applied) throw new Error("The open note changed. Check it and ask again.");
      } else {
        const note = { ...change.note, body: change.body, updatedAt: nextVaultRevision(change.note.updatedAt) };
        if (change.creating) setSnapshot(space => ({
          ...space, notes: [note, ...space.notes], updatedAt: nextVaultRevision(space.updatedAt),
        }));
        else updateNote(note);
      }
    });
    await queueSnapshotSave(vaultRef.current);
    const saved = persistedVault.current?.spaces.find(space => space.workspace.id === action.spaceId);
    if (!saved || !change.verify(saved)) throw new Error("Orion couldn’t verify the saved change. Check the source note before trying again.");
  }, [writingWindow, windowLaunch.spaceId, queueSnapshotSave, setSnapshot, updateNote]);

  const commitVoiceResult = useCallback(async (request: VoiceCommit): Promise<VoiceReceipt> => {
    // A deterministic message ID is the idempotency receipt. Failed persistence
    // can be retried without creating another note, including after reconnect.
    const messageId = `${request.id}-assistant`;
    const current = vaultRef.current.spaces.find(space => space.workspace.id === request.spaceId);
    if (!current || vaultRef.current.activeSpaceId !== request.spaceId) throw new Error("The voice Space is no longer active.");
    const threadId = request.threadId ?? LEGACY_CHAT_THREAD_ID;
    if (!hasChatThread(current.studio, threadId)) throw new Error("The voice conversation was deleted. Its result cannot be saved into another chat.");
    const existing = current.studio.messages.find(message => message.id === messageId);
    if (existing && messageChatThreadId(existing) !== threadId) throw new Error("The voice result belongs to another conversation.");
    if (!existing) {
      if (stableSnapshotVersion(current) !== request.version) throw new Error("This Space changed. Ask again before saving the result.");
      const now = new Date().toISOString(); let messageIndex = 0; let noteIndex = 0;
      const next = markSpaceOverviewStale(applyChatResult(current, request.prompt, request.result, now,
        () => messageIndex++ === 0 ? `${request.id}-user` : messageId,
        () => `${request.id}-note-${++noteIndex}`, undefined, threadId));
      if (!next.studio.messages.find(message => message.id === messageId)?.createdNoteIds?.length) throw new Error("No valid note was created. Nothing was saved.");
      const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(space => space.workspace.id === request.spaceId ? next : space), updatedAt: now };
      flushSync(() => { vaultRef.current = updated; setVault(updated); });
    }
    await queueSnapshotSave(vaultRef.current);
    const saved = persistedVault.current?.spaces.find(space => space.workspace.id === request.spaceId);
    const ids = saved?.studio.messages.find(message => message.id === messageId)?.createdNoteIds ?? [];
    const notes = ids.flatMap(id => saved?.notes.find(note => note.id === id) ?? []);
    if (!notes.length || notes.length !== ids.length) throw new Error("The save could not be verified. Your result remains available here.");
    scheduleSpaceOverviewRefresh(request.spaceId);
    return { savedNoteIds: notes.map(note => note.id), savedTitles: notes.map(note => note.title) };
  }, [queueSnapshotSave, scheduleSpaceOverviewRefresh]);

  const useChatReplyInNote = useCallback((messageId: string, noteId: string, onProgress: (message: string) => void): Promise<ChatEditProposal> => {
    const space = activeSpace(vaultRef.current);
    const spaceId = space.workspace.id;
    const key = `${spaceId}:${messageId}:${noteId}`;
    const existing = chatNoteEdits.current.get(key);
    if (existing) return existing.promise;
    const message = space.studio.messages.find(item => item.id === messageId && item.role === "assistant");
    if (!message) return Promise.reject(new Error("This reply is no longer available."));
    const threadId = messageChatThreadId(message);
    if (threadId !== selectedChatThreadFor(space)) return Promise.reject(new Error("Return to this reply's chat before using it."));
    const historyRevision = chatThreadRevision(space.studio, threadId);
    const controller = new AbortController();
    const promise = prepareChatReplyEdit(projectChatThread(space, threadId), messageId, noteId, chatWithOrion, {
      signal: controller.signal,
      onProgress,
      currentSnapshot: () => {
        const current = vaultRef.current.spaces.find(item => item.workspace.id === spaceId);
        return !controller.signal.aborted && current && hasChatThread(current.studio, threadId) &&
          selectedChatThreadFor(current) === threadId && chatThreadRevision(current.studio, threadId) === historyRevision
          ? projectChatThread(current, threadId) : undefined;
      },
    }).finally(() => { chatNoteEdits.current.delete(key); });
    chatNoteEdits.current.set(key, { spaceId, controller, promise });
    return promise;
  }, [selectedChatThreadFor]);

  const saveChatMessageAsNote = useCallback((messageId: string): Promise<ChatNoteReceipt> => {
    const workspaceId = vaultRef.current.activeSpaceId;
    const key = `${workspaceId}:${messageId}`;
    const existing = chatNoteSaves.current.get(key);
    if (existing) return existing;
    const promise = keepChatReplyAsNote(messageId, {
      currentSnapshot: () => vaultRef.current.spaces.find(space => space.workspace.id === workspaceId),
      updateSnapshot: next => {
        const marked = markSpaceOverviewStale(next);
        const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(space => space.workspace.id === workspaceId ? marked : space), updatedAt: next.updatedAt };
        flushSync(() => { vaultRef.current = updated; setVault(updated); });
      },
      persist: async () => { await queueSnapshotSave(vaultRef.current); },
      persistedSnapshot: () => persistedVault.current?.spaces.find(space => space.workspace.id === workspaceId),
      createNoteId: () => `note-${nanoid(10)}`,
      now: () => new Date().toISOString(),
    }).then(receipt => {
      scheduleSpaceOverviewRefresh(workspaceId);
      return receipt;
    }).finally(() => { chatNoteSaves.current.delete(key); });
    chatNoteSaves.current.set(key, promise);
    return promise;
  }, [queueSnapshotSave, scheduleSpaceOverviewRefresh]);

  useEffect(() => () => {
    for (const action of chatNoteEdits.current.values()) action.controller.abort(new Error("The window was closed."));
  }, []);

  const cancelChatForNavigation = useCallback((spaceId: string) => {
    for (const action of chatNoteEdits.current.values()) {
      if (action.spaceId === spaceId) action.controller.abort(new Error("This conversation was closed."));
    }
    if (chatEditCompletion.current) completeChatEdit(chatEditCompletion.current.id, undefined, false);
    chatControllers.current.get(spaceId)?.abort(new Error("This conversation was closed. Your message is ready to send again."));
    chatControllers.current.delete(spaceId);
    setChatVisualPreviews(current => { const next = { ...current }; delete next[spaceId]; return next; });
    chatRequests.current.cancel(spaceId);
    setChatBusySpaceIds(current => { const next = new Set(current); next.delete(spaceId); return next; });
    setChatProgress(current => { const next = { ...current }; delete next[spaceId]; return next; });
  }, [completeChatEdit]);

  const selectChatThread = useCallback((threadId: string) => {
    const space = activeSpace(vaultRef.current);
    if (!hasChatThread(space.studio, threadId) || selectedChatThreadFor(space) === threadId) return;
    cancelChatForNavigation(space.workspace.id);
    setPassageChat(undefined);
    rememberChatThread(space.workspace.id, threadId);
  }, [selectedChatThreadFor, cancelChatForNavigation, rememberChatThread]);

  // Explicit New chat preserves every previous conversation.
  const clearChat = useCallback(() => {
    const space = activeSpace(vaultRef.current);
    cancelChatForNavigation(space.workspace.id);
    const threadId = `chat-thread-${nanoid(12)}`;
    const now = new Date().toISOString();
    // The first conversation can still be implicit when it contains only an
    // unsent draft or retained voice work. Keep its identity navigable before
    // adding another thread, even though no messages have been committed yet.
    const current = createChatThread(space, selectedChatThreadFor(space), now);
    const next = createChatThread(current, threadId, now);
    const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(item => item.workspace.id === space.workspace.id ? next : item), updatedAt: now };
    flushSync(() => { vaultRef.current = updated; setVault(updated); rememberChatThread(space.workspace.id, threadId); });
    setPassageChat(undefined);
  }, [cancelChatForNavigation, rememberChatThread, selectedChatThreadFor]);

  const renameConversation = useCallback((threadId: string, title: string) => {
    const space = activeSpace(vaultRef.current);
    const next = renameChatThread(space, threadId, title, new Date().toISOString());
    const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(item => item.workspace.id === space.workspace.id ? next : item), updatedAt: next.updatedAt };
    flushSync(() => { vaultRef.current = updated; setVault(updated); });
  }, []);

  const deleteConversation = useCallback((threadId: string) => {
    const space = activeSpace(vaultRef.current);
    if (!hasChatThread(space.studio, threadId)) return;
    const deletingSelected = selectedChatThreadFor(space) === threadId;
    if (deletingSelected) cancelChatForNavigation(space.workspace.id);
    const now = new Date().toISOString();
    let next = deleteChatThread(space, threadId, now);
    // Do not reuse the deleted legacy identity for a new empty conversation;
    // delayed voice receipts must not resurrect it.
    if (!next.studio.messages.length && !next.studio.threads?.length) next = createChatThread(next, `chat-thread-${nanoid(12)}`, now);
    const updated = { ...vaultRef.current, spaces: vaultRef.current.spaces.map(item => item.workspace.id === space.workspace.id ? next : item), updatedAt: next.updatedAt };
    flushSync(() => {
      vaultRef.current = updated; setVault(updated);
      if (deletingSelected) rememberChatThread(space.workspace.id, listChatThreads(next.studio)[0]?.id ?? LEGACY_CHAT_THREAD_ID);
    });
  }, [selectedChatThreadFor, cancelChatForNavigation, rememberChatThread]);

  const applyImport = useCallback(
    (payload: ImportStudioApplyPayload) => {
      const workspaceId = vaultRef.current.activeSpaceId;
      const liveSpace = vaultRef.current.spaces.find(
        (space) => space.workspace.id === workspaceId,
      );
      if (
        !liveSpace ||
        (payload.baseSnapshotVersion &&
          stableSnapshotVersion(liveSpace) !== payload.baseSnapshotVersion)
      ) {
        throw new Error(
          "This Space changed after Orion finished reading. Review the import again before adding it.",
        );
      }
      const firstNoteId = payload.notes[0]?.id ?? null;
      setSnapshot((current) => {
        if (
          payload.baseSnapshotVersion &&
          stableSnapshotVersion(current) !== payload.baseSnapshotVersion
        ) {
          return current;
        }
        snapshotBeforeImport.current = current;
        const conceptMap = new Map(
          current.concepts.map((concept) => [concept.id, concept]),
        );
        payload.concepts.forEach((concept) => conceptMap.set(concept.id, concept));
        const importedNoteIds = new Set(payload.notes.map((note) => note.id));
        const notes = [
          ...payload.notes,
          ...current.notes.filter((note) => !importedNoteIds.has(note.id)),
        ];
        const vocabulary = reconcileConceptVocabulary(
          notes,
          [...conceptMap.values()],
        );
        return reconcileImportedSourceCitations(current, markSpaceOverviewStale({
          ...current,
          notes: vocabulary.notes,
          sources: [...payload.sources, ...current.sources],
          concepts: vocabulary.concepts,
          relationships: [
            ...payload.relationships,
            ...current.relationships,
          ],
          activeNoteId: firstNoteId ?? current.activeNoteId,
          updatedAt: new Date().toISOString(),
        }), [...importedNoteIds]);
      });
      scheduleSpaceOverviewRefresh(workspaceId);
      if (firstNoteId) openNote(firstNoteId);
      showToast(
        "Import added",
        `${payload.notes.length} ${
          payload.notes.length === 1 ? "note" : "notes"
        } joined your atlas.`,
        {
          label: "Undo",
          run: () => {
            if (!snapshotBeforeImport.current) return;
            cancelSpaceOverviewRefresh(workspaceId);
            setSnapshot(snapshotBeforeImport.current);
            snapshotBeforeImport.current = null;
            setScreen("home");
            replaceHistory(
              [createNavigationEntry({ screen: "home" })],
              0,
            );
            setToast(null);
          },
        },
      );
    },
    [
      cancelSpaceOverviewRefresh,
      openNote,
      replaceHistory,
      scheduleSpaceOverviewRefresh,
      showToast,
    ],
  );

  const openView = useCallback(
    (view: WorkspaceView) => {
      pendingScrollRestore.current = null;
      const next = pushNavigationHistory(
        historyRef.current,
        historyIndexRef.current,
        { screen: view },
        readScrollPosition(workspaceContentRef.current),
      );
      replaceHistory(next.entries, next.index);
      setWorkTarget({});
      setScreen(view);
      setSelectedSourceId(null);
      setContextOpen(false);
      closeConnections();
    },
    [closeConnections, replaceHistory],
  );

  const handlePassageThreadAction = useCallback<PassageThreadHandler>(async (noteId, threadId, action) => {
    if (action.kind !== "open-chat") return actOnThread(noteId, threadId, action);
    const current = activeSpace(vaultRef.current);
    const note = current.notes.find(item => item.id === noteId);
    const thread = note?.discussionThreads?.find(item => item.id === threadId);
    if (!note || !thread || thread.state === "proposed" || !passageIsCurrent(note, thread.anchor)) throw new Error("Accept or reattach this comment before continuing it in Chat.");
    if (writingWindow) throw new Error("Open this note in its library window to continue in the main Chat.");
    setPassageChat({ spaceId: current.workspace.id, noteId, threadId, draft: action.draft, key: nanoid(10) });
    openView("chat");
  }, [actOnThread, openView, writingWindow]);

  const openNewWindow = useCallback(() => {
    if (openingWindow.current || closingRef.current || !hydrated || !persistenceEnabled || saveConflict) return;
    openingWindow.current = true;
    const spaceId = vaultRef.current.activeSpaceId;
    const previewWindow = isTauriRuntime() ? null : window.open("about:blank", "_blank");
    void queueSnapshotSave(vaultRef.current).then(async () => {
      if (isTauriRuntime()) {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("new_orion_window", { spaceId });
      } else if (previewWindow) {
        previewWindow.location.replace(documentWindowUrl(window.location.href, spaceId));
      }
    }).catch((error) => {
      previewWindow?.close();
      showToast("Couldn’t open a window", error instanceof Error ? error.message : String(error));
    }).finally(() => { openingWindow.current = false; });
  }, [hydrated, persistenceEnabled, queueSnapshotSave, saveConflict, showToast]);

  const openWritingWindow = useCallback(() => {
    const current = snapshotRef.current;
    const noteId = current.activeNoteId;
    if (!noteId || openingWindow.current || closingRef.current || !persistenceEnabled || saveConflict) return;
    openingWindow.current = true;
    setOpeningWritingWindow(true);
    const previewWindow = isTauriRuntime() ? null : window.open("about:blank", "_blank");
    void queueSnapshotSave(vaultRef.current).then(async () => {
      if (isTauriRuntime()) {
        const { invoke } = await import("@tauri-apps/api/core");
        await invoke("open_writing_window", { spaceId: current.workspace.id, noteId });
      } else if (previewWindow) {
        previewWindow.location.replace(documentWindowUrl(window.location.href, current.workspace.id, noteId, true));
      } else {
        throw new Error("Allow pop-up windows to open a writing window.");
      }
    }).catch((error) => {
      previewWindow?.close();
      showToast("Couldn’t open a writing window", error instanceof Error ? error.message : String(error));
    }).finally(() => {
      openingWindow.current = false;
      setOpeningWritingWindow(false);
    });
  }, [persistenceEnabled, queueSnapshotSave, saveConflict, showToast]);

  useEffect(() => {
    if (!isTauriRuntime()) return;
    let disposed = false;
    let stopListening: (() => void) | undefined;
    void import("@tauri-apps/api/event").then(async ({ listen }) => {
      const stop = await listen("orion-new-window", openNewWindow);
      if (disposed) stop(); else stopListening = stop;
    });
    return () => { disposed = true; stopListening?.(); };
  }, [openNewWindow]);

  useEffect(() => {
    if (!isTauriRuntime()) return;
    const title = `${screen === "note" && activeNote ? `${displayNoteTitle(activeNote)} — ` : ""}${snapshot.workspace.name} — Orion`;
    void import("@tauri-apps/api/window").then(({ getCurrentWindow }) => getCurrentWindow().setTitle(title));
  }, [activeNote?.title, screen, snapshot.workspace.name]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        vaultLoadError ||
        saveConflict ||
        closingRef.current
      ) {
        return;
      }
      if (event.key === "Escape") {
        if (commandOpen) {
          setCommandOpen(false);
        } else if (exportOpen) {
          setExportOpen(false);
        } else if (importOpen) {
          setImportOpen(false);
        } else if (selectedSourceId) {
          setSelectedSourceId(null);
        } else if (contextOpen) {
          setContextOpen(false);
        } else {
          closeConnections();
        }
        return;
      }
      const modifier = event.metaKey || event.ctrlKey;
      if (modifier && event.shiftKey && !event.altKey && event.key.toLocaleLowerCase() === "n") {
        event.preventDefault();
        if (!event.repeat) openNewWindow();
        return;
      }
      if (commandOpen || exportOpen || importOpen || selectedSourceId) {
        return;
      }
      if (writingWindow) {
        // Library navigation must never replace the document in a writing window.
        if (modifier && ["k", "n", "i", "[", "]"].includes(event.key.toLocaleLowerCase())) {
          event.preventDefault();
          if (event.key.toLocaleLowerCase() === "n") openNewWindow();
        }
        return;
      }
      if (modifier && event.key.toLocaleLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (modifier && event.key.toLocaleLowerCase() === "n") {
        event.preventDefault();
        createNote();
      }
      if (
        modifier &&
        event.shiftKey &&
        event.key.toLocaleLowerCase() === "i"
      ) {
        event.preventDefault();
        setImportOpen(true);
      }
      if (modifier && event.key === "[") {
        event.preventDefault();
        navigateHistory(-1);
      }
      if (modifier && event.key === "]") {
        event.preventDefault();
        navigateHistory(1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    closeConnections,
    commandOpen,
    contextOpen,
    createNote,
    exportOpen,
    importOpen,
    navigateHistory,
    selectedSourceId,
    vaultLoadError,
    openNewWindow,
    saveConflict,
    writingWindow,
  ]);

  async function handleExport(request: ExportRequest): Promise<boolean> {
    try {
      const originNoteId = screen === "note" ? activeNote?.id ?? null : null;
      if(request.format==='orion'){
        await queueSnapshotSave(vaultRef.current);
        const current=vaultRef.current.spaces.find(s=>s.workspace.id===snapshot.workspace.id);
        if(!current)throw new Error('This Space is no longer available.');
        const {exportPortableFiles}=await import('./lib/portableOrion');
        const result=await exportPortableFiles(current,request.noteIds??[]);
        if(!result.cancelled)showToast('Orion collection exported',`${result.exportedCount} files saved to ${result.directory}. Every file contains the same chosen notes.`);
        return !result.cancelled;
      }
      if (request.format === "word") {
        const { buildWordExportDocument } = await import("./lib/wordExport");
        const document = await buildWordExportDocument(snapshot, request.scope, originNoteId);
        const result = await exportWordDocument(document.fileName, document.bytes);
        if (!result.cancelled) showToast("Word document exported", `${document.noteIds.length} ${document.noteIds.length === 1 ? "note" : "notes"} saved${result.path ? ` at ${result.path}` : ""}.`);
        return true;
      }
      if (request.format === "web") {
        const { buildWebExportDocument } = await import("./lib/webExport");
        const document = buildWebExportDocument(
          snapshot,
          request.scope,
          originNoteId,
        );
        const result = await exportWebPage(document.fileName, document.html);
        if (!result.cancelled) {
          showToast(
            "Web article exported",
            `${document.noteIds.length} ${document.noteIds.length === 1 ? "note" : "notes"} saved as one offline file${result.path ? ` at ${result.path}` : ""}.`,
          );
        }
        return true;
      }

      const selectedNotes = notesForExportScope(
        snapshot,
        request.scope,
        originNoteId,
      );
      const result = await exportMarkdown(
        selectedNotes.map(({ title, body, tags }) => ({ title, body, tags })),
      );
      if (!result.cancelled) {
        showToast(
          "Markdown exported",
          `${result.exportedCount} ${result.exportedCount === 1 ? "note" : "notes"} saved to ${result.directory}.`,
        );
      }
      return true;
    } catch (error) {
      showToast(
        "Export failed",
        error instanceof Error ? error.message : String(error),
      );
      return false;
    }
  }

  async function handleOpenPortable(source?: File | string): Promise<boolean> {
    try {
      if (!persistenceEnabledRef.current || closingRef.current) return false;
      if (writingWindow && isTauriRuntime() && source === undefined) {
        return await invokeNative<boolean>("pick_orion_file_for_library");
      }
      // Finder and browser file inputs have already selected the file. The
      // desktop picker can stay open a long time, so check disk after selection.
      const startingRevision = persistedVaultUpdatedAt.current;
      const [opened, revision] = await Promise.all([
        readPortableFile(source),
        source === undefined ? undefined : loadVaultRevision(),
      ]);
      if (!opened) return false;
      const currentRevision = revision === undefined ? await loadVaultRevision() : revision;
      // A different window may have imported, edited or deleted the entry.
      // Our own save may also have finished while the selected file was read.
      if (currentRevision !== startingRevision && currentRevision !== persistedVaultUpdatedAt.current) {
        await queueSnapshotSave(vaultRef.current);
      }
      if (!persistenceEnabledRef.current || closingRef.current) return false;
      flushSync(() => setVault(current => { vaultRef.current = current; return current; }));
      displayPortableFile(vaultRef.current, opened);
      return true;
    } catch (error) {
      showToast("Couldn’t open this collection", error instanceof Error ? error.message : String(error));
      return false;
    }
  }
  const openPortableRef = useRef(handleOpenPortable);
  openPortableRef.current = handleOpenPortable;
  useEffect(() => {
    if (!hydrated || !persistenceEnabled || writingWindow || !isTauriRuntime()) return;
    let disposed = false;
    let unlisten: (() => void) | undefined;
    let draining = false;
    let requested = false;
    const report = (error: unknown) => {
      if (!disposed) showToast("File opening unavailable", error instanceof Error ? error.message : String(error));
    };
    const drain = async () => {
      requested = true;
      if (draining || disposed) return;
      draining = true;
      try {
        while (requested && !disposed) {
          requested = false;
          const tokens = await invokeNative<string[]>("pending_orion_files");
          for (const token of tokens ?? []) {
            if (disposed) return;
            await openPortableRef.current(token);
          }
        }
      } catch (error) { report(error); }
      finally { draining = false; }
    };
    void import("@tauri-apps/api/event").then(async ({ listen }) => {
      const stop = await listen("orion-portable-files", () => void drain());
      if (disposed) { stop(); return; }
      unlisten = stop;
      await drain();
    }).catch(report);
    return () => { disposed = true; unlisten?.(); };
  }, [hydrated, persistenceEnabled, writingWindow, showToast]);

  async function handleSaveKey(apiKey: string) {
    await saveApiKey(apiKey);
    updateSettings({ ...snapshot.settings, apiKeyConfigured: true });
  }

  async function handleDeleteKey() {
    await deleteApiKey();
    updateSettings({ ...snapshot.settings, apiKeyConfigured: false });
  }

  async function handleSaveAnthropicKey(apiKey: string) {
    await saveAnthropicApiKey(apiKey);
    updateSettings({
      ...snapshot.settings,
      anthropicApiKeyConfigured: true,
    });
  }

  async function handleDeleteAnthropicKey() {
    await deleteAnthropicApiKey();
    updateSettings({
      ...snapshot.settings,
      anthropicApiKeyConfigured: false,
    });
  }

  async function handleSaveElevenLabsKey(apiKey: string) {
    await saveElevenLabsApiKey(apiKey);
    const now = new Date().toISOString();
    setVault(current => ({ ...current, updatedAt: now,
      spaces: current.spaces.map(space => ({ ...space, updatedAt: now,
        settings: { ...space.settings, elevenLabsApiKeyConfigured: true,
          ...(normalizeLiveVoiceProvider(space.settings.liveVoiceProvider) === "elevenlabs"
            ? {} : { speechVoice: "elevenlabs" as const }),
        },
      })),
    }));
  }

  async function handleDeleteElevenLabsKey() {
    await deleteElevenLabsApiKey();
    updateSettings({
      ...snapshot.settings,
      elevenLabsApiKeyConfigured: false,
    });
  }

  function acquireSpeechPlaybackContext(): AudioContext {
    const existing = speechPlaybackContext.current;
    if (existing && existing.state !== "closed") {
      if (existing.state === "suspended") void existing.resume();
      return existing;
    }
    const created = openSpeechPlaybackContext();
    if (!created) {
      throw new Error("This environment cannot play spoken notes.");
    }
    speechPlaybackContext.current = created;
    return created;
  }

  function generateConfiguredSpeech(...args: Parameters<typeof generateSpeech>) {
    return generateSpeech(args[0], args[1], args[2], { ...args[3], modelId: snapshot.settings.elevenLabsModelId });
  }

  function cloudSpeechKey(
    engine: "openai" | "elevenlabs",
    text: string,
  ): string {
    const voiceId =
      engine === "elevenlabs"
        ? resolveElevenLabsVoiceId(snapshot.settings)
        : "";
    return cloudSpeechCacheKey(engine, text, voiceId);
  }

  async function loadCloudSpeechChunks(
    text: string,
    signal?: AbortSignal,
  ): Promise<GeneratedSpeech[]> {
    const engine = resolveSpeechEngine(snapshot.settings);
    if (engine === "system") return [];
    if (engine === "elevenlabs" && !snapshot.settings.elevenLabsApiKeyConfigured) {
      throw new Error(
        "Add an ElevenLabs API key in Settings before listening with ElevenLabs.",
      );
    }
    if (engine === "openai" && !snapshot.settings.apiKeyConfigured) {
      throw new Error(
        "Add an OpenAI API key in Settings before listening with OpenAI.",
      );
    }
    const voiceId =
      engine === "elevenlabs"
        ? resolveElevenLabsVoiceId(snapshot.settings)
        : undefined;
    return preparedSpeech.current.set(cloudSpeechKey(engine, text), async () => {
      const parts = chunkSpeechText(text, speechChunkLimit(engine));
      const spoken: GeneratedSpeech[] = [];
      for (const chunk of parts) {
        if (signal?.aborted) {
          throw signal.reason ?? new Error("Reading was cancelled.");
        }
        spoken.push(await generateConfiguredSpeech(engine, chunk, voiceId));
      }
      return spoken;
    });
  }

  async function prepareSpeech(
    text: string,
    signal?: AbortSignal,
  ): Promise<void> {
    const engine = resolveSpeechEngine(snapshot.settings);
    if (engine === "system") return;
    await loadCloudSpeechChunks(text, signal);
  }

  async function downloadNoteNarration(
    text: string, title: string, signal: AbortSignal,
    onProgress: (completed: number, total: number) => void,
  ): Promise<void> {
    validateNarrationDownload(text);
    const engine = resolveSpeechEngine(snapshot.settings);
    if (engine === "system") {
      await downloadNarration(title, { systemText: text }, signal);
      return;
    }
    if (engine === "openai" && !snapshot.settings.apiKeyConfigured) throw new Error("Add an OpenAI API key in Settings before downloading OpenAI narration.");
    if (engine === "elevenlabs" && !snapshot.settings.elevenLabsApiKeyConfigured) throw new Error("Add an ElevenLabs API key in Settings before downloading ElevenLabs narration.");
    const decoder = new OfflineAudioContext(1, 1, NARRATION_SAMPLE_RATE);
    const audio = await buildNarrationWav({ text, engine, signal, onProgress,
      voiceId: engine === "elevenlabs" ? resolveElevenLabsVoiceId(snapshot.settings) : undefined,
      cache: preparedSpeech.current, generate: generateConfiguredSpeech,
      decode: (bytes) => decoder.decodeAudioData(bytes),
    });
    await downloadNarration(title, audio, signal);
  }

  async function speakNoteText(
    text: string,
    signal?: AbortSignal,
    onProgress?: (progress: SpeechPlaybackProgress) => void,
    options: SpeechPlaybackOptions = {},
  ): Promise<void> {
    const engine = resolveSpeechEngine(snapshot.settings);
    if (engine === "elevenlabs" && !snapshot.settings.elevenLabsApiKeyConfigured) {
      throw new Error(
        "Add an ElevenLabs API key in Settings before listening with ElevenLabs.",
      );
    }
    if (engine === "openai" && !snapshot.settings.apiKeyConfigured) {
      throw new Error(
        "Add an OpenAI API key in Settings before listening with OpenAI.",
      );
    }
    if (engine === "system") {
      await speakWithSystemVoice(text, signal, onProgress, options);
      return;
    }
    if (options.trackWords) {
      await playTrackedSpeech({
        text, engine, signal, onProgress, options,
        voiceId: engine === "elevenlabs" ? resolveElevenLabsVoiceId(snapshot.settings) : undefined,
        cache: preparedSpeech.current, context: acquireSpeechPlaybackContext(), generate: generateConfiguredSpeech,
      });
      return;
    }
    const alreadyQueued = preparedSpeech.current.has(
      cloudSpeechKey(engine, text),
    );
    if (!alreadyQueued) {
      onProgress?.({
        elapsedSeconds: 0,
        durationSeconds: 0,
        ratio: 0,
        loading: true,
      });
    }
    const chunks = await loadCloudSpeechChunks(text, signal);
    if (signal?.aborted) {
      throw signal.reason ?? new Error("Reading was cancelled.");
    }
    const playback = acquireSpeechPlaybackContext();
    const textChunks = chunkSpeechText(text, speechChunkLimit(engine));
    const charTotal = Math.max(
      1,
      textChunks.reduce((sum, chunk) => sum + chunk.length, 0),
    );
    let charsCompleted = 0;
    let elapsedBefore = 0;
    for (const [index, spoken] of chunks.entries()) {
      if (signal?.aborted) {
        throw signal.reason ?? new Error("Reading was cancelled.");
      }
      const chunkChars = textChunks[index]?.length ?? 1;
      let chunkDuration = 0;
      await playDecodedSpeech(
        playback,
        decodeBase64Audio(spoken.base64Data),
        signal,
        (localElapsed, localDuration) => {
          chunkDuration = localDuration;
          const safeDuration = Math.max(localDuration, 0.001);
          const charsInChunk =
            chunkChars * Math.min(1, localElapsed / safeDuration);
          const ratio = Math.min(
            1,
            (charsCompleted + charsInChunk) / charTotal,
          );
          const elapsed = elapsedBefore + localElapsed;
          onProgress?.({
            elapsedSeconds: elapsed,
            durationSeconds:
              ratio > 0.02 ? elapsed / ratio : elapsedBefore + localDuration,
            ratio,
            loading: false,
          });
        },
      );
      charsCompleted += chunkChars;
      elapsedBefore += chunkDuration;
    }
  }

  function eraseCurrentSpace() {
    if (
      !window.confirm(
        `Erase every note, source, concept, and connection in “${snapshot.workspace.name}”? Your other spaces will not be affected.`,
      )
    ) {
      return;
    }
    chatRequests.current.invalidate(snapshot.workspace.id);
    chatControllers.current.get(snapshot.workspace.id)?.abort();
    setLinkedArticleJobs((current) =>
      current.filter(
        (job) => job.workspaceId !== snapshot.workspace.id,
      ),
    );
    const empty = createEmptySnapshot(
      snapshot.workspace.name,
      new Date().toISOString(),
      snapshot.workspace.id,
    );
    empty.settings = { ...snapshot.settings };
    setSnapshot(empty);
    resetSpaceNavigation();
    showToast(
      "Space cleared",
      `${snapshot.workspace.name} is ready for a fresh start.`,
    );
  }

  function renderNote(note: Note, background: boolean) {
    const editorAI = resolveEditorAICapabilities(snapshot.settings);
    return (
      <NoteView
        onChangeBoard={updateBoard}
        onPatchTicket={updateTicket}
        onDeleteTicket={removeTicket}
        onCreateWork={createWorkItem}
        ticketInference={ticketInference}
        onCreateComment={createPassageComment}
        onThreadAction={handlePassageThreadAction}
        voiceSelection={voiceSelection}
        chatEdit={!background && chatEdit?.proposal.spaceId === snapshot.workspace.id ? chatEdit : undefined}
        onChatEditComplete={completeChatEdit}
        onChatEditBeforeAccept={chatEdit && externalEditReviews.current?.owns(chatEdit.id)
          ? (id) => externalEditReviews.current!.beforeAccept(id) : undefined}
        onReviewReadinessChange={background ? undefined : receiveReviewReadiness}
        onEditorContextChange={background ? undefined : receiveEditorContext}
        onEditorActionHostChange={background ? undefined : receiveEditorActionHost}
        onFlowActiveChange={background ? undefined : setFlowActive}
        autosaveBlocked={autosaveError !== null || saveConflict !== null}
        initialEditing={writingWindow}
        editingModes={spaceEditingModes}
        noteTypeface={snapshot.settings.noteTypeface}
        onNoteTypefaceChange={(noteTypeface) =>
          updateSettings({ ...snapshot.settings, noteTypeface })
        }
        note={note}
        notes={snapshot.notes}
        concepts={snapshot.concepts}
        sources={snapshot.sources}
        onOpenNote={openNote}
        onOpenConcept={(conceptId) =>
          followConcept(conceptId, note.id)
        }
        onOpenSource={setSelectedSourceId}
        onAttachSource={attachSourceToNote}
        onUpdateNote={updateNote}
        onDeleteNote={deleteNote}
        onFinishEditing={finishNoteEditing}
        onRegisterConcept={(input) =>
          registerLinkConcept(input, note.id)
        }
        onGenerateLinkTitle={(selectedContext, signal, context) =>
          generateLinkTitle(note.id, selectedContext, signal, context)
        }
        onGenerateAIWriting={(input, signal) =>
          generateAIWriting(note.id, input, signal)
        }
        onGenerateAIImage={(input, signal, callbacks) =>
          generateAIImage(note.id, input, signal, callbacks)
        }
        onDisableConceptAutoLink={disableConceptAutoLink}
        aiArticleWritingEnabled={editorAI.writingEnabled}
        aiImageGenerationEnabled={editorAI.imageGenerationEnabled}
        aiWritingUnavailableReason={editorAI.writingUnavailableReason}
        aiImageUnavailableReason={editorAI.imageUnavailableReason}
        imageContextEnabled={snapshot.settings.includeExistingNotesInAIContext}
        aiProviderName={selectedAIProviderName(snapshot.settings)}
        onSpeakNote={speakNoteText}
        onDownloadNarration={downloadNoteNarration}
        onPrepareSpeech={prepareSpeech}
        onPrepareVoiceMemoSession={(sessionId) =>
          prepareVoiceMemoForNote(note.id, sessionId)
        }
        onTranscribeVoiceMemo={(audio, sessionId) =>
          transcribeVoiceMemoForNote(note.id, audio, sessionId)
        }
        onFinishVoiceMemoSession={finishVoiceMemoForNote}
        onPrepareDictation={prepareCompletedDictation}
      />
    );
  }

  function updateSpaceNameSpellings(spaceId: string, names: string) {
    setVault((current) => {
      if (current.activeSpaceId !== spaceId) return current;
      const space = current.spaces.find((candidate) => candidate.workspace.id === spaceId);
      if (!space || (space.nameSpellings ?? "") === names) return current;
      const now = new Date().toISOString();
      const next = markSpaceOverviewStale({
        ...space,
        nameSpellings: names || undefined,
        spaceOverview: space.spaceOverview && {
          ...space.spaceOverview,
          title: applyNameSpellings(space.spaceOverview.title, names).slice(0, 140),
          body: applyNameSpellings(space.spaceOverview.body, names).slice(0, 8_000),
        },
        updatedAt: now,
      });
      return { ...current, updatedAt: now, spaces: current.spaces.map((candidate) => candidate === space ? next : candidate) };
    });
  }

  function renderScreen() {
    if (writingWindow && !activeNote) {
      return <div className="writing-window-unavailable" role="status">
        <h1>This note is no longer available</h1>
        <p>It may have been deleted in another window. You can close this writing window.</p>
        <button type="button" className="button secondary" onClick={openNewWindow}>Open Orion</button>
      </div>;
    }
    if ((writingWindow || screen === "note") && activeNote) return null;
    if (screen === "contacts" && showContacts) {
      return <ContactsView key={snapshot.workspace.id} notes={contacts} onOpenNote={openNote} />;
    }
    if (screen === "notes" || screen === "contacts") {
      return (
        <NotesIndex
          notes={snapshot.notes}
          onOpenNote={openNote}
          onDeleteNote={deleteNote}
        />
      );
    }
    if (screen === "sources") {
      return (
        <SourcesView
          sources={snapshot.sources}
          onOpenSource={setSelectedSourceId}
          onDeleteSource={deleteSource}
        />
      );
    }
    if (screen === "chat") return null;
    if (screen === "settings") {
      return (
        <SettingsView
          themeIconMessage={themeIconMessage}
          glassStatus={glassStatus}
          settings={snapshot.settings}
          nameSpellings={{ space: snapshot.workspace, value: snapshot.nameSpellings ?? "", onChange: updateSpaceNameSpellings }}
          spaces={vault.spaces.map((space) => space.workspace)}
          assistantJobs={assistantJobs}
          onCancelAssistantJob={async (job) => {
            await invokeNative("assistant_cancel", { spaceId: job.spaceId, jobId: job.id });
          }}
          themePalette={resolvedThemePalette}
          onChange={updateSettings}
          onSaveApiKey={handleSaveKey}
          onDeleteApiKey={handleDeleteKey}
          onTestApiKey={testOpenAIKey}
          onSaveAnthropicApiKey={handleSaveAnthropicKey}
          onDeleteAnthropicApiKey={handleDeleteAnthropicKey}
          onTestAnthropicApiKey={testAnthropicKey}
          onSaveElevenLabsApiKey={handleSaveElevenLabsKey}
          onDeleteElevenLabsApiKey={handleDeleteElevenLabsKey}
          onTestElevenLabsApiKey={testElevenLabsKey}
          onOpenDataLocation={() => {
            void openDataDirectory().catch((error) =>
              showToast(
                "Couldn’t open data folder",
                error instanceof Error ? error.message : String(error),
              ),
            );
          }}
          onEraseVault={eraseCurrentSpace}
        />
      );
    }
    return (
      <HomeView
        key={`home:${snapshot.workspace.id}`}
        onDismissCalendarMention={onDismissCalendarMention}
        onChangeBoard={updateBoard}
        onPatchTicket={updateTicket}
        onDeleteTicket={removeTicket}
        onCreateWork={createWorkItem}
        workPreferences={homeWorkPreferences.current}
        ticketInference={ticketInference}
        snapshot={snapshot}
        themePalette={resolvedThemePalette}
        onOpenNote={openNote}
        onOpenConcept={(conceptId) => followConcept(conceptId)}
        onNewNote={createNote}
        onImport={() => setImportOpen(true)}
        onOpenNotes={() => openView("notes")}
        overviewBusy={overviewBusySpaceIds.has(snapshot.workspace.id)}
        overviewError={overviewErrors.get(snapshot.workspace.id) ?? null}
        onRefreshOverview={() => {
          void refreshSpaceOverview(snapshot.workspace.id, true);
        }}
      />
    );
  }

  const visibleNote = writingWindow || screen === "note" ? activeNote : null;
  const visibleNoteId = visibleNote?.id;
  const visibleSpaceId = snapshot.workspace.id;
  useEffect(() => {
    if (!hydrated || !persistenceEnabled || writingWindow || closingRef.current) return;
    const previous = lastVisibleDraft.current;
    lastVisibleDraft.current = visibleNoteId ? { spaceId: visibleSpaceId, noteId: visibleNoteId } : null;
    if (visibleNoteId) emptyNoteDepartures.current.delete(JSON.stringify([visibleSpaceId, visibleNoteId]));
    if (!previous || (previous.spaceId === visibleSpaceId && previous.noteId === visibleNoteId)) return;
    if ([...dictationSessions.current.values()].some((session) => session.spaceId === previous.spaceId && session.noteId === previous.noteId)) return;
    const note = vaultRef.current.spaces.find((space) => space.workspace.id === previous.spaceId)?.notes.find((item) => item.id === previous.noteId);
    if (!note || !isEmptyUntitledNote(note)) return;
    emptyNoteDepartures.current.set(JSON.stringify([previous.spaceId, previous.noteId]), {
      ...previous,
      updatedAt: note.updatedAt,
      lastOpenedAt: note.lastOpenedAt,
    });
    void saveInBackground();
  }, [hydrated, persistenceEnabled, saveInBackground, visibleNoteId, visibleSpaceId, writingWindow]);
  const retainedNote = dictationOwner?.spaceId === snapshot.workspace.id
    ? snapshot.notes.find(note => note.id === dictationOwner.noteId) : undefined;
  useEffect(() => {
    // Keep a finished background insertion's Undo until its note is visited.
    // Only one such editor is retained; a new recording replaces this owner.
    if (dictationOwner && !dictationOwner.active && (!retainedNote || visibleNote?.id === dictationOwner.noteId)) {
      setDictationOwner(undefined);
    }
  }, [dictationOwner, retainedNote?.id, visibleNote?.id]);
  // Stable note keys retain only the recording editor across same-Space routes.
  // Space changes/deletion remove it and invoke the existing stop/archive path.
  const noteSurfaces = visibleNote ? [visibleNote] : [];
  if (retainedNote && retainedNote.id !== visibleNote?.id) noteSurfaces.push(retainedNote);

  const saveStatus = autosaveError !== null && !saveConflict ? (
    <button type="button" className="text-button window-save-retry" title={autosaveError}
      disabled={retryingAutosave || closing} onClick={retryAutosave}>
      <AlertTriangle size={14} aria-hidden="true" />
      {retryingAutosave ? "Saving…" : "Retry save"}
    </button>
  ) : null;

  const shellClassName = [
    "app-shell",
    connectionConcept ? "with-context with-connection-canvas" : "",
    !writingWindow && snapshot.settings.sidebarCollapsed ? "is-sidebar-collapsed" : "",
    writingWindow ? "is-writing-window" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <NoteAISettingsContext.Provider value={snapshot.settings}>
    <TicketCodesContext.Provider value={snapshot.ticketCodes}><TicketNavigationRoot snapshot={snapshot} target={workTarget}
      openTicket={openTicketReference} openBoard={openBoardReference} changePrefix={changeTicketPrefix} onOpenNote={openNote} onPatch={updateTicket}
      onConfirmDone={confirmVoiceTicketsDone} onWriteVoiceWork={writeVoiceWork}
      onClose={()=>{if(historyIndexRef.current>0)navigateHistory(-1);else{setWorkTarget({});replaceHistory([createNavigationEntry(routeForScreen(screen,snapshot.activeNoteId))],0);}}}><div
      className={shellClassName}
      data-note-typeface={snapshot.settings.noteTypeface === "serif" ? "serif" : "sans"}
    >
      {!writingWindow && <Sidebar
        voicePresence={voicePresence}
        voicePalette={voicePalette}
        brandMarkSrc={brandMarkSrc}
        showContacts={showContacts}
        view={screen === "note" || (screen === "contacts" && !showContacts) ? "notes" : screen}
        notes={snapshot.notes}
        spaces={vault.spaces}
        activeSpaceId={vault.activeSpaceId}
        activeNoteId={screen === "note" ? snapshot.activeNoteId : null}
        linkedArticleJobs={linkedArticleJobs.filter(
          (job) => job.workspaceId === snapshot.workspace.id,
        )}
        generateEnabled={isSelectedAIConfigured(snapshot.settings)}
        generateJobs={generateJobs.filter(
          (job) => job.workspaceId === snapshot.workspace.id,
        )}
        onGenerate={startGenerate}
        onRestartGenerate={restartGenerate}
        onDeleteGenerate={deleteGenerate}
        onViewChange={openView}
        onOpenNote={openNote}
        onDeleteNote={deleteNote}
        onNewNote={createNote}
        onCreateSpace={createSpace}
        onRenameSpace={renameSpace}
        onDeleteSpace={deleteSpace}
        onSwitchSpace={switchSpace}
        onRestartLinkedArticle={restartLinkedArticle}
        onDeleteLinkedArticle={deletePausedLinkedArticle}
        collapsed={snapshot.settings.sidebarCollapsed}
        onToggleCollapsed={() =>
          updateSettings({
            ...snapshot.settings,
            sidebarCollapsed: !snapshot.settings.sidebarCollapsed,
          })
        }
      />}
      <div className="workspace-shell">
        <span className="sr-only" role="status">{saveStatus ? "Unsaved changes." : ""}</span>
        {writingWindow ? <WritingWindowHeader
          title={activeNote ? displayNoteTitle(activeNote) : "Writing window"}
          onExport={activeNote ? () => setExportOpen(true) : undefined}
          saveStatus={saveStatus}
        /> : <Topbar
          workspaceName={snapshot.workspace.name}
          contextOpen={Boolean(connectionConcept) || contextOpen}
          saveStatus={saveStatus}
          onOpenSearch={() => setCommandOpen(true)}
          onExport={() => setExportOpen(true)}
          onOpenWritingWindow={screen === "note" && activeNote ? openWritingWindow : undefined}
          openingWritingWindow={openingWritingWindow}
          rightPanelLabel={
            connectionConcept
              ? "Close connections canvas"
              : contextOpen
                ? "Close note connections and sources"
                : "Open note connections and sources"
          }
          rightPanelControls={
            connectionConcept
              ? "connections-canvas-panel"
              : "note-details-panel"
          }
          onToggleContext={
            screen === "note"
              ? () => {
                  if (connectionConcept) {
                    closeConnections();
                  } else {
                    setContextOpen((value) => !value);
                  }
                }
              : undefined
          }
          onBack={historyIndex > 0 ? () => navigateHistory(-1) : undefined}
          onForward={
            historyIndex >= 0 && historyIndex < history.length - 1
              ? () => navigateHistory(1)
              : undefined
          }
        />}
        <main ref={workspaceContentRef} className="workspace-content">
          {/* A view that fails to render must not take the window, and the
              saving that runs above it, down with it. Navigating away retries. */}
          <ErrorBoundary
            label={screen === "note" || writingWindow ? "this note" : "this view"}
            resetKey={`${snapshot.workspace.id}:${screen}:${activeNote?.id ?? ""}`}
          >
            {noteSurfaces.map(note => {
              const background = note.id !== visibleNote?.id;
              return <DictationNavigationContext.Provider key={`${snapshot.workspace.id}:${note.id}`} value={{
                background, blocked: Boolean(dictationOwner?.active && retainedNote && retainedNote.id !== note.id),
                noteTitle: displayNoteTitle(note), onReturn: () => openNote(note.id),
              }}><div className="note-surface" hidden={background} inert={background || undefined}>
                <LeadContactsContext.Provider value={background ? null : leadContacts}>
                  <ArtifactPartChatContext.Provider value={background || flowActive || !isSelectedAIConfigured(snapshot.settings) ? undefined : text => {
                    setPassageChat(undefined);
                    setArtifactQuestion({text, spaceId:snapshot.workspace.id, threadId:activeChatThreadId, noteId:note.id});
                  }}><ArtworkReviewNoticeContext.Provider value={message => showToast("Original drawing inserted", message)}>
                    {renderNote(note, background)}
                  </ArtworkReviewNoticeContext.Provider></ArtifactPartChatContext.Provider>
                </LeadContactsContext.Provider>
                {!background && isContactNote(note) && <ContactSources note={note} notes={snapshot.notes} onOpenNote={openNote} />}
              </div></DictationNavigationContext.Provider>;
            })}
            {hydrated && renderScreen()}
          </ErrorBoundary>
          <ErrorBoundary label="Chat" fallback="none" resetKey={snapshot.workspace.id} onError={reportSurfaceProblem}>
          <ChatDock
            artifactQuestion={artifactQuestion} onConsumeArtifactQuestion={() => setArtifactQuestion(undefined)}
            key={snapshot.workspace.id}
            voicePresence={voicePresence}
            voiceSelection={voiceSelection}
            voicePalette={voicePalette}
            snapshot={chatSnapshot}
            canonicalSnapshot={snapshot}
            threadNavigation={{ threads: chatThreads, activeThreadId: activeChatThreadId,
              onSelect: selectChatThread, onNew: clearChat, onRename: renameConversation, onDelete: deleteConversation }}
            passageChat={passageChat && passageChatNote && passageChatThread ? {
              key: passageChat.key, note: passageChatNote, thread: passageChatThread, draft: passageChat.draft,
              onAction: action => {
                if (vaultRef.current.activeSpaceId !== passageChat.spaceId) return Promise.reject(new Error("Return to the original Space to continue this comment."));
                return actOnThread(passageChat.noteId, passageChat.threadId, action);
              },
              onReturn: () => { setPassageChat(undefined); if (passageChatThread.anchor.scope !== "note") requestNoteExcerptNavigation(passageChat.noteId, [{ locator: "unique-text", text: passageChatThread.anchor.text }]); openNote(passageChat.noteId); },
              onLeave: () => setPassageChat(undefined),
            } : undefined}
            fullPage={screen === "chat"}
            allowExpand={!writingWindow}
            flowActive={flowActive}
            focusNoteId={writingWindow || screen === "note" ? activeNote?.id : undefined}
            onExpand={() => openView("chat")}
            busy={chatBusySpaceIds.has(snapshot.workspace.id)}
            progress={chatProgress[snapshot.workspace.id]}
            visualPreview={chatVisualPreviews[snapshot.workspace.id]}
            onCancel={() => chatControllers.current.get(snapshot.workspace.id)?.abort(new Error("Chat was stopped. Your message is ready to send again."))}
            onSend={sendChatMessage}
            onUseReply={useChatReplyInNote}
            onVoiceCommit={commitVoiceResult}
            onPrepareVoiceConnection={prepareVoiceConnection}
            onReviewEdit={reviewChatEdit}
            onCommentReply={commentChatReply}
            onClear={clearChat}
            onOpenNote={openNote}
            onOpenSource={setSelectedSourceId}
            onSaveReply={saveChatMessageAsNote}
            onOpenSettings={() => openView("settings")}
          />
          </ErrorBoundary>
        </main>
      </div>
      <ErrorBoundary label="the connections panel" fallback="none" resetKey={`${contextOpen}:${connectionConcept?.id ?? ""}:${activeNote?.id ?? ""}`} onError={reportSurfaceProblem}>
      {!connectionConcept && contextOpen && screen === "note" && (
        <ContextPanel
          note={activeNote}
          snapshot={snapshot}
          onOpenNote={openNote}
          onOpenSource={setSelectedSourceId}
          onClose={() => setContextOpen(false)}
        />
      )}

      {connectionConcept && (
        <ConnectionCanvas
          key={`${connectionConcept.id}:${connectionOriginNoteId ?? "none"}`}
          concept={connectionConcept}
          notes={snapshot.notes}
          references={connectionReferences}
          originNote={connectionOriginNote}
          selectedNoteId={snapshot.activeNoteId}
          onSelectNote={(noteId) => openNote(noteId, true, true)}
          onClose={closeConnections}
        />
      )}
      </ErrorBoundary>

      <ErrorBoundary label="search" fallback="none" resetKey={commandOpen} onError={reportSurfaceProblem}>
      <CommandPalette
        onAskSpace={(query, signal, onProgress) => {
          const space = snapshotRef.current;
          return runSpaceSearch(space, query, chatWithOrion, { signal, onProgress,
            currentSnapshot: () => vaultRef.current.spaces.find((candidate) => candidate.workspace.id === space.workspace.id),
          });
        }}
        open={commandOpen}
        snapshot={snapshot}
        onClose={() => setCommandOpen(false)}
        onOpenNote={openNote}
        onOpenSource={setSelectedSourceId}
        onOpenView={openView}
        onOpenConcept={(conceptId) =>
          followConcept(
            conceptId,
            screen === "note" ? activeNote?.id ?? null : null,
          )
        }
        onNewNote={createNote}
        onImport={() => setImportOpen(true)}
      />
      </ErrorBoundary>

      <ErrorBoundary label="the export sheet" fallback="none" resetKey={exportOpen} onError={reportSurfaceProblem}>
      <ExportDialog
        open={exportOpen}
        snapshot={snapshot}
        activeNote={screen === "note" ? activeNote : null}
        onClose={() => setExportOpen(false)}
        onExport={handleExport}
        onOpenCollection={handleOpenPortable}
      />
      </ErrorBoundary>

      <ErrorBoundary label="Import" fallback="none" resetKey={importOpen} onError={reportSurfaceProblem}>
      <ImportStudio
        open={importOpen}
        snapshot={snapshot}
        onClose={() => setImportOpen(false)}
        onApply={applyImport}
      />
      </ErrorBoundary>

      <ErrorBoundary label="that source" fallback="none" resetKey={selectedSource?.id ?? ""} onError={reportSurfaceProblem}>
      {selectedSource && (
        <SourceViewer
          source={selectedSource}
          notes={snapshot.notes}
          onOpenNote={(noteId) => {
            setSelectedSourceId(null);
            openNote(noteId);
          }}
          onDeleteSource={deleteSource}
          onClose={() => setSelectedSourceId(null)}
        />
      )}
      </ErrorBoundary>

      {toast && (
        <div className="toast" key={toast.id}>
          <CheckCircle2 size={18} />
          <span>
            <strong>{toast.title}</strong>
            <small>{toast.message}</small>
          </span>
          {toast.action && (
            <button
              type="button"
              className="toast-action"
              onClick={toast.action.run}
            >
              {toast.action.label}
            </button>
          )}
          <button type="button" onClick={() => setToast(null)} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}

      {saveConflict && (
        <SaveConflictDialog conflict={saveConflict} onChoose={(choice) => {
          conflictResolution.current = { choice, revision: saveConflict.revision };
          void queueSnapshotSave(vaultRef.current).catch((error) =>
            showToast("Changes still need saving", error instanceof Error ? error.message : String(error)),
          );
        }} />
      )}

      {!hydrated && (
        <div className="loading-veil">
          <img src="/orion-mark.png" alt="" />
          <span>Opening your atlas</span>
        </div>
      )}
      {closing && (
        <div className="loading-veil closing-veil" role="status" aria-live="polite">
          <img src="/orion-mark.png" alt="" />
          <span>Securing your atlas</span>
        </div>
      )}
      {hydrated && vaultLoadError && (
        <div
          className="loading-veil vault-error-veil"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="vault-error-title"
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const focusable = Array.from(
              event.currentTarget.querySelectorAll<HTMLElement>(
                FOCUSABLE_SELECTOR,
              ),
            );
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first || !last) {
              event.preventDefault();
              return;
            }
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first.focus();
            }
          }}
        >
          <div className="vault-error-card">
            <img src="/orion-mark.png" alt="" />
            <span className="eyebrow neutral">Vault protected</span>
            <strong id="vault-error-title">Orion couldn’t open this atlas</strong>
            <p>{vaultLoadError}</p>
            <p>
              Automatic saving is paused so the existing vault cannot be
              overwritten. Repair or move the vault file, then retry.
            </p>
            <VaultBackupRestore
              onRestored={() => setLoadAttempt((value) => value + 1)}
              onError={(message) => showToast("Couldn’t restore that backup", message)}
            />
            <div>
              {isTauriRuntime() ? (
                <button
                  className="button ghost"
                  type="button"
                  onClick={() => {
                    void openDataDirectory().catch((error) =>
                      showToast(
                        "Couldn’t open data folder",
                        error instanceof Error
                          ? error.message
                          : String(error),
                      ),
                    );
                  }}
                >
                  Open data folder
                </button>
              ) : (
                <button
                  className="button ghost"
                  type="button"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Discard the unreadable browser-preview vault? This cannot be undone.",
                      )
                    ) {
                      clearBrowserSnapshot();
                      setLoadAttempt((value) => value + 1);
                    }
                  }}
                >
                  Discard browser vault
                </button>
              )}
              <button
                className="button primary"
                type="button"
                autoFocus
                onClick={() => setLoadAttempt((value) => value + 1)}
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      )}
    </div></TicketNavigationRoot></TicketCodesContext.Provider>
    </NoteAISettingsContext.Provider>
  );
}

export default App;
