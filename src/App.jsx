import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppearanceDialog } from "./components/AppearanceDialog.jsx";
import { Breadcrumb } from "./components/Breadcrumb.jsx";
import { ContributeDialog } from "./components/ContributeDialog.jsx";
import { CalendarPage } from "./components/CalendarPage.jsx";
import { ErrorScreen } from "./components/ErrorScreen.jsx";
import { EventBanner } from "./components/EventBanner.jsx";
import { HomePage } from "./components/HomePage.jsx";
import { LoginGate } from "./components/LoginGate.jsx";
import { FolderBrowser } from "./components/FolderBrowser.jsx";
import { Header } from "./components/Header.jsx";
import { MarkedList } from "./components/MarkedList.jsx";
import { AfkCheck, StudyPage } from "./components/StudyPage.jsx";
import { PreviewModal } from "./components/PreviewModal.jsx";
import { RecentList } from "./components/RecentList.jsx";
import { SearchResults } from "./components/SearchResults.jsx";
import { ShrinePage } from "./components/ShrinePage.jsx";
import { Sidebar } from "./components/Sidebar.jsx";
import { Skeleton } from "./components/Skeleton.jsx";
import { SyncBanner } from "./components/SyncBanner.jsx";
import { useAppearance } from "./hooks/useAppearance.js";
import { useBookmarks } from "./hooks/useBookmarks.js";
import { useCatalog } from "./hooks/useCatalog.js";
import { useEvents } from "./hooks/useEvents.js";
import { useGoogleAuth } from "./hooks/useGoogleAuth.js";
import { useMediaQuery } from "./hooks/useMediaQuery.js";
import { usePomodoro } from "./hooks/usePomodoro.js";
import { useStudyRoom } from "./hooks/useStudyRoom.js";
import { useRecents } from "./hooks/useRecents.js";
import { useTheme } from "./hooks/useTheme.js";
import { resolveBookmarks } from "./lib/bookmarks.js";
import { findFolder, findPath, indexCatalog, searchCatalog } from "./lib/catalog.js";
import { nextUpcomingEvent } from "./lib/events.js";
import { libraryHint } from "./lib/gate.js";
import { resolveRecents } from "./lib/recents.js";
import { formatCountdown } from "./lib/pomodoro.js";
import { readLocationState, writeLocationState } from "./lib/location.js";

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const appearance = useAppearance();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const catalog = useCatalog();
  const events = useEvents();
  const bookmarks = useBookmarks();
  const recents = useRecents();
  const pomodoro = usePomodoro();
  const auth = useGoogleAuth();
  const desktop = useMediaQuery("(min-width: 1024px)");
  const searchRef = useRef(null);
  const [folderId, setFolderId] = useState(() => readLocationState().folderId);
  const [query, setQuery] = useState(() => readLocationState().query);
  const [marksView, setMarksView] = useState(() => readLocationState().marks);
  const [recentView, setRecentView] = useState(() => readLocationState().recent);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const [area, setArea] = useState(() => {
    const location = readLocationState();
    if (location.study) return "study";
    if (location.shrine) return "shrine";
    if (location.calendar) return "calendar";
    if (location.library) return "library";
    return "home";
  });
  const study = useStudyRoom(pomodoro, auth, area === "study");
  const [focusAt, setFocusAt] = useState(0);
  const [hintHidden, setHintHidden] = useState(false);
  const [contributeContext, setContributeContext] = useState(null);

  const index = useMemo(() => (catalog.tree ? indexCatalog(catalog.tree) : null), [catalog.tree]);
  const current = useMemo(() => {
    if (!catalog.tree) return null;
    return findFolder(catalog.tree, folderId) || catalog.tree;
  }, [catalog.tree, folderId]);
  const path = useMemo(
    () => (catalog.tree && current ? findPath(catalog.tree, current.id) : []),
    [catalog.tree, current],
  );
  const searching = query.trim().length > 0;
  const showingMarks = marksView && !recentView && !searching;
  const showingRecent = recentView && !searching;
  const results = useMemo(
    () => (index && searching ? searchCatalog(index, query) : null),
    [index, searching, query],
  );
  const markedItems = useMemo(() => resolveBookmarks(bookmarks.items, index), [bookmarks.items, index]);
  const recentItems = useMemo(() => resolveRecents(recents.items, index), [recents.items, index]);
  const bannerEvent = useMemo(() => nextUpcomingEvent(events.events), [events.events]);
  const hint = auth.user ? libraryHint(auth.user.email) : "";
  const screen = area === "study" ? "study" : area === "shrine" ? "shrine" : area === "calendar" ? "calendar" : area === "home" ? "home" : !auth.ready ? "pending" : auth.user ? "library" : "gate";

  useEffect(() => {
    if (area !== "library" || !catalog.tree) return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("folder");
    if (!requested || findFolder(catalog.tree, requested)) return;
    setFolderId(catalog.tree.id);
    writeLocationState({
      library: true,
      folderId: catalog.tree.id,
      query: params.get("q") || "",
      marks: params.get("marks") === "1",
      recent: params.get("recent") === "1",
    }, "replace");
  }, [area, catalog.tree]);

  const revealSkipRef = useRef(null);

  useEffect(() => {
    if (!current || !catalog.tree) return;
    const trail = findPath(catalog.tree, current.id);
    const skipId = revealSkipRef.current;
    revealSkipRef.current = null;
    setExpanded((previous) => {
      let changed = false;
      const next = new Set(previous);
      for (const node of trail) {
        if (node.id === skipId || next.has(node.id)) continue;
        next.add(node.id);
        changed = true;
      }
      return changed ? next : previous;
    });
  }, [catalog.tree, current]);

  useEffect(() => {
    const onPop = () => {
      const next = readLocationState();
      setFolderId(next.folderId);
      setQuery(next.query);
      setMarksView(next.marks);
      setRecentView(next.recent);
      setArea(next.study ? "study" : next.shrine ? "shrine" : next.calendar ? "calendar" : next.library ? "library" : "home");
      setPreview(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (desktop) setMobileOpen(false);
  }, [desktop]);

  useEffect(() => {
    const label = searching ? `Tìm “${query.trim()}”` : showingRecent ? "Gần đây" : showingMarks ? "Đã đánh dấu" : current?.name;
    document.title = screen === "study" ? "Phòng học · RCUET Portal" : screen === "shrine" ? "Góc xin vía · RCUET Portal" : screen === "calendar" ? "Lịch sự kiện · RCUET Portal" : screen === "gate" ? "Đăng nhập · RCUET Portal" : screen === "home" ? "RCUET Portal" : label ? `${label} · RCUET Portal` : "RCUET Portal";
  }, [searching, showingMarks, showingRecent, query, current, screen]);

  const changeQuery = useCallback(
    (value) => {
      setQuery(value);
      setMarksView(false);
      setRecentView(false);
      writeLocationState({ library: true, folderId, query: value, marks: false, recent: false }, "replace");
    },
    [folderId],
  );

  useEffect(() => {
    const onKey = (event) => {
      const target = event.target;
      const typing =
        target instanceof HTMLElement &&
        (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
      if (event.key === "/" && screen === "library" && !event.metaKey && !event.ctrlKey && !event.altKey && !typing) {
        event.preventDefault();
        searchRef.current?.focus();
        return;
      }
      if (event.key !== "Escape") return;
      if (appearanceOpen) return;
      if (contributeContext) {
        setContributeContext(null);
        return;
      }
      if (preview) {
        setPreview(null);
        return;
      }
      if (mobileOpen) {
        setMobileOpen(false);
        return;
      }
      if (query) changeQuery("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, mobileOpen, query, changeQuery, appearanceOpen, contributeContext, screen]);

  const selectFolder = useCallback((id) => {
    setFolderId(id);
    setQuery("");
    setMarksView(false);
    setRecentView(false);
    setMobileOpen(false);
    setPreview(null);
    recents.touch({ id, kind: "folder" });
    writeLocationState({ library: true, folderId: id, query: "", marks: false, recent: false }, "push");
  }, [recents]);

  const openMarks = useCallback(() => {
    setQuery("");
    setMarksView(true);
    setRecentView(false);
    setMobileOpen(false);
    setPreview(null);
    writeLocationState({ library: true, folderId, query: "", marks: true, recent: false }, "push");
  }, [folderId]);

  const openRecents = useCallback(() => {
    setQuery("");
    setRecentView(true);
    setMarksView(false);
    setMobileOpen(false);
    setPreview(null);
    writeLocationState({ library: true, folderId, query: "", marks: false, recent: true }, "push");
  }, [folderId]);

  const openFile = useCallback(
    (file) => {
      if (!file?.id) return;
      setPreview(file);
      recents.touch({ id: file.id, kind: "file" });
    },
    [recents],
  );

  const toggleExpanded = useCallback((id) => {
    const closing = expanded.has(id);
    // Selecting this folder would otherwise reopen it to reveal the path.
    revealSkipRef.current = closing && id !== folderId ? id : null;
    setExpanded((previous) => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, [expanded, folderId]);

  const showBrowser = screen === "library" && Boolean(catalog.tree && current && index);
  const summaryFor = useCallback((id) => index?.summaryById.get(id), [index]);

  const goHome = useCallback(() => {
    setArea("home");
    setMobileOpen(false);
    writeLocationState({ library: false }, "push");
  }, []);

  const openLibrary = useCallback(() => {
    setArea("library");
    setMobileOpen(false);
    writeLocationState({
      library: true,
      folderId,
      query,
      marks: marksView,
      recent: recentView,
    }, "push");
  }, [folderId, query, marksView, recentView]);

  const openCalendar = useCallback((startsAt = 0) => {
    setArea("calendar");
    setMobileOpen(false);
    if (startsAt) setFocusAt(startsAt);
    writeLocationState({ calendar: true }, "push");
  }, []);

  const openShrine = useCallback(() => {
    setArea("shrine");
    setMobileOpen(false);
    writeLocationState({ shrine: true }, "push");
  }, []);

  const openStudy = useCallback(() => {
    setArea("study");
    setMobileOpen(false);
    setPreview(null);
    writeLocationState({ study: true }, "push");
  }, []);

  return (
    <div className="flex h-dvh flex-col">
      <Header
        theme={theme}
        onToggleTheme={toggleTheme}
        onCustomize={() => setAppearanceOpen(true)}
        onPomodoro={openStudy}
        pomodoroOpen={screen === "study"}
        pomodoroLabel={formatCountdown(pomodoro.remaining)}
        auth={auth}
        query={query}
        onQuery={changeQuery}
        savedAt={catalog.savedAt}
        sourceUpdatedAt={catalog.sourceUpdatedAt}
        refreshing={catalog.refreshing}
        onRefresh={catalog.refresh}
        onMenu={() => setMobileOpen(true)}
        mobileOpen={mobileOpen}
        searchDisabled={!catalog.tree}
        inputRef={searchRef}
        browsing={screen === "library"}
        onHome={goHome}
        area={screen === "study" ? "study" : screen === "gate" ? "gate" : screen === "library" ? "library" : screen === "calendar" ? "calendar" : screen === "shrine" ? "shrine" : "home"}
        onLibrary={openLibrary}
        onCalendar={() => openCalendar()}
        onShrine={openShrine}
      />
      {screen === "home" && (
        <EventBanner event={bannerEvent} onOpen={() => openCalendar(bannerEvent?.startsAt || 0)} />
      )}
      {screen === "home" && <HomePage events={events} onEnter={openLibrary} onOpenCalendar={openCalendar} onOpenShrine={openShrine} notice={auth.error} />}
      {screen === "calendar" && <CalendarPage events={events} focusAt={focusAt} />}
      {screen === "shrine" && <ShrinePage />}
      {screen === "study" && <StudyPage room={study} auth={auth} />}
      {screen === "gate" && <LoginGate auth={auth} onHome={goHome} />}
      {screen === "pending" && <Skeleton />}

      {screen === "library" && !showBrowser && catalog.phase === "error" && (
        <ErrorScreen message={catalog.syncError} onRetry={catalog.refresh} refreshing={catalog.refreshing} />
      )}
      {screen === "library" && !showBrowser && catalog.phase !== "error" && <Skeleton />}

      {showBrowser && (
        <div className="flex min-h-0 flex-1">
          <Sidebar
            tree={catalog.tree}
            currentId={current.id}
            expanded={expanded}
            onToggle={toggleExpanded}
            onSelect={selectFolder}
            mobileOpen={mobileOpen}
            onClose={() => setMobileOpen(false)}
            desktop={desktop}
            summaryFor={summaryFor}
            fileCount={index.files.length}
            folderCount={Math.max(index.folders.length - 1, 0)}
            marksCount={bookmarks.items.length}
            marksActive={showingMarks}
            onShowMarks={openMarks}
            recentsCount={recents.items.length}
            recentsActive={showingRecent}
            onShowRecents={openRecents}
            onContribute={() => setContributeContext({ folderPath: path.map((node) => node.name).join(" / ") })}
          />
          <main className="scroll-thin min-w-0 flex-1 overflow-y-auto overscroll-contain pb-16 sm:pb-0">
            {hint && !hintHidden && (
              <p className="flex items-start gap-3 border-b border-surface-line bg-surface-card px-4 py-2 text-xs leading-5 text-slate-600 dark:text-slate-300 sm:px-6">
                <span className="min-w-0 flex-1">{hint}</span>
                <button type="button" className="shrink-0 font-medium text-accent-700 dark:text-accent-300" onClick={() => setHintHidden(true)}>
                  Đóng
                </button>
              </p>
            )}
            <div className="panel-header sticky top-0 z-10 border-b border-surface-line bg-surface-header/95 px-4 py-3 backdrop-blur sm:px-6">
              {searching && results ? (
                <div>
                  <h1 className="truncate text-sm font-semibold">Kết quả cho “{results.query}”</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {results.folders.length} thư mục · {results.files.length} tài liệu
                  </p>
                </div>
              ) : showingRecent ? (
                <div>
                  <h1 className="text-sm font-semibold">Gần đây</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{recents.items.length} mục</p>
                </div>
              ) : showingMarks ? (
                <div>
                  <h1 className="text-sm font-semibold">Đã đánh dấu</h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{bookmarks.items.length} mục</p>
                </div>
              ) : (
                <Breadcrumb path={path} onSelect={selectFolder} />
              )}
            </div>
            <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6">
              <SyncBanner message={catalog.syncError} onRetry={catalog.refresh} refreshing={catalog.refreshing} />
              {searching && results ? (
                <SearchResults
                  results={results}
                  onOpenFile={openFile}
                  onOpenFolder={selectFolder}
                  isMarked={bookmarks.has}
                  onToggleMark={bookmarks.toggle}
                />
              ) : showingRecent ? (
                <RecentList
                  items={recentItems}
                  onOpenFolder={selectFolder}
                  onOpenFile={openFile}
                  onRemove={recents.remove}
                  onClear={recents.clear}
                />
              ) : showingMarks ? (
                <MarkedList
                  items={markedItems}
                  onOpenFolder={selectFolder}
                  onOpenFile={openFile}
                  onToggle={bookmarks.toggle}
                />
              ) : (
                <FolderBrowser
                  folder={current}
                  pathLabel={path.map((node) => node.name).join(" / ")}
                  summary={index.summaryById.get(current.id)}
                  summaryFor={summaryFor}
                  onSelect={selectFolder}
                  onOpenFile={openFile}
                  isMarked={bookmarks.has}
                  onToggleMark={bookmarks.toggle}
                  onContribute={(folderPath) => setContributeContext({ folderPath })}
                />
              )}
            </div>
          </main>
        </div>
      )}

      <AfkCheck room={study} />
      {appearanceOpen && (
        <AppearanceDialog
          palette={appearance.palette}
          onPalette={appearance.setPalette}
          backgroundUrl={appearance.backgroundUrl}
          wash={appearance.wash}
          onWash={appearance.setWash}
          busy={appearance.busy}
          error={appearance.error}
          onUpload={appearance.upload}
          onClear={appearance.clearBackground}
          onClose={() => setAppearanceOpen(false)}
        />
      )}
      {contributeContext && (
        <ContributeDialog
          folderPath={contributeContext.folderPath}
          user={auth.user}
          onClose={() => setContributeContext(null)}
        />
      )}
      {preview && (
        <PreviewModal
          file={preview}
          marked={bookmarks.has(preview.id)}
          onToggleMark={bookmarks.toggle}
          accessToken={auth.accessToken}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
