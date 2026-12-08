export type ScreensaverMode = 'TRAILERS' | 'LOCAL_IMAGES';

export type StreamingPlatform =
  | 'HBO'
  | 'Disney+'
  | 'Netflix'
  | 'Prime Video'
  | 'Paramount+'
  | 'Apple TV+'
  | 'Crunchyroll';

export interface GitHubUpdateResult {
  status:
    | 'unconfigured'
    | 'up_to_date'
    | 'update_available'
    | 'no_releases'
    | 'not_found'
    | 'error';
  repoFullName: string;
  currentVersion: string;
  latestVersion: string | null;
  releaseName: string | null;
  releaseNotes: string | null;
  publishedAt: string | null;
  htmlUrl: string | null;
  downloadUrl: string | null;
}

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
}

export interface LocalPhotoItem {
  id: string;
  name: string;
  sourceLabel: string;
  imageUrl: string;
}

export const DEFAULT_USB_PHOTOS: LocalPhotoItem[] = [
  {
    id: 'usb-1',
    name: 'Fiordo al Alba',
    sourceLabel: 'USB_MEDIA / Naturaleza',
    imageUrl: '/src/assets/images/usb_photo_nordic_fjord_1796683861251.jpg',
  },
  {
    id: 'usb-2',
    name: 'Pabellón de Hormigón',
    sourceLabel: 'USB_MEDIA / Arquitectura',
    imageUrl: '/src/assets/images/usb_photo_minimal_architecture_1796683862424.jpg',
  },
  {
    id: 'usb-3',
    name: 'Acantilados del Norte',
    sourceLabel: 'USB_MEDIA / Costa',
    imageUrl: '/src/assets/images/usb_photo_coastal_twilight_1796683862665.jpg',
  },
];
