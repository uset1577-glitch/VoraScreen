import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  Check,
  CloudOff,
  Film,
  FolderOpen,
  FolderTree,
  GitBranch,
  Globe,
  Image as ImageIcon,
  Play,
  RefreshCw,
  RotateCcw,
  Settings,
  ShieldCheck,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ScreensaverOverlay } from './components/ScreensaverOverlay';
import {
  detectDeviceLang,
  getUiStrings,
  LANGUAGE_OPTIONS,
  LanguagePreference,
} from './i18n/locale';
import {
  DEFAULT_USB_PHOTOS,
  GitHubUpdateResult,
  LocalPhotoItem,
  RealTrailerItem,
  ScreensaverMode,
} from './types/media';
import {
  appendFilesToUsbGallery,
  clearPersistedUsbPhotos,
  loadPersistedUsbPhotos,
  scanDirectoryHandleRecursively,
} from './utils/usbStorage';
import {
  checkStandaloneUpdates,
  fetchStandaloneTrailers,
  isStandaloneApkRuntime,
} from './utils/standaloneApi';

type FocusTarget =
  | 'card-trailers'
  | 'card-usb'
  | 'toggle-mute'
  | 'btn-lang'
  | 'btn-system'
  | 'btn-preview';

type SettingsFocusId =
  | 'tab-screensaver'
  | 'tab-updates'
  | 'toggle-system-default'
  | 'toggle-backup'
  | 'wait-0.25'
  | 'wait-2'
  | 'wait-5'
  | 'wait-10'
  | 'btn-check-updates'
  | 'btn-download-update'
  | 'toggle-auto-updates'
  | 'btn-settings-done';

const WAIT_FOCUS_IDS: Array<{ id: SettingsFocusId; value: number }> = [
  { id: 'wait-0.25', value: 0.25 },
  { id: 'wait-2', value: 2 },
  { id: 'wait-5', value: 5 },
  { id: 'wait-10', value: 10 },
];

const APP_VERSION =
  (typeof window !== 'undefined' && window.VoraAndroid?.getAppVersion?.()) ||
  import.meta.env.VITE_APP_VERSION ||
  '1.0.0';
const DEFAULT_GITHUB_OWNER = (import.meta.env.VITE_GITHUB_OWNER || '').trim();
const DEFAULT_GITHUB_REPO =
  (import.meta.env.VITE_GITHUB_REPO || '').trim() || 'VoraScreen';
const STORAGE_KEY = 'gtv_screensaver_prefs_v4';

interface StoredPrefs {
  mode: ScreensaverMode;
  muteTrailers: boolean;
  isSystemDefault: boolean;
  internalFallbackEnabled: boolean;
  idleMinutes: number;
  languageOverride: LanguagePreference;
  githubOwner: string;
  githubRepo: string;
  autoCheckUpdates: boolean;
}

const VALID_LANG_CODES = new Set(LANGUAGE_OPTIONS.map((o) => o.code));

