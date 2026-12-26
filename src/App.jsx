import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, Home, Library, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { AfkDialog } from "./components/AfkDialog.jsx";
import { AppearanceDialog } from "./components/AppearanceDialog.jsx";
import { AppSidebar, IslandHeader, MobileTabBar, MobileTopBar } from "./components/AppShell.jsx";
import { CalendarPage } from "./components/CalendarPage.jsx";
import { ContributeDialog } from "./components/ContributeDialog.jsx";
import { CorePage } from "./components/CorePage.jsx";
import { ErrorScreen } from "./components/ErrorScreen.jsx";
import { HomePage } from "./components/HomePage.jsx";
import { LibraryPage } from "./components/LibraryPage.jsx";
import { LoginGate } from "./components/LoginGate.jsx";
import { PreviewModal } from "./components/PreviewModal.jsx";
import { ShrinePage } from "./components/ShrinePage.jsx";
import { Skeleton } from "./components/Skeleton.jsx";
import { StudyPage } from "./components/StudyPage.jsx";
import { useAppearance } from "./hooks/useAppearance.js";
import { useBookmarks } from "./hooks/useBookmarks.js";
import { useCatalog } from "./hooks/useCatalog.js";
import { useCollection, useCoreRole } from "./hooks/useCore.js";
import { useEvents } from "./hooks/useEvents.js";
import { useGoogleAuth } from "./hooks/useGoogleAuth.js";
import { useMediaQuery } from "./hooks/useMediaQuery.js";
import { usePomodoro } from "./hooks/usePomodoro.js";
import { useRecents } from "./hooks/useRecents.js";
import { useStudyRoom } from "./hooks/useStudyRoom.js";
import { useTheme } from "./hooks/useTheme.js";
import { resolveBookmarks } from "./lib/bookmarks.js";
import { findFolder, findPath, indexCatalog, searchCatalog } from "./lib/catalog.js";
import { mergeEvents } from "./lib/core.js";
import { CORE_COLLECTIONS } from "./lib/coreStore.js";
import { calendarDaysUntil, nextUpcomingEvent } from "./lib/events.js";
import { libraryHint } from "./lib/gate.js";
import { readLocationState, writeLocationState } from "./lib/location.js";
import { formatCountdown, listHistory } from "./lib/pomodoro.js";
import { resolveRecents } from "./lib/recents.js";

const PAGE_TITLES = {
  home: "Trang chủ",
  library: "Thư viện",
  gate: "Thư viện",
  pending: "Thư viện",
  calendar: "Lịch sự kiện",
  study: "Phòng học",
  shrine: "Góc xin vía",
  core: "Khu core",
};

function areaFrom(location) {
  if (location.study) return "study";
  if (location.shrine) return "shrine";
  if (location.calendar) return "calendar";
  if (location.core) return "core";
  if (location.library) return "library";
  return "home";
}

