import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type StreamingPlatform =
  | 'HBO'
  | 'Disney+'
  | 'Netflix'
  | 'Prime Video'
  | 'Paramount+'
  | 'Apple TV+'
  | 'Crunchyroll';

export interface RealTrailerItem {
  id: string;
  title: string;
  mediaType: 'Película' | 'Serie';
  genre: string;
  languageCode: string;
  languageLabel: string;
  releaseYear: string;
  releaseTimestamp: number;
  contentRating: string;
  streamingPlatform: StreamingPlatform | null;
  isUpcomingStreaming: boolean;
  overview: string;
  artworkUrl: string;
  videoUrl: string;
  videoArea: number;
  artToken: string;
}

interface CacheState {
  items: RealTrailerItem[];
  catalogDate: string;
  fetchedAt: number;
}

let catalogCache: CacheState = {
  items: [],
  catalogDate: '',
  fetchedAt: 0,
};

interface FeedSource {
  url: string;
  mediaType: 'Película' | 'Serie';
  fallbackGenre: string;
  languageCode: string;
  languageLabel: string;
  regionRank: number; // Lower rank wins inside the same languageCode (e.g., mx before es)
}

const FEED_SOURCES: FeedSource[] = [
  // Spanish (Latin America first, then Spain)
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=35/json',
    mediaType: 'Película',
    fallbackGenre: 'Estreno',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4404/json',
    mediaType: 'Película',
    fallbackGenre: 'Comedia',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4402/json',
    mediaType: 'Película',
    fallbackGenre: 'Animación',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4401/json',
    mediaType: 'Película',
    fallbackGenre: 'Acción y aventura',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4410/json',
    mediaType: 'Película',
    fallbackGenre: 'Familia',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4413/json',
    mediaType: 'Película',
    fallbackGenre: 'Ciencia ficción',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/mx/rss/topmovies/limit=18/genre=4406/json',
    mediaType: 'Película',
    fallbackGenre: 'Drama',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/ar/rss/topmovies/limit=25/json',
    mediaType: 'Película',
    fallbackGenre: 'Estreno',
    languageCode: 'es',
    languageLabel: 'Español Latino',
    regionRank: 2,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=35/json',
    mediaType: 'Película',
    fallbackGenre: 'Estreno',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=18/genre=4404/json',
    mediaType: 'Película',
    fallbackGenre: 'Comedia',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=18/genre=4402/json',
    mediaType: 'Película',
    fallbackGenre: 'Animación',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=18/genre=4410/json',
    mediaType: 'Película',
    fallbackGenre: 'Familia',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=18/genre=4413/json',
    mediaType: 'Película',
    fallbackGenre: 'Ciencia ficción',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  {
    url: 'https://itunes.apple.com/es/rss/topmovies/limit=18/genre=4406/json',
    mediaType: 'Película',
    fallbackGenre: 'Drama',
    languageCode: 'es',
    languageLabel: 'Español',
    regionRank: 3,
  },
  // English Movies & TV Series
  {
    url: 'https://itunes.apple.com/us/rss/topmovies/limit=35/json',
    mediaType: 'Película',
    fallbackGenre: 'New Release',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/us/rss/topmovies/limit=18/genre=4404/json',
    mediaType: 'Película',
    fallbackGenre: 'Comedy',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/us/rss/topmovies/limit=18/genre=4410/json',
    mediaType: 'Película',
    fallbackGenre: 'Family',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/us/rss/topmovies/limit=18/genre=4413/json',
    mediaType: 'Película',
    fallbackGenre: 'Sci-Fi',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/us/rss/toptvepisodes/limit=40/json',
    mediaType: 'Serie',
    fallbackGenre: 'TV Series',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/gb/rss/toptvepisodes/limit=30/json',
    mediaType: 'Serie',
    fallbackGenre: 'TV Series',
    languageCode: 'en',
    languageLabel: 'English',
    regionRank: 2,
  },
  // Other Languages (French, Portuguese, Italian, German, Japanese)
  {
    url: 'https://itunes.apple.com/fr/rss/topmovies/limit=25/json',
    mediaType: 'Película',
    fallbackGenre: 'Cinéma',
    languageCode: 'fr',
    languageLabel: 'Français',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/br/rss/topmovies/limit=25/json',
    mediaType: 'Película',
    fallbackGenre: 'Cinema',
    languageCode: 'pt',
    languageLabel: 'Português',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/it/rss/topmovies/limit=20/json',
    mediaType: 'Película',
    fallbackGenre: 'Cinema',
    languageCode: 'it',
    languageLabel: 'Italiano',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/de/rss/topmovies/limit=20/json',
    mediaType: 'Película',
    fallbackGenre: 'Kino',
    languageCode: 'de',
    languageLabel: 'Deutsch',
    regionRank: 1,
  },
  {
    url: 'https://itunes.apple.com/jp/rss/topmovies/limit=20/json',
    mediaType: 'Película',
    fallbackGenre: '映画',
    languageCode: 'ja',
    languageLabel: '日本語',
    regionRank: 1,
  },
];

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

  if (!rating || !rating.trim()) {
    return true;
  }

  const normalized = rating.trim().toUpperCase();
  if (BLOCKED_RATINGS.has(normalized)) {
    return false;
  }
  if (normalized.includes('18') || normalized.includes('ADULT')) {
    return false;
  }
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

  // 1. Confirmed Netflix originals/releases only
  if (/\bnetflix\b/.test(combined)) {
    return 'Netflix';
  }

  // 2. Confirmed Apple TV+ originals/studios
  if (/\b(apple tv|apple studios|apple original|apple video|apple inc)\b/.test(combined)) {
    return 'Apple TV+';
  }

  // 3. Confirmed Amazon / MGM / Prime Video releases
  if (/\b(amazon content services|amazon studios|amazon mgm|prime video|metro-goldwyn-mayer|mgm studios)\b/.test(combined)) {
    return 'Prime Video';
  }

  // 4. Confirmed Disney / Pixar / Lucasfilm / 20th Century (strictly excluding Sony/Columbia/Universal co-productions like Spider-Man)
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

  // 5. Confirmed HBO / Max / Warner Bros. Discovery originals & studio titles
  if (
    /\b(home box office|hbo|max original|warner bros|new line cinema|dc entertainment|dc studios|cartoon network|adult swim)\b/.test(
      combined
    )
  ) {
    return 'HBO';
  }

  // 6. Confirmed Paramount+ / Showtime / Nickelodeon studio titles
  if (
    /\b(paramount pictures|paramount global|paramount television|paramount\+|showtime|nickelodeon|cbs studios|viacom)\b/.test(
      combined
    )
  ) {
    return 'Paramount+';
  }

  // 7. Confirmed Crunchyroll anime releases
  if (/\b(crunchyroll|funimation|aniplex)\b/.test(combined)) {
    return 'Crunchyroll';
  }

  // Do NOT guess or assign unrelated studios/theatrical releases to random platforms
  return null;
}

