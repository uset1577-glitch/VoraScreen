import {
  GitHubUpdateResult,
  RealTrailerItem,
  StreamingPlatform,
} from '../types/media';

export interface VoraAndroidBridge {
  isAndroidTv?: () => boolean;
  getAppVersion?: () => string;
  openScreensaverSettings?: () => void;
  openOverlaySettings?: () => void;
  exitScreensaver?: () => void;
}

declare global {
  interface Window {
    VoraAndroid?: VoraAndroidBridge;
  }
}

export function isStandaloneApkRuntime(): boolean {
  return (
    typeof window !== 'undefined' &&
    (typeof window.VoraAndroid !== 'undefined' ||
      window.location.hostname === 'appassets.androidplatform.net')
  );
}

async function fetchJsonViaAndroidProxy<T>(targetUrl: string): Promise<T | null> {
  try {
    const res = await fetch(
      `/api/proxy?url=${encodeURIComponent(targetUrl)}`,
      { headers: { Accept: 'application/json' } }
    );
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

const BLOCKED_RATINGS = new Set([
  'R',
  'NC-17',
  'NC17',
  'TV-MA',
  'TVMA',
  'EXPLICIT',
  'UNRATED',
  'NR',
  'X',
  'XXX',
  '18',
  '18+',
  'ADULT',
  'ADULTS ONLY',
  'MATURE',
  'AO',
]);

const BLOCKED_KEYWORDS_REGEX =
  /\b(xxx|porn|erotic|erótica|erotico|adult only|onlyfans|playboy|penthouse|hentai|uncut|unrated|stripper|fetish)\b/i;

function isSafeFamilyOrTeen(
  rating: string | undefined,
  title: string,
  genre: string,
  overview: string
): boolean {
  if (
    BLOCKED_KEYWORDS_REGEX.test(title) ||
    BLOCKED_KEYWORDS_REGEX.test(genre) ||
    BLOCKED_KEYWORDS_REGEX.test(overview)
  ) {
    return false;
  }
  if (!rating || !rating.trim()) return true;
  const normalized = rating.trim().toUpperCase();
  if (BLOCKED_RATINGS.has(normalized)) return false;
  if (normalized.includes('18') || normalized.includes('ADULT')) return false;
  return true;
}

function mapChannelNameToPlatform(name: string): StreamingPlatform | null {
  const n = name.toLowerCase();
  if (/\bnetflix\b/.test(n)) return 'Netflix';
  if (/\b(hbo|max)\b/.test(n)) return 'HBO';
  if (/\bdisney\+?\b/.test(n)) return 'Disney+';
  if (/\b(amazon|prime video)\b/.test(n)) return 'Prime Video';
  if (/\bapple tv\+?\b/.test(n)) return 'Apple TV+';
  if (/\b(paramount\+?|showtime|nickelodeon)\b/.test(n)) return 'Paramount+';
  if (/\bcrunchyroll\b/.test(n)) return 'Crunchyroll';
  return null;
}

function inferStreamingPlatform(
  rightsText: string,
  artistText: string,
  titleText: string
): StreamingPlatform | null {
  const combined = `${rightsText} ${artistText} ${titleText}`.toLowerCase();

  if (/\bnetflix\b/.test(combined)) return 'Netflix';
  if (/\b(apple tv|apple studios|apple original|apple video|apple inc)\b/.test(combined)) {
    return 'Apple TV+';
  }
  if (
    /\b(amazon content services|amazon studios|amazon mgm|prime video|metro-goldwyn-mayer|mgm studios)\b/.test(
      combined
    )
  ) {
    return 'Prime Video';
  }
  const isNonDisneyPartner =
    /\b(columbia pictures|sony pictures|tri-star|tristar|universal)\b/.test(combined);
  if (
    !isNonDisneyPartner &&
    /\b(walt disney|disney\+|disney television|pixar|lucasfilm|20th century studios|20th century fox|searchlight pictures|marvel studios)\b/.test(
      combined
    )
  ) {
    return 'Disney+';
  }
  if (
    /\b(home box office|hbo|max original|warner bros|new line cinema|dc entertainment|dc studios|cartoon network|adult swim)\b/.test(
      combined
    )
  ) {
    return 'HBO';
  }
  if (
    /\b(paramount pictures|paramount global|paramount television|paramount\+|showtime|nickelodeon|cbs studios|viacom)\b/.test(
      combined
    )
  ) {
    return 'Paramount+';
  }
  if (/\b(crunchyroll|funimation|aniplex)\b/.test(combined)) {
    return 'Crunchyroll';
  }
  return null;
}

function getVideoResolutionArea(videoUrl: string): number {
  const match = videoUrl.match(/\.(\d{3,4})x(\d{3,4})\./);
  if (!match) return 640 * 360;
  return Number(match[1]) * Number(match[2]);
}

function pickBestVideoUrl(urls: string[]): { url: string; area: number } {
  let bestUrl = urls[0];
  let bestArea = getVideoResolutionArea(bestUrl);
  for (const url of urls) {
    const area = getVideoResolutionArea(url);
    if (area > bestArea) {
      bestArea = area;
      bestUrl = url;
    }
  }
  return { url: bestUrl, area: bestArea };
}

function upscaleArtwork(url: string): string {
  return url.replace(/\/\d+x\d+bb\.(png|jpg|webp)$/i, '/1600x1600bb.jpg');
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const STANDALONE_FEEDS: Record<
  string,
  Array<{ url: string; mediaType: 'Película' | 'Serie'; languageCode: string; languageLabel: string }>
> = {
  es: [
    { url: 'https://itunes.apple.com/mx/rss/topmovies/limit=35/json', mediaType: 'Película', languageCode: 'es', languageLabel: 'Español Latino' },
    { url: 'https://itunes.apple.com/es/rss/topmovies/limit=25/json', mediaType: 'Película', languageCode: 'es', languageLabel: 'Español' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=25/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
  en: [
    { url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/json', mediaType: 'Película', languageCode: 'en', languageLabel: 'English' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=30/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
    { url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/json', mediaType: 'Película', languageCode: 'es', languageLabel: 'Español Latino' },
  ],
  fr: [
    { url: 'https://itunes.apple.com/fr/rss/topmovies/limit=30/json', mediaType: 'Película', languageCode: 'fr', languageLabel: 'Français' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=20/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
  pt: [
    { url: 'https://itunes.apple.com/br/rss/topmovies/limit=30/json', mediaType: 'Película', languageCode: 'pt', languageLabel: 'Português' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=20/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
  de: [
    { url: 'https://itunes.apple.com/de/rss/topmovies/limit=30/json', mediaType: 'Película', languageCode: 'de', languageLabel: 'Deutsch' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=20/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
  it: [
    { url: 'https://itunes.apple.com/it/rss/topmovies/limit=30/json', mediaType: 'Película', languageCode: 'it', languageLabel: 'Italiano' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=20/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
  ja: [
    { url: 'https://itunes.apple.com/jp/rss/topmovies/limit=30/json', mediaType: 'Película', languageCode: 'ja', languageLabel: '日本語' },
    { url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=20/json', mediaType: 'Serie', languageCode: 'en', languageLabel: 'English' },
  ],
};

export async function fetchStandaloneTrailers(
  langCode: string,
  excludedIds: Set<string>
): Promise<RealTrailerItem[]> {
  const feeds = STANDALONE_FEEDS[langCode] ?? STANDALONE_FEEDS.es;
  const responses = await Promise.all(
    feeds.map(async (src) => {
      const json = await fetchJsonViaAndroidProxy<{
        feed?: { entry?: Array<Record<string, unknown>> };
      }>(src.url);
      return { src, entries: json?.feed?.entry ?? [] };
    })
  );

  const now = Date.now();
  const seenIds = new Set<string>();
  const seriesPlatformMap = new Map<string, StreamingPlatform | null>();

  const tvArtists = new Set<string>();
  for (const { src, entries } of responses) {
    if (src.mediaType !== 'Serie') continue;
    for (const e of entries) {
      const artist = (e['im:artist'] as { label?: string } | undefined)?.label;
      if (artist) tvArtists.add(artist);
    }
  }

  await Promise.all(
    Array.from(tvArtists)
      .slice(0, 20)
      .map(async (showName) => {
        const tvJson = await fetchJsonViaAndroidProxy<{
          network?: { name?: string } | null;
          webChannel?: { name?: string } | null;
        }>(`https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(showName)}`);
        const ch = tvJson?.webChannel?.name || tvJson?.network?.name || '';
        if (ch) {
          seriesPlatformMap.set(showName.toLowerCase(), mapChannelNameToPlatform(ch));
        }
      })
  );

  const items: RealTrailerItem[] = [];
  for (const { src, entries } of responses) {
    for (const entry of entries) {
      const title = (entry['im:name'] as { label?: string } | undefined)?.label?.trim();
      if (!title) continue;

      const rawLinks = entry.link;
      const links = Array.isArray(rawLinks) ? rawLinks : rawLinks ? [rawLinks] : [];
      const videoLinks = links
        .filter(
          (l: { attributes?: { rel?: string; href?: string } }) =>
            l?.attributes?.rel === 'enclosure' && typeof l?.attributes?.href === 'string'
        )
        .map((l: { attributes: { href: string } }) => l.attributes.href);
      if (videoLinks.length === 0) continue;

      const images = (entry['im:image'] as Array<{ label?: string }> | undefined) ?? [];
      const largestImg = images[images.length - 1]?.label ?? images[0]?.label ?? '';
      if (!largestImg) continue;

      const idObj = (entry.id as { attributes?: { 'im:id'?: string } } | undefined)?.attributes;
      const itemId = idObj?.['im:id'] ?? `${src.mediaType}-${title.toLowerCase()}`;
      if (seenIds.has(itemId)) continue;

      const genre =
        (entry.category as { attributes?: { label?: string } } | undefined)?.attributes
          ?.label ?? 'Estreno';
      const overview =
        (entry.summary as { label?: string } | undefined)?.label?.trim() ?? '';

      if (!isSafeFamilyOrTeen(undefined, title, genre, overview)) continue;

      seenIds.add(itemId);
      const { url: bestVideoUrl, area: videoArea } = pickBestVideoUrl(videoLinks);
      const releaseLabel = entry['im:releaseDate'] as
        | { label?: string; attributes?: { label?: string } }
        | undefined;
      const isoRelease = releaseLabel?.label ?? '';
      const displayRelease = releaseLabel?.attributes?.label ?? '';
      const parsedTime = Date.parse(isoRelease || displayRelease);
      const releaseTimestamp = Number.isFinite(parsedTime) ? parsedTime : 0;
      const yearMatch = (isoRelease || displayRelease).match(/\b(19|20)\d{2}\b/);
      const releaseYear = yearMatch ? yearMatch[0] : '2026';

      const rights = (entry.rights as { label?: string } | undefined)?.label ?? '';
      const artist = (entry['im:artist'] as { label?: string } | undefined)?.label ?? '';

      let streamingPlatform = inferStreamingPlatform(rights, artist, title);
      if (src.mediaType === 'Serie' && artist) {
        const tvKey = artist.toLowerCase();
        if (seriesPlatformMap.has(tvKey)) {
          streamingPlatform = seriesPlatformMap.get(tvKey) ?? null;
        }
      }

      items.push({
        id: itemId,
        title,
        mediaType: src.mediaType,
        genre,
        languageCode: src.languageCode,
        languageLabel: src.languageLabel,
        releaseYear,
        releaseTimestamp,
        contentRating: 'TP',
        streamingPlatform,
        isUpcomingStreaming: releaseTimestamp > now && streamingPlatform !== null,
        overview,
        artworkUrl: upscaleArtwork(largestImg),
        videoUrl: bestVideoUrl,
        videoArea,
      });
    }
  }

  const unplayed = items.filter((i) => !excludedIds.has(i.id));
  const pool = unplayed.length >= 6 ? unplayed : items;
  return shuffleArray(pool).slice(0, 30);
}

const normalizeVersion = (v: string) =>
  v.trim().replace(/^v/i, '').split('-')[0];

const compareSemver = (a: string, b: string): number => {
  const pa = normalizeVersion(a).split('.').map((n) => parseInt(n, 10) || 0);
  const pb = normalizeVersion(b).split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const va = pa[i] ?? 0;
    const vb = pb[i] ?? 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
};

export async function checkStandaloneUpdates(
  owner: string,
  repo: string,
  currentVersion: string
): Promise<GitHubUpdateResult> {
  const repoFullName = `${owner}/${repo}`;
  const relUrl = `https://api.github.com/repos/${owner}/${repo}/releases/latest`;

  let rel: {
    tag_name?: string;
    name?: string;
    body?: string;
    published_at?: string;
    html_url?: string;
    assets?: Array<{ name?: string; browser_download_url?: string }>;
  } | null = null;

  if (isStandaloneApkRuntime()) {
    rel = await fetchJsonViaAndroidProxy(relUrl);
  } else {
    const r = await fetch(relUrl, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (r.ok) rel = await r.json();
  }

  if (rel && (rel.tag_name || rel.name)) {
    const latestVersion = normalizeVersion(rel.tag_name || rel.name || '');
    const apkAsset = rel.assets?.find((a) =>
      (a.name || '').toLowerCase().endsWith('.apk')
    );
    const hasUpdate =
      Boolean(latestVersion) && compareSemver(latestVersion, currentVersion) > 0;

    return {
      status: hasUpdate ? 'update_available' : 'up_to_date',
      repoFullName,
      currentVersion,
      latestVersion: latestVersion || currentVersion,
      releaseName: rel.name || rel.tag_name || null,
      releaseNotes: rel.body ? rel.body.slice(0, 320) : null,
      publishedAt: rel.published_at || null,
      htmlUrl: rel.html_url || `https://github.com/${repoFullName}/releases`,
      downloadUrl:
        apkAsset?.browser_download_url ||
        rel.html_url ||
        `https://github.com/${repoFullName}/releases`,
    };
  }

  return {
    status: 'no_releases',
    repoFullName,
    currentVersion,
    latestVersion: null,
    releaseName: null,
    releaseNotes: null,
    publishedAt: null,
    htmlUrl: `https://github.com/${repoFullName}`,
    downloadUrl: null,
  };
}