function isTyping(target) {
  return target instanceof HTMLElement && (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const appearance = useAppearance();
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const catalog = useCatalog();
  const sheetEvents = useEvents();
  const bookmarks = useBookmarks();
  const recents = useRecents();
  const pomodoro = usePomodoro();
  const auth = useGoogleAuth();
  const core = useCoreRole(auth);
  const posts = useCollection(CORE_COLLECTIONS.posts, auth.configured);
  const clubEvents = useCollection(CORE_COLLECTIONS.events, auth.configured);
  const events = useMemo(
    () => ({
      loading: sheetEvents.loading,
      error: sheetEvents.error,
      reload: sheetEvents.reload,
      events: mergeEvents(sheetEvents.events, clubEvents.items),
    }),
    [sheetEvents.loading, sheetEvents.error, sheetEvents.reload, sheetEvents.events, clubEvents.items],
  );
  const desktop = useMediaQuery("(min-width: 1024px)");
  const wide = useMediaQuery("(min-width: 1280px)");
  const searchRef = useRef(null);
  const focusSearchSoon = useRef(false);
  const [folderId, setFolderId] = useState(() => readLocationState().folderId);
  const [query, setQuery] = useState(() => readLocationState().query);
  const [marksView, setMarksView] = useState(() => readLocationState().marks);
  const [recentView, setRecentView] = useState(() => readLocationState().recent);
  const [navOpen, setNavOpen] = useState(false);
  const [folderPanelOpen, setFolderPanelOpen] = useState(false);
  const [preview, setPreview] = useState(null);
  const [expanded, setExpanded] = useState(() => new Set());
  const [area, setArea] = useState(() => areaFrom(readLocationState()));
  const study = useStudyRoom(pomodoro, auth, area === "study");
  const afkOpen = Boolean(study.afk);
  const [focusAt, setFocusAt] = useState(0);
  const [hintHidden, setHintHidden] = useState(false);
  const [contributeContext, setContributeContext] = useState(null);

  const index = useMemo(() => (catalog.tree ? indexCatalog(catalog.tree) : null), [catalog.tree]);
  const current = useMemo(() => {
    if (!catalog.tree) return null;
    return findFolder(catalog.tree, folderId) || catalog.tree;
  }, [catalog.tree, folderId]);
  const path = useMemo(() => (catalog.tree && current ? findPath(catalog.tree, current.id) : []), [catalog.tree, current]);
  const searching = query.trim().length > 0;
  const showingMarks = marksView && !recentView && !searching;
  const showingRecent = recentView && !searching;
  const results = useMemo(() => (index && searching ? searchCatalog(index, query) : null), [index, searching, query]);
  const markedItems = useMemo(() => resolveBookmarks(bookmarks.items, index), [bookmarks.items, index]);
  const recentItems = useMemo(() => resolveRecents(recents.items, index), [recents.items, index]);
  const hint = auth.user && !hintHidden ? libraryHint(auth.user.email) : "";
  const screen = area !== "library" ? area : !auth.ready ? "pending" : auth.user ? "library" : "gate";

  const pomodoroToday = useMemo(() => listHistory(pomodoro.history).find((row) => row.label === "Hôm nay")?.count || 0, [pomodoro.history]);
  const stats = useMemo(() => {
    const now = new Date();
    const thisMonth = events.events.filter((event) => {
      const date = new Date(event.startsAt);
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length;
    const next = nextUpcomingEvent(events.events);
    const days = next ? calendarDaysUntil(next.startsAt, Date.now()) : null;
    return {
      files: index ? index.files.length : null,
      folders: index ? Math.max(index.folders.length - 1, 0) : null,
      eventsThisMonth: thisMonth,
      nextEventHint: next ? `${next.title} · ${days === 0 ? "hôm nay" : days === 1 ? "ngày mai" : `còn ${days} ngày`}` : "Chưa có sự kiện sắp tới",
      workMinutes: pomodoro.settings.workMinutes,
      marks: bookmarks.items.length,
    };
  }, [index, events.events, pomodoro.settings.workMinutes, bookmarks.items.length]);

  useEffect(() => {
    if (area !== "library" || !catalog.tree) return;
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("folder");
    if (!requested || findFolder(catalog.tree, requested)) return;
    setFolderId(catalog.tree.id);
    writeLocationState(
      {
        library: true,
        folderId: catalog.tree.id,
        query: params.get("q") || "",
        marks: params.get("marks") === "1",
        recent: params.get("recent") === "1",
      },
      "replace",
    );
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
      setArea(areaFrom(next));
      setPreview(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (desktop) setNavOpen(false);
  }, [desktop]);

  useEffect(() => {
    if (wide) setFolderPanelOpen(false);
  }, [wide]);

  useEffect(() => {
    const label = searching ? `Tìm “${query.trim()}”` : showingRecent ? "Gần đây" : showingMarks ? "Đã đánh dấu" : current?.name;
    const title = screen === "library" ? label : screen === "home" ? "" : PAGE_TITLES[screen];
    document.title = title ? `${title} · RCUET Portal` : "RCUET Portal";
  }, [searching, showingMarks, showingRecent, query, current, screen]);

  useEffect(() => {
    if (screen !== "library" || !focusSearchSoon.current) return;
    focusSearchSoon.current = false;
    window.requestAnimationFrame(() => searchRef.current?.focus());
  }, [screen, catalog.tree]);

  const changeQuery = useCallback(
    (value) => {
      setQuery(value);
      setMarksView(false);
      setRecentView(false);
      writeLocationState({ library: true, folderId, query: value, marks: false, recent: false }, "replace");
    },
    [folderId],
  );

  const selectFolder = useCallback(
    (id) => {
      setFolderId(id);
      setQuery("");
      setMarksView(false);
      setRecentView(false);
      setFolderPanelOpen(false);
      setPreview(null);
      recents.touch({ id, kind: "folder" });
      writeLocationState({ library: true, folderId: id, query: "", marks: false, recent: false }, "push");
    },
    [recents],
  );

  const openMarks = useCallback(() => {
    setArea("library");
    setNavOpen(false);
    setQuery("");
    setMarksView(true);
    setRecentView(false);
    setFolderPanelOpen(false);
    setPreview(null);
    writeLocationState({ library: true, folderId, query: "", marks: true, recent: false }, "push");
  }, [folderId]);

  const openRecents = useCallback(() => {
    setQuery("");
    setRecentView(true);
    setMarksView(false);
    setFolderPanelOpen(false);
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

  const toggleExpanded = useCallback(
    (id) => {
      const closing = expanded.has(id);
      // Selecting this folder would otherwise reopen it to reveal the path.
      revealSkipRef.current = closing && id !== folderId ? id : null;
      setExpanded((previous) => {
        const next = new Set(previous);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    [expanded, folderId],
  );

  const summaryFor = useCallback((id) => index?.summaryById.get(id), [index]);

  const go = useCallback((next, location) => {
    setArea(next);
    setNavOpen(false);
    setPreview(null);
    writeLocationState(location, "push");
  }, []);

  const openLibrary = useCallback(() => {
    go("library", { library: true, folderId, query, marks: marksView, recent: recentView });
  }, [go, folderId, query, marksView, recentView]);

  const openCalendar = useCallback(
    (startsAt = 0) => {
      if (startsAt) setFocusAt(startsAt);
      go("calendar", { calendar: true });
    },
    [go],
  );

  const navigate = useCallback(
    (id) => {
      if (id === "home") go("home", { library: false });
      else if (id === "library") openLibrary();
      else if (id === "marks") openMarks();
      else if (id === "calendar") openCalendar();
      else if (id === "study") go("study", { study: true });
      else if (id === "shrine") go("shrine", { shrine: true });
      else if (id === "core") go("core", { core: true });
    },
    [go, openLibrary, openMarks, openCalendar],
  );

  const openSearch = useCallback(() => {
    setNavOpen(false);
    if (screen === "library") {
      searchRef.current?.focus();
      return;
    }
    focusSearchSoon.current = true;
    openLibrary();
  }, [screen, openLibrary]);

  useEffect(() => {
    const onKey = (event) => {
      if (afkOpen) return;
      if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey && !isTyping(event.target) && !appearanceOpen && !preview && !contributeContext) {
        event.preventDefault();
        openSearch();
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
      if (folderPanelOpen) {
        setFolderPanelOpen(false);
        return;
      }
      if (screen === "library" && query) changeQuery("");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [preview, folderPanelOpen, query, changeQuery, appearanceOpen, contributeContext, screen, openSearch, afkOpen]);

  const libraryActive = screen === "library" || screen === "gate" || screen === "pending";
  const nav = [
    { label: null, items: [{ id: "home", label: "Trang chủ", icon: Home, active: screen === "home" }] },
    {
      label: "Học tập",
      items: [
        { id: "library", label: "Thư viện", icon: Library, active: libraryActive, badge: index ? index.files.length : undefined },
        { id: "study", label: "Phòng học", icon: Timer, active: screen === "study" },
      ],
    },
    {
      label: "Câu lạc bộ",
      items: [
        { id: "calendar", label: "Lịch sự kiện", icon: CalendarDays, active: screen === "calendar" },
        { id: "shrine", label: "Góc xin vía", icon: Sparkles, active: screen === "shrine" },
      ],
    },
  ];
  if (core.isCore || screen === "core") {
    nav.push({ label: "Ban điều hành", items: [{ id: "core", label: "Khu core", icon: ShieldCheck, active: screen === "core" }] });
  }
  const tabs = [
    { id: "home", label: "Trang chủ", icon: Home, active: screen === "home" },
    { id: "library", label: "Thư viện", icon: Library, active: libraryActive },
    { id: "calendar", label: "Lịch", icon: CalendarDays, active: screen === "calendar" },
    { id: "study", label: "Phòng học", icon: Timer, active: screen === "study" },
    { id: "shrine", label: "Xin vía", icon: Sparkles, active: screen === "shrine" },
  ];

  const pomodoroInfo = {
    label: formatCountdown(pomodoro.remaining),
    status: pomodoro.status,
    mode: pomodoro.mode,
    today: pomodoroToday,
    onOpen: () => navigate("study"),
  };

  const showBrowser = screen === "library" && Boolean(catalog.tree && current && index);
  const island = appearance.layout === "island";

  return (
    <div className="flex h-dvh">
      <AppSidebar
        desktop={desktop && !island}
        mobileOpen={navOpen}
        onCloseMobile={() => setNavOpen(false)}
        onNavigate={(item) => navigate(item.id)}
        nav={nav}
        auth={auth}
        pomodoro={pomodoroInfo}
        onSearch={openSearch}
        onSettings={() => {
          setNavOpen(false);
          setAppearanceOpen(true);
        }}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {island ? (
          <IslandHeader
            tabs={nav.flatMap((group) => group.items)}
            auth={auth}
            pomodoro={pomodoroInfo}
            theme={theme}
            onToggleTheme={toggleTheme}
            onSettings={() => setAppearanceOpen(true)}
            onNavigate={(item) => navigate(item.id)}
            onHome={() => navigate("home")}
            onMenu={() => setNavOpen(true)}
          />
        ) : (
          <MobileTopBar title={PAGE_TITLES[screen]} onMenu={() => setNavOpen(true)} auth={auth} theme={theme} onToggleTheme={toggleTheme} />
        )}

        {screen === "home" && (
          <HomePage auth={auth} canModerate={core.isCore} events={events} posts={posts} stats={stats} pomodoro={pomodoroInfo} onNavigate={navigate} onOpenCalendar={openCalendar} />
        )}
        {screen === "calendar" && <CalendarPage events={events} focusAt={focusAt} />}
        {screen === "shrine" && <ShrinePage />}
        {screen === "study" && <StudyPage room={study} auth={auth} />}
        {screen === "core" && <CorePage auth={auth} core={core} posts={posts} clubEvents={clubEvents} />}
        {screen === "gate" && <LoginGate auth={auth} onHome={() => navigate("home")} />}
        {screen === "pending" && <Skeleton />}

        {screen === "library" && !showBrowser && catalog.phase === "error" && (
          <ErrorScreen message={catalog.syncError} onRetry={catalog.refresh} refreshing={catalog.refreshing} />
        )}
        {screen === "library" && !showBrowser && catalog.phase !== "error" && <Skeleton />}

        {showBrowser && (
          <LibraryPage
            catalog={catalog}
            tree={catalog.tree}
            current={current}
            path={path}
            index={index}
            expanded={expanded}
            onToggle={toggleExpanded}
            onSelect={selectFolder}
            wide={wide}
            folderPanelOpen={folderPanelOpen}
            onOpenFolderPanel={() => setFolderPanelOpen(true)}
            onCloseFolderPanel={() => setFolderPanelOpen(false)}
            summaryFor={summaryFor}
            bookmarks={bookmarks}
            recents={recents}
            markedItems={markedItems}
            recentItems={recentItems}
            showingMarks={showingMarks}
            showingRecent={showingRecent}
            searching={searching}
            results={results}
            query={query}
            onQuery={changeQuery}
            searchRef={searchRef}
            onShowMarks={openMarks}
            onShowRecents={openRecents}
            onOpenFile={openFile}
            onContribute={(folderPath) => setContributeContext({ folderPath })}
            hint={hint}
            onHideHint={() => setHintHidden(true)}
          />
        )}
      </div>

      <MobileTabBar tabs={tabs} onNavigate={(item) => navigate(item.id)} />

      {appearanceOpen && (
        <AppearanceDialog
          theme={theme}
          onToggleTheme={toggleTheme}
          layout={appearance.layout}
          onLayout={appearance.setLayout}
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
      {contributeContext && <ContributeDialog folderPath={contributeContext.folderPath} user={auth.user} onClose={() => setContributeContext(null)} />}
      {preview && (
        <PreviewModal
          file={preview}
          marked={bookmarks.has(preview.id)}
          onToggleMark={bookmarks.toggle}
          accessToken={auth.accessToken}
          onClose={() => setPreview(null)}
        />
      )}
      {afkOpen && (
        <AfkDialog remaining={study.afk.remaining} busy={study.busy} onConfirm={study.confirmAfk} />
      )}
    </div>
  );
}