async function resolveTvPlatformsViaTvMaze(
  seriesNames: string[]
): Promise<Map<string, StreamingPlatform | null>> {
  const map = new Map<string, StreamingPlatform | null>();
  const uniqueNames = Array.from(new Set(seriesNames.filter(Boolean))).slice(0, 35);

  await Promise.all(
    uniqueNames.map(async (showName) => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2500);
      try {
        const res = await fetch(
          `https://api.tvmaze.com/singlesearch/shows?q=${encodeURIComponent(
            showName
          )}`,
          {
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          }
        );
        if (!res.ok) return;
        const json = (await res.json()) as {
          network?: { name?: string } | null;
          webChannel?: { name?: string } | null;
        };
        const channelName =
          json.webChannel?.name || json.network?.name || '';
        if (channelName) {
          map.set(showName.toLowerCase(), mapChannelNameToPlatform(channelName));
        }
      } catch {
        // Ignore timeout/network failure and keep rights-based detection
      } finally {
        clearTimeout(timeout);
      }
    })
  );

  return map;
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

interface LookupRecord {
  trackId?: number;
  collectionId?: number;
  contentAdvisoryRating?: string;
  primaryGenreName?: string;
  releaseDate?: string;
  longDescription?: string;
  shortDescription?: string;
  artworkUrl100?: string;
}