function loadPrefs(): StoredPrefs {
  const defaults: StoredPrefs = {
    mode: 'TRAILERS',
    muteTrailers: false,
    isSystemDefault: true,
    internalFallbackEnabled: true,
    idleMinutes: 5,
    languageOverride: 'auto',
    githubOwner: DEFAULT_GITHUB_OWNER,
    githubRepo: DEFAULT_GITHUB_REPO,
    autoCheckUpdates: true,
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<StoredPrefs>;
    const langRaw = parsed.languageOverride;
    const languageOverride: LanguagePreference =
      langRaw === 'auto' || (typeof langRaw === 'string' && VALID_LANG_CODES.has(langRaw as never))
        ? (langRaw as LanguagePreference)
        : 'auto';

    return {
      mode: parsed.mode === 'LOCAL_IMAGES' ? 'LOCAL_IMAGES' : 'TRAILERS',
      muteTrailers: Boolean(parsed.muteTrailers),
      isSystemDefault: parsed.isSystemDefault ?? true,
      internalFallbackEnabled: parsed.internalFallbackEnabled ?? true,
      idleMinutes:
        typeof parsed.idleMinutes === 'number' && parsed.idleMinutes > 0
          ? parsed.idleMinutes
          : 5,
      languageOverride,
      githubOwner:
        typeof parsed.githubOwner === 'string' && parsed.githubOwner.trim()
          ? parsed.githubOwner.trim()
          : DEFAULT_GITHUB_OWNER,
      githubRepo:
        typeof parsed.githubRepo === 'string' && parsed.githubRepo.trim()
          ? parsed.githubRepo.trim()
          : DEFAULT_GITHUB_REPO,
      autoCheckUpdates: parsed.autoCheckUpdates ?? true,
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const deviceLang = useMemo(() => detectDeviceLang(), []);
  const [prefs, setPrefs] = useState<StoredPrefs>(loadPrefs);

  const langCode =
    prefs.languageOverride === 'auto'
      ? deviceLang.langCode
      : prefs.languageOverride;
  const ui = useMemo(() => getUiStrings(langCode), [langCode]);
  const rawLocale =
    prefs.languageOverride === 'auto' ? deviceLang.rawLocale : ui.bcp47;

  const isDreamLaunch = useMemo(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('dream') === '1',
    []
  );
  const [focusTarget, setFocusTarget] = useState<FocusTarget>('card-trailers');
  const [isPreviewActive, setIsPreviewActive] = useState(isDreamLaunch);
  const [showSystemSheet, setShowSystemSheet] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'screensaver' | 'updates'>('screensaver');
  const [settingsFocusId, setSettingsFocusId] =
    useState<SettingsFocusId>('tab-screensaver');
  const [showLangSheet, setShowLangSheet] = useState(false);
  const [langFocusIdx, setLangFocusIdx] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const mainControlRefs = useRef<Partial<Record<FocusTarget, HTMLElement | null>>>({});
  const langBtnRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const settingsControlRefs = useRef<Partial<Record<SettingsFocusId, HTMLElement | null>>>({});

  // GitHub VoraScreen updater state
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<GitHubUpdateResult | null>(
    null
  );

  // Live ambient video readiness on config screen
  const [ambientPlaying, setAmbientPlaying] = useState(false);

  // Daily refreshed, genre-varied real trailers queue
  const [trailerQueue, setTrailerQueue] = useState<RealTrailerItem[]>([]);
  const [usbPhotos, setUsbPhotos] =
    useState<LocalPhotoItem[]>(DEFAULT_USB_PHOTOS);
  const [hasCustomUsbPhotos, setHasCustomUsbPhotos] = useState(false);

  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const usbSignaturesRef = useRef<Set<string>>(new Set());
  const customBlobUrlsRef = useRef<string[]>([]);
  const recentIdsRef = useRef<string[]>([]);
  const lastFetchedDateRef = useRef<string>(
    new Date().toISOString().slice(0, 10)
  );
  const isFetchingRef = useRef(false);

  // Restore unlimited persisted USB photos from IndexedDB on load
  useEffect(() => {
    let cancelled = false;
    void loadPersistedUsbPhotos().then((restored) => {
      if (cancelled || restored.length === 0) return;
      const sigs = new Set<string>();
      const urls: string[] = [];
      for (const item of restored) {
        if (item.signature) sigs.add(item.signature);
        if (item.imageUrl.startsWith('blob:')) urls.push(item.imageUrl);
      }
      usbSignaturesRef.current = sigs;
      customBlobUrlsRef.current = urls;
      setUsbPhotos(restored);
      setHasCustomUsbPhotos(true);
    });

    return () => {
      cancelled = true;
      for (const url of customBlobUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
      customBlobUrlsRef.current = [];
    };
  }, []);

  useEffect(() => {
    document.title = ui.pageTitle;
  }, [ui.pageTitle]);

  // Persist user preferences cleanly
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      // Ignore storage errors
    }
  }, [prefs]);

  const fetchBatch = useCallback(
    async (append: boolean) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      try {
        const excludeIds = recentIdsRef.current.slice(-50);
        let fresh: RealTrailerItem[] = [];

        if (isStandaloneApkRuntime()) {
          fresh = await fetchStandaloneTrailers(langCode, new Set(excludeIds));
        } else {
          const res = await fetch(
            `/api/trailers?lang=${encodeURIComponent(
              langCode
            )}&exclude=${encodeURIComponent(excludeIds.join(','))}`
          );
          if (res.ok) {
            const data = (await res.json()) as { items?: RealTrailerItem[] };
            fresh = data.items ?? [];
          }
        }
        if (fresh.length === 0) return;

        setTrailerQueue((prev) => {
          if (!append || prev.length === 0) {
            recentIdsRef.current = [
              ...recentIdsRef.current.slice(-30),
              fresh[0].id,
            ];
            return fresh;
          }
          const existingIds = new Set(prev.map((i) => i.id));
          const uniqueFresh = fresh.filter((i) => !existingIds.has(i.id));
          return [...prev, ...uniqueFresh];
        });
      } catch {
        // Silent retry on next cycle
      } finally {
        isFetchingRef.current = false;
      }
    },
    [langCode]
  );

  // Minimalist clock + daily automatic catalog refresh check
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
      const todayKey = new Date().toISOString().slice(0, 10);
      if (todayKey !== lastFetchedDateRef.current) {
        lastFetchedDateRef.current = todayKey;
        recentIdsRef.current = [];
        void fetchBatch(false);
      }
    }, 15000);
    return () => clearInterval(timer);
  }, [fetchBatch]);

  useEffect(() => {
    recentIdsRef.current = [];
    setAmbientPlaying(false);
    void fetchBatch(false);
  }, [fetchBatch]);

  const checkForUpdates = useCallback(async () => {
    const owner = prefs.githubOwner.trim();
    const repo = prefs.githubRepo.trim() || DEFAULT_GITHUB_REPO;

    if (!owner) {
      setUpdateResult({
        status: 'up_to_date',
        repoFullName: repo,
        currentVersion: APP_VERSION,
        latestVersion: APP_VERSION,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: null,
        downloadUrl: null,
      });
      return;
    }

    setIsCheckingUpdate(true);
    try {
      if (isStandaloneApkRuntime()) {
        const data = await checkStandaloneUpdates(owner, repo, APP_VERSION);
        setUpdateResult(data);
      } else {
        const res = await fetch(
          `/api/updates/check?owner=${encodeURIComponent(
            owner
          )}&repo=${encodeURIComponent(repo)}&current=${encodeURIComponent(
            APP_VERSION
          )}`
        );
        if (!res.ok) throw new Error('Update request failed');
        const data = (await res.json()) as GitHubUpdateResult;
        setUpdateResult(data);
      }
    } catch {
      setUpdateResult({
        status: 'error',
        repoFullName: `${owner}/${repo}`,
        currentVersion: APP_VERSION,
        latestVersion: null,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: `https://github.com/${owner}/${repo}`,
        downloadUrl: null,
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  }, [prefs.githubOwner, prefs.githubRepo]);

  const hasInitialUpdateCheckRef = useRef(false);
  useEffect(() => {
    if (hasInitialUpdateCheckRef.current) return;
    if (prefs.autoCheckUpdates && prefs.githubOwner) {
      hasInitialUpdateCheckRef.current = true;
      void checkForUpdates();
    }
  }, [prefs.autoCheckUpdates, prefs.githubOwner, checkForUpdates]);

  const advanceTrailer = useCallback(() => {
    setAmbientPlaying(false);
    setTrailerQueue((prev) => {
      if (prev.length <= 1) return prev;
      const [, ...rest] = prev;
      if (rest[0]) {
        recentIdsRef.current = [
          ...recentIdsRef.current.slice(-49),
          rest[0].id,
        ];
      }
      if (rest.length <= 6) {
        void fetchBatch(true);
      }
      return rest;
    });
  }, [fetchBatch]);

  const setMode = useCallback((mode: ScreensaverMode) => {
    setPrefs((prev) => ({ ...prev, mode }));
  }, []);

  const toggleMute = useCallback(() => {
    setPrefs((prev) => ({ ...prev, muteTrailers: !prev.muteTrailers }));
  }, []);

  // Display-over-other-apps backup: activates VoraScreen automatically over any screen after inactivity
  const fallbackActive = prefs.internalFallbackEnabled;

  useEffect(() => {
    if (isPreviewActive || showSystemSheet || showLangSheet || !fallbackActive) {
      return;
    }

    let idleTimer: ReturnType<typeof setTimeout>;
    const resetIdleTimer = () => {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        setIsPreviewActive(true);
      }, prefs.idleMinutes * 60 * 1000);
    };

    resetIdleTimer();
    const events = ['mousemove', 'mousedown', 'keydown', 'touchstart'] as const;
    for (const ev of events) {
      window.addEventListener(ev, resetIdleTimer, { passive: true });
    }

    return () => {
      clearTimeout(idleTimer);
      for (const ev of events) {
        window.removeEventListener(ev, resetIdleTimer);
      }
    };
  }, [isPreviewActive, showSystemSheet, showLangSheet, fallbackActive, prefs.idleMinutes]);

  const openLangSheet = useCallback(() => {
    const activeIdx =
      prefs.languageOverride === 'auto'
        ? 0
        : Math.max(
            0,
            LANGUAGE_OPTIONS.findIndex((o) => o.code === prefs.languageOverride) + 1
          );
    setLangFocusIdx(activeIdx);
    setShowLangSheet(true);
  }, [prefs.languageOverride]);

  const openSystemSheet = useCallback(() => {
    setSettingsFocusId(
      settingsTab === 'updates' ? 'tab-updates' : 'tab-screensaver'
    );
    setShowSystemSheet(true);
  }, [settingsTab]);

  // Synchronize real DOM focus so remote D-Pad focus is never lost on view/modal transitions or trailer switches
  useEffect(() => {
    if (isPreviewActive) return;

    const raf = requestAnimationFrame(() => {
      if (showLangSheet) {
        langBtnRefs.current[langFocusIdx]?.focus({ preventScroll: true });
      } else if (showSystemSheet) {
        settingsControlRefs.current[settingsFocusId]?.focus({
          preventScroll: true,
        });
      } else {
        mainControlRefs.current[focusTarget]?.focus({ preventScroll: true });
      }
    });

    return () => cancelAnimationFrame(raf);
  }, [
    isPreviewActive,
    showLangSheet,
    langFocusIdx,
    showSystemSheet,
    settingsFocusId,
    settingsTab,
    focusTarget,
  ]);

  // Safety guard: if a DOM element disappears (e.g. download button disappears or trailer advances), reclaim focus
  useEffect(() => {
    if (isPreviewActive) return;
    const onFocusOut = () => {
      requestAnimationFrame(() => {
        const active = document.activeElement;
        if (!active || active === document.body) {
          if (showLangSheet) {
            langBtnRefs.current[langFocusIdx]?.focus({ preventScroll: true });
          } else if (showSystemSheet) {
            settingsControlRefs.current[settingsFocusId]?.focus({
              preventScroll: true,
            });
          } else {
            mainControlRefs.current[focusTarget]?.focus({ preventScroll: true });
          }
        }
      });
    };
    window.addEventListener('focusout', onFocusOut);
    return () => window.removeEventListener('focusout', onFocusOut);
  }, [
    isPreviewActive,
    showLangSheet,
    langFocusIdx,
    showSystemSheet,
    settingsFocusId,
    focusTarget,
  ]);

  const handleNavigate = useCallback(
    (dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT') => {
      if (isPreviewActive) {
        setIsPreviewActive(false);
        return;
      }
      if (showLangSheet || showSystemSheet) return;

      setFocusTarget((curr) => {
        switch (curr) {
          case 'card-trailers':
            if (dir === 'RIGHT') return 'card-usb';
            if (dir === 'DOWN') return 'toggle-mute';
            return curr;
          case 'card-usb':
            if (dir === 'LEFT') return 'card-trailers';
            if (dir === 'DOWN') return 'btn-lang';
            return curr;
          case 'toggle-mute':
            if (dir === 'UP') return 'card-trailers';
            if (dir === 'RIGHT') return 'btn-lang';
            return curr;
          case 'btn-lang':
            if (dir === 'UP') return 'card-usb';
            if (dir === 'LEFT') return 'toggle-mute';
            if (dir === 'RIGHT') return 'btn-system';
            return curr;
          case 'btn-system':
            if (dir === 'UP') return 'card-usb';
            if (dir === 'LEFT') return 'btn-lang';
            if (dir === 'RIGHT') return 'btn-preview';
            return curr;
          case 'btn-preview':
            if (dir === 'UP') return 'card-usb';
            if (dir === 'LEFT') return 'btn-system';
            return curr;
        }
      });
    },
    [isPreviewActive, showSystemSheet, showLangSheet]
  );

  const handleOk = useCallback(() => {
    if (isPreviewActive) {
      setIsPreviewActive(false);
      return;
    }
    if (showSystemSheet || showLangSheet) return;
    switch (focusTarget) {
      case 'card-trailers':
        setMode('TRAILERS');
        break;
      case 'card-usb':
        setMode('LOCAL_IMAGES');
        break;
      case 'toggle-mute':
        toggleMute();
        break;
      case 'btn-lang':
        openLangSheet();
        break;
      case 'btn-system':
        openSystemSheet();
        break;
      case 'btn-preview':
        setIsPreviewActive(true);
        break;
    }
  }, [
    isPreviewActive,
    showSystemSheet,
    showLangSheet,
    focusTarget,
    setMode,
    toggleMute,
    openLangSheet,
    openSystemSheet,
  ]);

  // Keyboard / TV Remote D-Pad support across Main Stage, Language Modal, and Settings Modal
  useEffect(() => {
    if (isPreviewActive) return;

    const isBackKey = (key: string) =>
      key === 'Escape' || key === 'Backspace' || key === 'GoBack' || key === 'BrowserBack';

    const onKeyDown = (e: KeyboardEvent) => {
      if (showLangSheet) {
        if (isBackKey(e.key)) {
          e.preventDefault();
          setShowLangSheet(false);
          return;
        }
        const total = LANGUAGE_OPTIONS.length; // 7 items -> indices 1..7, 0 is auto
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setLangFocusIdx((idx) => {
            if (idx === 0) return 1;
            if (idx + 2 <= total) return idx + 2;
            if (idx === 6 && total === 7) return 7;
            return idx;
          });
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          setLangFocusIdx((idx) => {
            if (idx === 0) return 0;
            if (idx <= 2) return 0;
            return idx - 2;
          });
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          setLangFocusIdx((idx) => (idx > 1 && idx % 2 === 0 ? idx - 1 : idx));
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          setLangFocusIdx((idx) =>
            idx >= 1 && idx % 2 === 1 && idx + 1 <= total ? idx + 1 : idx
          );
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          if (langFocusIdx === 0) {
            setPrefs((prev) => ({ ...prev, languageOverride: 'auto' }));
          } else {
            const opt = LANGUAGE_OPTIONS[langFocusIdx - 1];
            if (opt) {
              setPrefs((prev) => ({ ...prev, languageOverride: opt.code }));
            }
          }
          setShowLangSheet(false);
        }
        return;
      }

      if (showSystemSheet) {
        if (isBackKey(e.key)) {
          e.preventDefault();
          setShowSystemSheet(false);
          return;
        }

        const hasDownload =
          updateResult?.status === 'update_available' &&
          Boolean(updateResult.downloadUrl);

        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          if (settingsFocusId === 'tab-updates') {
            setSettingsTab('screensaver');
            setSettingsFocusId('tab-screensaver');
          } else if (settingsFocusId.startsWith('wait-')) {
            const idx = WAIT_FOCUS_IDS.findIndex((w) => w.id === settingsFocusId);
            if (idx > 0) setSettingsFocusId(WAIT_FOCUS_IDS[idx - 1].id);
          }
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          if (settingsFocusId === 'tab-screensaver') {
            setSettingsTab('updates');
            setSettingsFocusId('tab-updates');
            if (!updateResult) void checkForUpdates();
          } else if (settingsFocusId.startsWith('wait-')) {
            const idx = WAIT_FOCUS_IDS.findIndex((w) => w.id === settingsFocusId);
            if (idx >= 0 && idx < WAIT_FOCUS_IDS.length - 1) {
              setSettingsFocusId(WAIT_FOCUS_IDS[idx + 1].id);
            }
          }
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          if (settingsTab === 'screensaver') {
            if (
              settingsFocusId === 'tab-screensaver' ||
              settingsFocusId === 'tab-updates'
            ) {
              setSettingsFocusId('toggle-system-default');
            } else if (settingsFocusId === 'toggle-system-default') {
              setSettingsFocusId('toggle-backup');
            } else if (settingsFocusId === 'toggle-backup') {
              if (prefs.internalFallbackEnabled) {
                const matchWait =
                  WAIT_FOCUS_IDS.find((w) => w.value === prefs.idleMinutes)?.id ||
                  'wait-5';
                setSettingsFocusId(matchWait);
              } else {
                setSettingsFocusId('btn-settings-done');
              }
            } else if (settingsFocusId.startsWith('wait-')) {
              setSettingsFocusId('btn-settings-done');
            }
          } else {
            if (
              settingsFocusId === 'tab-screensaver' ||
              settingsFocusId === 'tab-updates'
            ) {
              setSettingsFocusId('btn-check-updates');
            } else if (settingsFocusId === 'btn-check-updates') {
              setSettingsFocusId(
                hasDownload ? 'btn-download-update' : 'toggle-auto-updates'
              );
            } else if (settingsFocusId === 'btn-download-update') {
              setSettingsFocusId('toggle-auto-updates');
            } else if (settingsFocusId === 'toggle-auto-updates') {
              setSettingsFocusId('btn-settings-done');
            }
          }
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          if (settingsTab === 'screensaver') {
            if (settingsFocusId === 'btn-settings-done') {
              if (prefs.internalFallbackEnabled) {
                const matchWait =
                  WAIT_FOCUS_IDS.find((w) => w.value === prefs.idleMinutes)?.id ||
                  'wait-5';
                setSettingsFocusId(matchWait);
              } else {
                setSettingsFocusId('toggle-backup');
              }
            } else if (settingsFocusId.startsWith('wait-')) {
              setSettingsFocusId('toggle-backup');
            } else if (settingsFocusId === 'toggle-backup') {
              setSettingsFocusId('toggle-system-default');
            } else if (settingsFocusId === 'toggle-system-default') {
              setSettingsFocusId('tab-screensaver');
            }
          } else {
            if (settingsFocusId === 'btn-settings-done') {
              setSettingsFocusId('toggle-auto-updates');
            } else if (settingsFocusId === 'toggle-auto-updates') {
              setSettingsFocusId(
                hasDownload ? 'btn-download-update' : 'btn-check-updates'
              );
            } else if (settingsFocusId === 'btn-download-update') {
              setSettingsFocusId('btn-check-updates');
            } else if (settingsFocusId === 'btn-check-updates') {
              setSettingsFocusId('tab-updates');
            }
          }
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const el = settingsControlRefs.current[settingsFocusId];
          el?.click();
        }
        return;
      }

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        handleNavigate('UP');
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        handleNavigate('DOWN');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleNavigate('LEFT');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNavigate('RIGHT');
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleOk();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isPreviewActive,
    showSystemSheet,
    showLangSheet,
    langFocusIdx,
    settingsTab,
    settingsFocusId,
    prefs.internalFallbackEnabled,
    prefs.idleMinutes,
    updateResult,
    checkForUpdates,
    handleNavigate,
    handleOk,
  ]);

  const appendUsbFiles = useCallback(
    async (files: Array<{ file: File; relativePath?: string }>) => {
      if (files.length === 0) return;
      const added = await appendFilesToUsbGallery(files, usbSignaturesRef.current);
      if (added.length === 0) return;

      for (const item of added) {
        if (item.imageUrl.startsWith('blob:')) {
          customBlobUrlsRef.current.push(item.imageUrl);
        }
      }

      setUsbPhotos((prev) => (hasCustomUsbPhotos ? [...prev, ...added] : added));
      setHasCustomUsbPhotos(true);
      setMode('LOCAL_IMAGES');
      setFocusTarget('card-usb');
    },
    [hasCustomUsbPhotos, setMode]
  );

  const handleLocalImagesUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const batch = Array.from(files).map((file) => ({
      file,
      relativePath: file.webkitRelativePath || undefined,
    }));
    e.target.value = '';
    await appendUsbFiles(batch);
  };

  const handlePickUsbFolder = async () => {
    const picker = (
      window as unknown as {
        showDirectoryPicker?: () => Promise<Parameters<typeof scanDirectoryHandleRecursively>[0]>;
      }
    ).showDirectoryPicker;

    if (typeof picker === 'function') {
      try {
        const dirHandle = await picker();
        const collected = await scanDirectoryHandleRecursively(dirHandle);
        await appendUsbFiles(collected);
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // SecurityError in iframe or unsupported context -> fall back to directory input
      }
    }

    folderInputRef.current?.click();
  };

  const handleResetUsbPhotos = async () => {
    for (const url of customBlobUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    customBlobUrlsRef.current = [];
    usbSignaturesRef.current.clear();
    await clearPersistedUsbPhotos();
    setUsbPhotos(DEFAULT_USB_PHOTOS);
    setHasCustomUsbPhotos(false);
  };

  const currentTrailer = trailerQueue[0] ?? null;
  const nextTrailer = trailerQueue[1] ?? null;
  const topClock = now.toLocaleTimeString(rawLocale || ui.bcp47, {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="relative min-h-screen bg-[#05070A] text-[#F1F5F9] overflow-hidden flex flex-col">
      {/* Live atmospheric real trailer background (poster while buffering -> smooth fade into full trailer) */}
      {!isPreviewActive && currentTrailer && prefs.mode === 'TRAILERS' && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <img
            src={currentTrailer.artworkUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-25 scale-105 transition-opacity duration-1000"
          />
          <video
            key={`ambient-${currentTrailer.id}`}
            src={currentTrailer.videoUrl}
            autoPlay
            playsInline
            muted
            onPlaying={() => setAmbientPlaying(true)}
            onCanPlay={() => setAmbientPlaying(true)}
            onEnded={advanceTrailer}
            onError={advanceTrailer}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${
              ambientPlaying ? 'opacity-35' : 'opacity-0'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070A] via-[#05070A]/80 to-[#05070A]/65" />
        </div>
      )}

      {!isPreviewActive && prefs.mode === 'LOCAL_IMAGES' && usbPhotos[0] && (
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          <img
            src={usbPhotos[0].imageUrl}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-20 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05070A] via-[#05070A]/85 to-[#05070A]/70" />
        </div>
      )}

      {/* Minimalist Google TV Top Bar */}
      <header className="relative z-10 w-full max-w-[1180px] mx-auto px-8 md:px-14 pt-8 pb-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5 shrink-0">
          <svg
            viewBox="0 0 28 24"
            className="w-6 h-5 text-white shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2.5 3.5L14 20.5L25.5 3.5"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M8.5 3.5L14 11.8L19.5 3.5"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="text-base font-semibold tracking-tight text-white/95 whitespace-nowrap shrink-0 font-display">
            VoraScreen
          </span>
        </div>

        <span className="text-xl font-light text-white/90 font-mono tabular-nums">
          {topClock}
        </span>
      </header>

      {/* Main Google TV 10-foot Stage */}
      <main className="relative z-10 flex-1 w-full max-w-[1180px] mx-auto px-8 md:px-14 flex flex-col justify-end pb-14 pt-6">
        {/* Clear, understandable status summary */}
        <div className="mb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/60 mb-2">
            <span>
              {prefs.mode === 'TRAILERS' ? ui.trailersShort : ui.usbShort}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {prefs.isSystemDefault
                ? ui.defaultStatus
                : fallbackActive
                ? `${ui.backupStatusPrefix} (${
                    prefs.idleMinutes < 1
                      ? `${Math.round(prefs.idleMinutes * 60)} ${ui.secUnit}`
                      : `${prefs.idleMinutes} ${ui.minUnit}`
                  })`
                : ui.disabledStatus}
            </span>
            {prefs.mode === 'TRAILERS' && currentTrailer && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-white/75">{currentTrailer.title}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl md:text-4xl font-semibold text-white tracking-tight text-balance">
            {ui.mainTitle}
          </h1>
          <p className="text-sm text-white/55 mt-1.5">{ui.mainSubtitle}</p>
        </div>

        {/* 3 Clean Google TV Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Real Movie & Series Trailers */}
          <button
            ref={(el) => {
              mainControlRefs.current['card-trailers'] = el;
            }}
            type="button"
            onFocus={() => setFocusTarget('card-trailers')}
            onMouseEnter={() => setFocusTarget('card-trailers')}
            onClick={() => {
              setFocusTarget('card-trailers');
              setMode('TRAILERS');
            }}
            className={`text-left rounded-2xl p-6 min-h-[200px] flex flex-col justify-between transition-all duration-200 cursor-pointer outline-none ${
              focusTarget === 'card-trailers'
                ? 'bg-[#151D2C]/90 ring-2 ring-white scale-[1.03]'
                : prefs.mode === 'TRAILERS'
                ? 'bg-[#111824]/85 ring-1 ring-white/30'
                : 'bg-[#0D1119]/80 ring-1 ring-white/10 hover:bg-[#141A26]/90'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <Film className="w-6 h-6 text-white/85" />
              <span
                className={`text-xs font-medium ${
                  prefs.mode === 'TRAILERS' ? 'text-white' : 'text-white/40'
                }`}
              >
                {prefs.mode === 'TRAILERS'
                  ? ui.selectedLabel
                  : ui.availableLabel}
              </span>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-white leading-snug">
                {ui.cardTrailersTitle}
              </h2>
              <p className="text-sm text-white/60 mt-1.5 leading-relaxed">
                {ui.cardTrailersDesc}
              </p>
            </div>
          </button>

          {/* Card 2: USB / Local Images */}
          <div
            ref={(el) => {
              mainControlRefs.current['card-usb'] = el;
            }}
            onFocus={() => setFocusTarget('card-usb')}
            onMouseEnter={() => setFocusTarget('card-usb')}
            onClick={() => {
              setFocusTarget('card-usb');
              setMode('LOCAL_IMAGES');
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (
                e.target === e.currentTarget &&
                (e.key === 'Enter' || e.key === ' ')
              ) {
                e.preventDefault();
                setMode('LOCAL_IMAGES');
              }
            }}
            className={`text-left rounded-2xl p-6 min-h-[200px] flex flex-col justify-between transition-all duration-200 cursor-pointer outline-none ${
              focusTarget === 'card-usb'
                ? 'bg-[#151D2C]/90 ring-2 ring-white scale-[1.03]'
                : prefs.mode === 'LOCAL_IMAGES'
                ? 'bg-[#111824]/85 ring-1 ring-white/30'
                : 'bg-[#0D1119]/80 ring-1 ring-white/10 hover:bg-[#141A26]/90'
            }`}
          >
            <div className="flex items-center justify-between w-full">
              <ImageIcon className="w-6 h-6 text-white/85" />
              <span
                className={`text-xs font-medium ${
                  prefs.mode === 'LOCAL_IMAGES' ? 'text-white' : 'text-white/40'
                }`}
              >
                {prefs.mode === 'LOCAL_IMAGES'
                  ? ui.selectedLabel
                  : ui.localUsbLabel}
              </span>
            </div>

            <div className="mt-8 space-y-3">
              <div>
                <h2 className="text-lg font-semibold text-white leading-snug">
                  {ui.cardUsbTitle}
                </h2>
                <p className="text-sm text-white/60 mt-1.5 leading-relaxed">
                  {ui.cardUsbDesc}
                </p>
              </div>

              <div
                onClick={(e) => e.stopPropagation()}
                className="flex flex-wrap items-center gap-x-4 gap-y-2"
              >
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white transition-colors cursor-pointer">
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>
                    {ui.choosePhotos} ({usbPhotos.length})
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => void handleLocalImagesUpload(e)}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => void handlePickUsbFolder()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/65 hover:text-white transition-colors cursor-pointer"
                >
                  <FolderTree className="w-3.5 h-3.5" />
                  <span>{ui.chooseFolder}</span>
                </button>

                <input
                  ref={folderInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
                  onChange={(e) => void handleLocalImagesUpload(e)}
                  className="hidden"
                />

                {hasCustomUsbPhotos && (
                  <button
                    type="button"
                    onClick={() => void handleResetUsbPhotos()}
                    aria-label={ui.clearPhotos}
                    title={ui.clearPhotos}
                    className="inline-flex items-center gap-1 text-xs text-white/45 hover:text-white/85 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Google Photos (Disabled - Coming soon) */}
          <div
            aria-disabled="true"
            className="text-left rounded-2xl p-6 min-h-[200px] flex flex-col justify-between bg-[#0A0D13]/75 ring-1 ring-white/5 opacity-45 cursor-not-allowed"
          >
            <div className="flex items-center justify-between w-full">
              <CloudOff className="w-6 h-6 text-white/45" />
              <span className="text-xs font-medium text-white/55">
                {ui.comingSoonBadge}
              </span>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-white/70 leading-snug">
                {ui.cardPhotosTitle}
              </h2>
              <p className="text-sm text-white/40 mt-1.5 leading-relaxed">
                {ui.cardPhotosDesc}
              </p>
            </div>
          </div>
        </div>

        {/* Clean Bottom Controls Row */}
        <div className="mt-8 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <button
              ref={(el) => {
                mainControlRefs.current['toggle-mute'] = el;
              }}
              type="button"
              onFocus={() => setFocusTarget('toggle-mute')}
              onMouseEnter={() => setFocusTarget('toggle-mute')}
              onClick={() => {
                setFocusTarget('toggle-mute');
                toggleMute();
              }}
              className={`px-5 py-3.5 rounded-xl flex items-center justify-between gap-4 transition-all duration-200 cursor-pointer outline-none ${
                focusTarget === 'toggle-mute'
                  ? 'bg-[#151D2C]/90 ring-2 ring-white scale-[1.02]'
                  : 'bg-[#0D1119]/85 ring-1 ring-white/10 hover:bg-[#141A26]'
              }`}
            >
              <div className="flex items-center gap-3">
                {prefs.muteTrailers ? (
                  <VolumeX className="w-4 h-4 text-white/55" />
                ) : (
                  <Volume2 className="w-4 h-4 text-white/90" />
                )}
                <span className="text-sm font-medium text-white whitespace-nowrap">
                  {ui.muteTrailers}
                </span>
              </div>

              <div
                className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 ${
                  prefs.muteTrailers ? 'bg-white/90' : 'bg-white/20'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full transition-transform ${
                    prefs.muteTrailers
                      ? 'translate-x-5 bg-[#05070A]'
                      : 'translate-x-0 bg-white'
                  }`}
                />
              </div>
            </button>

            <button
              ref={(el) => {
                mainControlRefs.current['btn-lang'] = el;
              }}
              type="button"
              onFocus={() => setFocusTarget('btn-lang')}
              onMouseEnter={() => setFocusTarget('btn-lang')}
              onClick={() => {
                setFocusTarget('btn-lang');
                openLangSheet();
              }}
              className={`px-5 py-3.5 rounded-xl flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer whitespace-nowrap outline-none ${
                focusTarget === 'btn-lang'
                  ? 'bg-[#151D2C]/90 ring-2 ring-white scale-[1.02]'
                  : 'bg-[#0D1119]/85 ring-1 ring-white/10 hover:bg-[#141A26]'
              }`}
            >
              <Globe className="w-4 h-4 text-white/80 shrink-0" />
              <span className="text-sm font-medium text-white">
                {ui.languageBtnLabel}
              </span>
              <span className="text-xs text-white/55 font-mono uppercase">
                {prefs.languageOverride === 'auto'
                  ? `${ui.languageAutoShort} (${langCode})`
                  : langCode}
              </span>
            </button>

            <button
              ref={(el) => {
                mainControlRefs.current['btn-system'] = el;
              }}
              type="button"
              onFocus={() => setFocusTarget('btn-system')}
              onMouseEnter={() => setFocusTarget('btn-system')}
              onClick={() => {
                setFocusTarget('btn-system');
                openSystemSheet();
              }}
              className={`px-5 py-3.5 rounded-xl flex items-center justify-between gap-3 transition-all duration-200 cursor-pointer whitespace-nowrap outline-none ${
                focusTarget === 'btn-system'
                  ? 'bg-[#151D2C]/90 ring-2 ring-white scale-[1.02]'
                  : 'bg-[#0D1119]/85 ring-1 ring-white/10 hover:bg-[#141A26]'
              }`}
            >
              <Settings className="w-4 h-4 text-white/80 shrink-0" />
              <span className="text-sm font-medium text-white">
                {ui.screensaverSettings}
              </span>
              {updateResult?.status === 'update_available' && (
                <ArrowDownToLine
                  className="w-3.5 h-3.5 text-sky-400 shrink-0"
                  aria-label={ui.updateAvailableBadge}
                />
              )}
            </button>
          </div>

          <button
            ref={(el) => {
              mainControlRefs.current['btn-preview'] = el;
            }}
            type="button"
            onFocus={() => setFocusTarget('btn-preview')}
            onMouseEnter={() => setFocusTarget('btn-preview')}
            onClick={() => {
              setFocusTarget('btn-preview');
              setIsPreviewActive(true);
            }}
            className={`px-7 py-3.5 rounded-xl flex items-center justify-center gap-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 outline-none ${
              focusTarget === 'btn-preview'
                ? 'bg-white text-[#05070A] ring-2 ring-white scale-[1.03]'
                : 'bg-white/90 hover:bg-white text-[#05070A]'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{ui.previewBtn}</span>
          </button>
        </div>
      </main>

      {/* Manual Language Switcher Sheet */}
      {showLangSheet && !isPreviewActive && (
        <div
          onClick={() => setShowLangSheet(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-[#0D1119] border border-white/15 rounded-2xl p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {ui.languageModalTitle}
                </h2>
                <p className="text-sm text-white/60 mt-1">
                  {ui.languageModalSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLangSheet(false)}
                aria-label={ui.doneBtn}
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <button
                ref={(el) => {
                  langBtnRefs.current[0] = el;
                }}
                type="button"
                onFocus={() => setLangFocusIdx(0)}
                onMouseEnter={() => setLangFocusIdx(0)}
                onClick={() => {
                  setPrefs((prev) => ({ ...prev, languageOverride: 'auto' }));
                  setShowLangSheet(false);
                }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer outline-none ${
                  langFocusIdx === 0
                    ? 'bg-[#151F30] border-white ring-2 ring-white scale-[1.01]'
                    : prefs.languageOverride === 'auto'
                    ? 'bg-[#151F30]/80 border-white/40'
                    : 'bg-[#111621] border-white/10 hover:bg-[#161D2B]'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-white">
                    {ui.languageAutoOptionTitle}
                  </div>
                  <div className="text-xs text-white/60 mt-0.5">
                    {ui.languageAutoOptionDesc} ({deviceLang.langCode.toUpperCase()})
                  </div>
                </div>
                {prefs.languageOverride === 'auto' && (
                  <Check className="w-4 h-4 text-white shrink-0" />
                )}
              </button>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                {LANGUAGE_OPTIONS.map((opt, idx) => {
                  const gridIdx = idx + 1;
                  const selected = prefs.languageOverride === opt.code;
                  const focused = langFocusIdx === gridIdx;
                  return (
                    <button
                      ref={(el) => {
                        langBtnRefs.current[gridIdx] = el;
                      }}
                      key={opt.code}
                      type="button"
                      onFocus={() => setLangFocusIdx(gridIdx)}
                      onMouseEnter={() => setLangFocusIdx(gridIdx)}
                      onClick={() => {
                        setPrefs((prev) => ({
                          ...prev,
                          languageOverride: opt.code,
                        }));
                        setShowLangSheet(false);
                      }}
                      className={`text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between gap-2 cursor-pointer outline-none ${
                        focused
                          ? 'bg-[#151F30] border-white ring-2 ring-white scale-[1.02]'
                          : selected
                          ? 'bg-[#151F30]/80 border-white/40'
                          : 'bg-[#111621] border-white/10 hover:bg-[#161D2B]'
                      }`}
                    >
                      <span className="text-sm font-medium text-white">
                        {opt.nativeName}
                      </span>
                      <span className="text-xs font-mono text-white/55">
                        {opt.shortCode}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clean Google TV System Screensaver, Backup & GitHub Updates Sheet */}
      {showSystemSheet && !isPreviewActive && (
        <div
          onClick={() => setShowSystemSheet(false)}
          className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-[#0D1119] border border-white/15 rounded-2xl p-7 shadow-2xl space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  {ui.settingsTitle}
                </h2>
                <p className="text-sm text-white/60 mt-1">
                  {ui.settingsSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSystemSheet(false)}
                aria-label={ui.doneBtn}
                className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Segmented Tabs */}
            <div className="flex items-center gap-1 p-1 rounded-xl bg-[#090C12] border border-white/10">
              <button
                ref={(el) => {
                  settingsControlRefs.current['tab-screensaver'] = el;
                }}
                type="button"
                onFocus={() => setSettingsFocusId('tab-screensaver')}
                onClick={() => {
                  setSettingsTab('screensaver');
                  setSettingsFocusId('tab-screensaver');
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap outline-none ${
                  settingsTab === 'screensaver'
                    ? 'bg-white text-[#05070A]'
                    : 'text-white/65 hover:text-white'
                } ${
                  settingsFocusId === 'tab-screensaver'
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-[#090C12]'
                    : ''
                }`}
              >
                {ui.tabScreensaver}
              </button>
              <button
                ref={(el) => {
                  settingsControlRefs.current['tab-updates'] = el;
                }}
                type="button"
                onFocus={() => setSettingsFocusId('tab-updates')}
                onClick={() => {
                  setSettingsTab('updates');
                  setSettingsFocusId('tab-updates');
                  if (!updateResult) {
                    void checkForUpdates();
                  }
                }}
                className={`flex-1 py-2 px-3 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap outline-none ${
                  settingsTab === 'updates'
                    ? 'bg-white text-[#05070A]'
                    : 'text-white/65 hover:text-white'
                } ${
                  settingsFocusId === 'tab-updates'
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-[#090C12]'
                    : ''
                }`}
              >
                {ui.tabUpdates}
              </button>
            </div>

            {settingsTab === 'screensaver' ? (
              <div className="space-y-3">
                {/* 1. System Screensaver Toggle */}
                <div
                  className={`p-4 rounded-xl bg-[#111621] border flex items-center justify-between gap-4 transition-all ${
                    settingsFocusId === 'toggle-system-default'
                      ? 'border-white ring-2 ring-white'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-white/85 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {ui.useAsDefaultTitle}
                      </div>
                      <div className="text-xs text-white/60 mt-0.5 leading-relaxed">
                        {ui.useAsDefaultDesc}
                      </div>
                    </div>
                  </div>
                  <button
                    ref={(el) => {
                      settingsControlRefs.current['toggle-system-default'] = el;
                    }}
                    type="button"
                    role="switch"
                    aria-checked={prefs.isSystemDefault}
                    onFocus={() => setSettingsFocusId('toggle-system-default')}
                    onClick={() => {
                      const next = !prefs.isSystemDefault;
                      setPrefs((prev) => ({
                        ...prev,
                        isSystemDefault: next,
                      }));
                      if (next && window.VoraAndroid?.openScreensaverSettings) {
                        window.VoraAndroid.openScreensaverSettings();
                      }
                    }}
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer outline-none ${
                      prefs.isSystemDefault ? 'bg-white/90' : 'bg-white/20'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full transition-transform ${
                        prefs.isSystemDefault
                          ? 'translate-x-5 bg-[#05070A]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </div>

                {/* 2. Display Over Other Apps (Backup) */}
                <div
                  className={`p-4 rounded-xl bg-[#111621] border space-y-4 transition-all ${
                    settingsFocusId === 'toggle-backup'
                      ? 'border-white ring-2 ring-white'
                      : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {ui.autoBackupTitle}
                      </div>
                      <div className="text-xs text-white/60 mt-0.5 leading-relaxed">
                        {ui.autoBackupDesc}
                      </div>
                    </div>
                    <button
                      ref={(el) => {
                        settingsControlRefs.current['toggle-backup'] = el;
                      }}
                      type="button"
                      role="switch"
                      aria-checked={prefs.internalFallbackEnabled}
                      onFocus={() => setSettingsFocusId('toggle-backup')}
                      onClick={() => {
                        const next = !prefs.internalFallbackEnabled;
                        setPrefs((prev) => ({
                          ...prev,
                          internalFallbackEnabled: next,
                        }));
                        if (next && window.VoraAndroid?.openOverlaySettings) {
                          window.VoraAndroid.openOverlaySettings();
                        }
                      }}
                      className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer outline-none ${
                        prefs.internalFallbackEnabled
                          ? 'bg-white/90'
                          : 'bg-white/20'
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full transition-transform ${
                          prefs.internalFallbackEnabled
                            ? 'translate-x-5 bg-[#05070A]'
                            : 'translate-x-0 bg-white'
                        }`}
                      />
                    </button>
                  </div>

                  {prefs.internalFallbackEnabled && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10">
                      <span className="text-xs text-white/65">
                        {ui.idleWaitLabel}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[
                          { id: 'wait-0.25' as const, label: `15 ${ui.secUnit}`, value: 0.25 },
                          { id: 'wait-2' as const, label: `2 ${ui.minUnit}`, value: 2 },
                          { id: 'wait-5' as const, label: `5 ${ui.minUnit}`, value: 5 },
                          { id: 'wait-10' as const, label: `10 ${ui.minUnit}`, value: 10 },
                        ].map((opt) => (
                          <button
                            ref={(el) => {
                              settingsControlRefs.current[opt.id] = el;
                            }}
                            key={opt.value}
                            type="button"
                            onFocus={() => setSettingsFocusId(opt.id)}
                            onClick={() => {
                              setSettingsFocusId(opt.id);
                              setPrefs((prev) => ({
                                ...prev,
                                idleMinutes: opt.value,
                              }));
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer outline-none ${
                              prefs.idleMinutes === opt.value
                                ? 'bg-white text-[#05070A]'
                                : 'bg-white/5 text-white/70 hover:bg-white/15'
                            } ${
                              settingsFocusId === opt.id
                                ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111621]'
                                : ''
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Simplified GitHub VoraScreen Updates Tab */
              <div className="p-5 rounded-xl bg-[#111621] border border-white/10 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <GitBranch className="w-5 h-5 text-white/85 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {DEFAULT_GITHUB_REPO}
                      </div>
                      <p className="text-xs text-white/60 mt-0.5 leading-relaxed">
                        {ui.updatesSubtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-white/75 tabular-nums shrink-0">
                    v{APP_VERSION}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10">
                  <div className="text-xs text-white/75 leading-relaxed">
                    {(!updateResult ||
                      updateResult.status === 'unconfigured' ||
                      updateResult.status === 'up_to_date') && (
                      <span className="text-white">{ui.statusUpToDate}</span>
                    )}
                    {updateResult?.status === 'update_available' && (
                      <span className="text-sky-300 font-medium">
                        {ui.statusUpdateAvailable}{' '}
                        <span className="font-mono tabular-nums">
                          v{updateResult.latestVersion}
                        </span>
                      </span>
                    )}
                    {updateResult?.status === 'no_releases' && (
                      <span>{ui.statusNoReleases}</span>
                    )}
                    {updateResult?.status === 'not_found' && (
                      <span>{ui.statusRepoNotFound}</span>
                    )}
                    {updateResult?.status === 'error' && (
                      <span>{ui.statusError}</span>
                    )}
                  </div>

                  <button
                    ref={(el) => {
                      settingsControlRefs.current['btn-check-updates'] = el;
                    }}
                    type="button"
                    disabled={isCheckingUpdate}
                    onFocus={() => setSettingsFocusId('btn-check-updates')}
                    onClick={() => {
                      setSettingsFocusId('btn-check-updates');
                      void checkForUpdates();
                    }}
                    className={`px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-50 text-xs font-semibold text-white transition-all cursor-pointer whitespace-nowrap flex items-center gap-2 shrink-0 outline-none ${
                      settingsFocusId === 'btn-check-updates'
                        ? 'ring-2 ring-white'
                        : ''
                    }`}
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        isCheckingUpdate ? 'animate-spin' : ''
                      }`}
                    />
                    <span>
                      {isCheckingUpdate
                        ? ui.checkingUpdatesBtn
                        : ui.checkUpdatesBtn}
                    </span>
                  </button>
                </div>

                {updateResult?.status === 'update_available' && (
                  <div className="pt-2 border-t border-white/10 space-y-2.5">
                    {updateResult.releaseNotes && (
                      <p className="text-xs text-white/60 line-clamp-3 leading-relaxed">
                        {updateResult.releaseNotes}
                      </p>
                    )}
                    {updateResult.downloadUrl && (
                      <a
                        ref={(el) => {
                          settingsControlRefs.current['btn-download-update'] = el;
                        }}
                        href={updateResult.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onFocus={() => setSettingsFocusId('btn-download-update')}
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#05070A] text-xs font-semibold hover:bg-white/90 transition-all outline-none ${
                          settingsFocusId === 'btn-download-update'
                            ? 'ring-2 ring-white ring-offset-2 ring-offset-[#111621]'
                            : ''
                        }`}
                      >
                        <ArrowDownToLine className="w-3.5 h-3.5" />
                        <span>{ui.downloadUpdateBtn}</span>
                      </a>
                    )}
                  </div>
                )}

                <div
                  className={`flex items-center justify-between gap-4 pt-3 border-t border-white/10 rounded-lg transition-all ${
                    settingsFocusId === 'toggle-auto-updates'
                      ? 'ring-2 ring-white p-2 -mx-2'
                      : ''
                  }`}
                >
                  <span className="text-xs text-white/70">
                    {ui.autoCheckUpdatesLabel}
                  </span>
                  <button
                    ref={(el) => {
                      settingsControlRefs.current['toggle-auto-updates'] = el;
                    }}
                    type="button"
                    role="switch"
                    aria-checked={prefs.autoCheckUpdates}
                    onFocus={() => setSettingsFocusId('toggle-auto-updates')}
                    onClick={() =>
                      setPrefs((prev) => ({
                        ...prev,
                        autoCheckUpdates: !prev.autoCheckUpdates,
                      }))
                    }
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer outline-none ${
                      prefs.autoCheckUpdates ? 'bg-white/90' : 'bg-white/20'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full transition-transform ${
                        prefs.autoCheckUpdates
                          ? 'translate-x-5 bg-[#05070A]'
                          : 'translate-x-0 bg-white'
                      }`}
                    />
                  </button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-end pt-1">
              <button
                ref={(el) => {
                  settingsControlRefs.current['btn-settings-done'] = el;
                }}
                type="button"
                onFocus={() => setSettingsFocusId('btn-settings-done')}
                onClick={() => setShowSystemSheet(false)}
                className={`px-5 py-2 rounded-xl bg-white text-[#05070A] text-xs font-semibold transition-all cursor-pointer outline-none ${
                  settingsFocusId === 'btn-settings-done'
                    ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0D1119] scale-[1.03]'
                    : ''
                }`}
              >
                {ui.doneBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Interactive Screensaver */}
      {isPreviewActive && (
        <ScreensaverOverlay
          mode={prefs.mode}
          isMuted={prefs.muteTrailers}
          currentTrailer={currentTrailer}
          nextTrailer={nextTrailer}
          photos={usbPhotos}
          ui={ui}
          rawLocale={rawLocale}
          onNextTrailer={advanceTrailer}
          onToggleMute={toggleMute}
          onExit={() => {
            if (isDreamLaunch && window.VoraAndroid?.exitScreensaver) {
              window.VoraAndroid.exitScreensaver();
            } else {
              setIsPreviewActive(false);
            }
          }}
        />
      )}
    </div>
  );
}