async function enrichViaLookup(
  ids: string[]
): Promise<Map<string, LookupRecord>> {
  const map = new Map<string, LookupRecord>();
  const chunkSize = 50;

  for (let i = 0; i < ids.length; i += chunkSize) {
    const chunk = ids.slice(i, i + chunkSize);
    try {
      const res = await fetch(
        `https://itunes.apple.com/lookup?id=${encodeURIComponent(
          chunk.join(',')
        )}`,
        { headers: { Accept: 'application/json' } }
      );
      if (!res.ok) continue;
      const json = (await res.json()) as { results?: LookupRecord[] };
      for (const rec of json.results ?? []) {
        const key = String(rec.trackId ?? rec.collectionId ?? '');
        if (key) {
          map.set(key, rec);
        }
      }
    } catch {
      // Continue silently
    }
  }

  return map;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

async function fetchDailyTrailersCatalog(): Promise<RealTrailerItem[]> {
  const todayKey = getTodayKey();
  const now = Date.now();

  if (
    catalogCache.items.length > 0 &&
    catalogCache.catalogDate === todayKey &&
    now - catalogCache.fetchedAt < 24 * 60 * 60 * 1000
  ) {
    return catalogCache.items;
  }

  const responses = await Promise.all(
    FEED_SOURCES.map(async (source) => {
      try {
        const res = await fetch(source.url, {
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return { source, entries: [] };
        const json = (await res.json()) as {
          feed?: { entry?: Array<Record<string, unknown>> };
        };
        return {
          source,
          entries: json.feed?.entry ?? [],
        };
      } catch {
        return { source, entries: [] };
      }
    })
  );

  responses.sort((a, b) => a.source.regionRank - b.source.regionRank);

  interface RawCandidate {
    key: string; // `${languageCode}:${id}`
    id: string;
    title: string;
    mediaType: 'Película' | 'Serie';
    genre: string;
    languageCode: string;
    languageLabel: string;
    regionRank: number;
    releaseYear: string;
    releaseTimestamp: number;
    rights: string;
    artist: string;
    overview: string;
    artworkUrl: string;
    artToken: string;
    videoUrls: string[];
  }

  const candidateByKey = new Map<string, RawCandidate>();

  for (const { source, entries } of responses) {
    for (const entry of entries) {
      const rawName = (entry['im:name'] as { label?: string } | undefined)
        ?.label;
      if (!rawName) continue;
      const cleanTitle = rawName.trim();
      const titleKey = cleanTitle.toLowerCase();

      const rawLinks = entry.link;
      const links = Array.isArray(rawLinks)
        ? rawLinks
        : rawLinks
        ? [rawLinks]
        : [];
      const videoLinks = links
        .filter(
          (l: { attributes?: { rel?: string; href?: string } }) =>
            l?.attributes?.rel === 'enclosure' &&
            typeof l?.attributes?.href === 'string' &&
            l.attributes.href.length > 0
        )
        .map((l: { attributes: { href: string } }) => l.attributes.href);

      if (videoLinks.length === 0) continue;

      const images =
        (entry['im:image'] as Array<{ label?: string }> | undefined) ?? [];
      const largestImg =
        images[images.length - 1]?.label ?? images[0]?.label ?? '';
      if (!largestImg) continue;

      const artMatch = largestImg.match(/\/([^/]+)\/\d+x\d+bb\./);
      const artToken = artMatch ? artMatch[1] : '';

      const idObj = (
        entry.id as { attributes?: { 'im:id'?: string } } | undefined
      )?.attributes;
      const itemId =
        idObj?.['im:id'] ??
        `${source.mediaType}-${titleKey.replace(/[^a-z0-9]/g, '')}`;

      const langItemKey = `${source.languageCode}:${itemId}`;
      const existing = candidateByKey.get(langItemKey);
      if (existing) {
        if (existing.regionRank === source.regionRank) {
          existing.videoUrls.push(...videoLinks);
        }
        continue;
      }

      const rawCat =
        (entry.category as { attributes?: { label?: string } } | undefined)
          ?.attributes?.label ?? source.fallbackGenre;

      const releaseLabel = entry['im:releaseDate'] as
        | { label?: string; attributes?: { label?: string } }
        | undefined;
      const isoRelease = releaseLabel?.label ?? '';
      const displayRelease = releaseLabel?.attributes?.label ?? '';
      const parsedTime = Date.parse(isoRelease || displayRelease);
      const yearMatch = (isoRelease || displayRelease).match(
        /\b(19|20)\d{2}\b/
      );
      const releaseYear = yearMatch ? yearMatch[0] : '2026';

      const rights =
        (entry.rights as { label?: string } | undefined)?.label ?? '';
      const artist =
        (entry['im:artist'] as { label?: string } | undefined)?.label ?? '';
      const summary =
        (entry.summary as { label?: string } | undefined)?.label?.trim() ?? '';

      candidateByKey.set(langItemKey, {
        key: langItemKey,
        id: itemId,
        title: cleanTitle,
        mediaType: source.mediaType,
        genre: rawCat,
        languageCode: source.languageCode,
        languageLabel: source.languageLabel,
        regionRank: source.regionRank,
        releaseYear,
        releaseTimestamp: Number.isFinite(parsedTime) ? parsedTime : 0,
        rights,
        artist,
        overview: summary,
        artworkUrl: upscaleArtwork(largestImg),
        artToken,
        videoUrls: videoLinks,
      });
    }
  }

  const allCandidates = Array.from(candidateByKey.values());
  const uniqueNumericIds = Array.from(
    new Set(
      allCandidates.map((c) => c.id).filter((id) => /^\d+$/.test(id))
    )
  );
  const tvSeriesArtists = allCandidates
    .filter((c) => c.mediaType === 'Serie' && c.artist)
    .map((c) => c.artist);

  const [lookupMap, tvPlatformMap] = await Promise.all([
    enrichViaLookup(uniqueNumericIds),
    resolveTvPlatformsViaTvMaze(tvSeriesArtists),
  ]);

  const safeItems: RealTrailerItem[] = [];

  for (const cand of allCandidates) {
    const info = lookupMap.get(cand.id);
    const advisory = info?.contentAdvisoryRating;
    const overview =
      cand.overview || info?.longDescription || info?.shortDescription || '';

    if (!isSafeFamilyOrTeen(advisory, cand.title, cand.genre, overview)) {
      continue;
    }

    const { url: bestVideoUrl, area: videoArea } = pickBestVideoUrl(
      cand.videoUrls
    );

    const lookupTime = info?.releaseDate ? Date.parse(info.releaseDate) : NaN;
    const releaseTimestamp = Number.isFinite(lookupTime)
      ? lookupTime
      : cand.releaseTimestamp;
    const releaseYear = Number.isFinite(lookupTime)
      ? String(new Date(lookupTime).getUTCFullYear())
      : cand.releaseYear;

    const bestArtwork = info?.artworkUrl100
      ? upscaleArtwork(info.artworkUrl100)
      : cand.artworkUrl;

    let streamingPlatform = inferStreamingPlatform(
      cand.rights,
      cand.artist,
      cand.title
    );

    if (cand.mediaType === 'Serie' && cand.artist) {
      const tvKey = cand.artist.toLowerCase();
      if (tvPlatformMap.has(tvKey)) {
        streamingPlatform = tvPlatformMap.get(tvKey) ?? null;
      }
    }

    // Strictly future releases relative to current timestamp (December 2026+)
    const isUpcomingStreaming =
      releaseTimestamp > now && streamingPlatform !== null;

    safeItems.push({
      id: cand.id,
      title: cand.title,
      mediaType: cand.mediaType,
      genre: cand.genre,
      languageCode: cand.languageCode,
      languageLabel: cand.languageLabel,
      releaseYear,
      releaseTimestamp,
      contentRating: advisory || 'TP',
      streamingPlatform,
      isUpcomingStreaming,
      overview,
      artworkUrl: bestArtwork,
      videoUrl: bestVideoUrl,
      videoArea,
      artToken: cand.artToken,
    });
  }

  if (safeItems.length > 0) {
    catalogCache = {
      items: safeItems,
      catalogDate: todayKey,
      fetchedAt: now,
    };
  }

  return catalogCache.items;
}

function buildLocalizedVariedBatch(
  allItems: RealTrailerItem[],
  preferredLang: string,
  excluded: Set<string>,
  limit = 30
): RealTrailerItem[] {
  // 1. Resolve unique titles giving priority to the device's language when available
  const preferredItems = allItems.filter(
    (item) => item.languageCode === preferredLang
  );
  const otherItems = allItems.filter(
    (item) => item.languageCode !== preferredLang
  );

  const chosenIds = new Set<string>();
  const chosenArtTokens = new Set<string>();
  const chosenTitles = new Set<string>();

  const registerItem = (item: RealTrailerItem) => {
    chosenIds.add(item.id);
    if (item.artToken) chosenArtTokens.add(item.artToken);
    chosenTitles.add(item.title.toLowerCase());
  };

  const resolvedPreferred: RealTrailerItem[] = [];
  for (const item of preferredItems) {
    if (
      chosenIds.has(item.id) ||
      (item.artToken && chosenArtTokens.has(item.artToken)) ||
      chosenTitles.has(item.title.toLowerCase())
    ) {
      continue;
    }
    registerItem(item);
    resolvedPreferred.push(item);
  }

  const resolvedFallback: RealTrailerItem[] = [];
  for (const item of otherItems) {
    if (
      chosenIds.has(item.id) ||
      (item.artToken && chosenArtTokens.has(item.artToken)) ||
      chosenTitles.has(item.title.toLowerCase())
    ) {
      continue;
    }
    registerItem(item);
    resolvedFallback.push(item);
  }

  // Filter out recently played titles
  const unplayedPreferred = resolvedPreferred.filter(
    (i) => !excluded.has(i.id)
  );
  const unplayedFallback = resolvedFallback.filter(
    (i) => !excluded.has(i.id)
  );

  const prefSource =
    unplayedPreferred.length >= 6 ? unplayedPreferred : resolvedPreferred;
  const fallSource =
    unplayedFallback.length >= 6 ? unplayedFallback : resolvedFallback;

  const currentYear = new Date().getUTCFullYear();
  const sortByRecencyAndSpreadGenres = (items: RealTrailerItem[]) => {
    const newest = shuffleArray(
      items.filter((i) => Number(i.releaseYear) >= currentYear - 1)
    );
    const recent = shuffleArray(
      items.filter((i) => {
        const y = Number(i.releaseYear);
        return y >= currentYear - 4 && y < currentYear - 1;
      })
    );
    const older = shuffleArray(
      items.filter((i) => Number(i.releaseYear) < currentYear - 4)
    );
    const ordered = [...newest, ...recent, ...older];

    const byGenre = new Map<string, RealTrailerItem[]>();
    for (const item of ordered) {
      const bucket = byGenre.get(item.genre) ?? [];
      bucket.push(item);
      byGenre.set(item.genre, bucket);
    }
    const buckets = shuffleArray(Array.from(byGenre.values()));
    const out: RealTrailerItem[] = [];
    while (buckets.some((b) => b.length > 0)) {
      for (const b of buckets) {
        const next = b.shift();
        if (next) out.push(next);
      }
    }
    return out;
  };

  const prefQueue = sortByRecencyAndSpreadGenres(prefSource);
  const fallQueue = sortByRecencyAndSpreadGenres(fallSource);

  // Interleave ~75% device language + ~25% fallback/other languages for variety
  const result: RealTrailerItem[] = [];
  const pattern: Array<'pref' | 'fall'> = ['pref', 'pref', 'pref', 'fall'];
  let step = 0;

  while (
    result.length < limit &&
    (prefQueue.length > 0 || fallQueue.length > 0)
  ) {
    const turn = pattern[step % pattern.length];
    step++;
    const next =
      turn === 'pref'
        ? prefQueue.shift() ?? fallQueue.shift()
        : fallQueue.shift() ?? prefQueue.shift();
    if (next) result.push(next);
  }

  return result;
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  void fetchDailyTrailersCatalog();

  app.get('/api/trailers', async (req, res) => {
    try {
      const langRaw =
        typeof req.query.lang === 'string' ? req.query.lang.trim().toLowerCase() : 'es';
      const preferredLang = langRaw.split('-')[0] || 'es';

      const excludeRaw =
        typeof req.query.exclude === 'string' ? req.query.exclude : '';
      const excluded = new Set(
        excludeRaw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      );

      const allItems = await fetchDailyTrailersCatalog();
      const batch = buildLocalizedVariedBatch(
        allItems,
        preferredLang,
        excluded,
        30
      );

      res.json({
        catalogDate: catalogCache.catalogDate,
        preferredLang,
        totalCatalog: allItems.length,
        items: batch,
      });
    } catch {
      res.json({ catalogDate: getTodayKey(), totalCatalog: 0, items: [] });
    }
  });

  const normalizeVersion = (v: string) =>
    v.trim().replace(/^v/i, '').split('-')[0];

  const compareSemver = (a: string, b: string): number => {
    const pa = normalizeVersion(a)
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
    const pb = normalizeVersion(b)
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
    const len = Math.max(pa.length, pb.length, 3);
    for (let i = 0; i < len; i++) {
      const va = pa[i] ?? 0;
      const vb = pb[i] ?? 0;
      if (va > vb) return 1;
      if (va < vb) return -1;
    }
    return 0;
  };

  app.get('/api/updates/check', async (req, res) => {
    const ownerRaw =
      typeof req.query.owner === 'string' ? req.query.owner.trim() : '';
    const repoRaw =
      typeof req.query.repo === 'string' && req.query.repo.trim()
        ? req.query.repo.trim()
        : 'VoraScreen';
    const currentVersion =
      typeof req.query.current === 'string' && req.query.current.trim()
        ? normalizeVersion(req.query.current)
        : '1.0.0';

    if (!ownerRaw) {
      res.json({
        status: 'unconfigured',
        repoFullName: `*/${repoRaw}`,
        currentVersion,
        latestVersion: null,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: null,
        downloadUrl: null,
      });
      return;
    }

    const validOwner = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/.test(
      ownerRaw
    );
    const validRepo = /^[a-zA-Z0-9._-]{1,100}$/.test(repoRaw);

    if (!validOwner || !validRepo) {
      res.json({
        status: 'not_found',
        repoFullName: `${ownerRaw}/${repoRaw}`,
        currentVersion,
        latestVersion: null,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: null,
        downloadUrl: null,
      });
      return;
    }

    const repoFullName = `${ownerRaw}/${repoRaw}`;
    const ghHeaders = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'VoraScreen-Updater/1.0',
    };

    try {
      const releaseRes = await fetch(
        `https://api.github.com/repos/${ownerRaw}/${repoRaw}/releases/latest`,
        { headers: ghHeaders }
      );

      if (releaseRes.ok) {
        const rel = (await releaseRes.json()) as {
          tag_name?: string;
          name?: string;
          body?: string;
          published_at?: string;
          html_url?: string;
          assets?: Array<{ name?: string; browser_download_url?: string }>;
        };
        const latestVersion = normalizeVersion(rel.tag_name || rel.name || '');
        const apkAsset = rel.assets?.find((a) =>
          (a.name || '').toLowerCase().endsWith('.apk')
        );
        const hasUpdate =
          Boolean(latestVersion) &&
          compareSemver(latestVersion, currentVersion) > 0;

        res.json({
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
        });
        return;
      }

      if (releaseRes.status === 404) {
        // Distinguish between repo with no releases vs repo not found
        const repoRes = await fetch(
          `https://api.github.com/repos/${ownerRaw}/${repoRaw}`,
          { headers: ghHeaders }
        );
        if (repoRes.ok) {
          res.json({
            status: 'no_releases',
            repoFullName,
            currentVersion,
            latestVersion: null,
            releaseName: null,
            releaseNotes: null,
            publishedAt: null,
            htmlUrl: `https://github.com/${repoFullName}`,
            downloadUrl: null,
          });
          return;
        }
        res.json({
          status: 'not_found',
          repoFullName,
          currentVersion,
          latestVersion: null,
          releaseName: null,
          releaseNotes: null,
          publishedAt: null,
          htmlUrl: null,
          downloadUrl: null,
        });
        return;
      }

      res.json({
        status: 'error',
        repoFullName,
        currentVersion,
        latestVersion: null,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: `https://github.com/${repoFullName}`,
        downloadUrl: null,
      });
    } catch {
      res.json({
        status: 'error',
        repoFullName,
        currentVersion,
        latestVersion: null,
        releaseName: null,
        releaseNotes: null,
        publishedAt: null,
        htmlUrl: `https://github.com/${repoFullName}`,
        downloadUrl: null,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
