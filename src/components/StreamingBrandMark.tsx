import {
  siAppletv,
  siCrunchyroll,
  siHbo,
  siNetflix,
  siParamountplus,
} from 'simple-icons';
import { StreamingPlatform } from '../types/media';

interface StreamingBrandMarkProps {
  platform: StreamingPlatform;
}

export function StreamingBrandMark({ platform }: StreamingBrandMarkProps) {
  switch (platform) {
    case 'Netflix':
      return (
        <div
          className="inline-flex items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Netflix"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill={`#${siNetflix.hex}`}
            role="img"
            aria-label="Netflix"
          >
            <path d={siNetflix.path} />
          </svg>
        </div>
      );

    case 'HBO':
      return (
        <div
          className="inline-flex items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="HBO"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-8 w-8 text-white"
            fill="currentColor"
            role="img"
            aria-label="HBO"
          >
            <path d={siHbo.path} />
          </svg>
        </div>
      );

    case 'Apple TV+':
      return (
        <div
          className="inline-flex items-center gap-0.5 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Apple TV+"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-8 w-8"
            fill="currentColor"
            role="img"
            aria-label="Apple TV+"
          >
            <path d={siAppletv.path} />
          </svg>
          <svg
            viewBox="0 0 14 14"
            className="h-3.5 w-3.5 -ml-0.5"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M6.1 1.5h1.8v4.6h4.6v1.8H7.9v4.6H6.1V7.9H1.5V6.1h4.6V1.5z" />
          </svg>
        </div>
      );

    case 'Paramount+':
      return (
        <div
          className="inline-flex items-center gap-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Paramount+"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill={`#${siParamountplus.hex}`}
            role="img"
            aria-label="Paramount+"
          >
            <path d={siParamountplus.path} />
          </svg>
        </div>
      );

    case 'Crunchyroll':
      return (
        <div
          className="inline-flex items-center gap-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Crunchyroll"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill={`#${siCrunchyroll.hex}`}
            role="img"
            aria-label="Crunchyroll"
          >
            <path d={siCrunchyroll.path} />
          </svg>
        </div>
      );

    case 'Prime Video':
      return (
        <div
          className="inline-flex items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Prime Video"
        >
          {/* Authentic Prime Video vector wordmark + curved Amazon smile */}
          <svg
            viewBox="0 0 116 40"
            className="h-8 w-auto"
            fill="none"
            role="img"
            aria-label="Prime Video"
          >
            {/* p */}
            <path
              fill="#FFFFFF"
              d="M6.2 25.4V8.5h3.5v1.6c1-1.2 2.4-1.9 4.1-1.9 3.2 0 5.4 2.5 5.4 6.2 0 3.7-2.2 6.2-5.4 6.2-1.7 0-3-.7-4-1.8v6.6H6.2zm6.6-7.7c1.9 0 3.1-1.4 3.1-3.3s-1.2-3.3-3.1-3.3-3.1 1.4-3.1 3.3 1.2 3.3 3.1 3.3z"
            />
            {/* r */}
            <path
              fill="#FFFFFF"
              d="M21.4 20.3V8.5h3.5v1.9c.7-1.4 2-2.2 3.7-2.2.4 0 .8 0 1.1.1v3.3c-.4-.1-.8-.1-1.2-.1-2 0-3.5 1.2-3.5 3.6v5.2h-3.6z"
            />
            {/* i */}
            <path
              fill="#FFFFFF"
              d="M31.4 6.7c-1.2 0-2-.8-2-1.9 0-1.1.8-1.9 2-1.9s2 .8 2 1.9c0 1.1-.8 1.9-2 1.9zm-1.8 13.6V8.5h3.6v11.8h-3.6z"
            />
            {/* m */}
            <path
              fill="#FFFFFF"
              d="M35.8 20.3V8.5h3.5v1.5c.8-1.1 2.1-1.8 3.6-1.8 1.7 0 3 .7 3.7 2 .9-1.3 2.3-2 3.9-2 2.7 0 4.4 1.8 4.4 4.7v7.4h-3.6v-6.7c0-1.5-.8-2.4-2.1-2.4-1.3 0-2.2 1-2.2 2.6v6.5h-3.5v-6.7c0-1.5-.8-2.4-2.1-2.4-1.3 0-2.2 1-2.2 2.6v6.5h-3.4z"
            />
            {/* e */}
            <path
              fill="#FFFFFF"
              d="M63.1 20.6c-3.7 0-6.1-2.5-6.1-6.2 0-3.7 2.4-6.2 5.9-6.2 3.6 0 5.6 2.5 5.6 6.1v.9h-8c.2 1.7 1.3 2.6 3 2.6 1.2 0 2.1-.4 2.9-1.2l1.8 2c-1.3 1.3-3 2-5.1 2zm2-7.5c-.2-1.5-1.1-2.3-2.3-2.3-1.3 0-2.2.9-2.4 2.3h4.7z"
            />
            {/* Authentic tapered Prime cyan smile arrow */}
            <path
              fill="#00A8E1"
              d="M12.5 26.8c14.8 9.2 35.8 9.6 52.8 1.8 1.2-.5 2.1.7 1 1.6-15.6 9.8-38.4 9.7-54.8-1.7-1.1-.8-.1-2.3 1-1.7z"
            />
            <path
              fill="#00A8E1"
              d="M63.2 26.5c2.2-.3 5.2-.4 5.9.5.7.9-.4 3.8-1.6 5.5-.6.8-1.6.4-1.2-.6.6-1.5 1-2.8.6-3.3-.4-.5-2.1-.4-3.5-.3-1.1.1-1.3-1.6-.2-1.8z"
            />
            {/* video */}
            <path
              fill="#00A8E1"
              d="M74.4 20.3L70 8.5h3l2.9 8.4L78.8 8.5h2.9l-4.4 11.8h-2.9zm9.5-13.6c-1 0-1.8-.7-1.8-1.7s.8-1.7 1.8-1.7 1.8.7 1.8 1.7-.8 1.7-1.8 1.7zm-1.4 13.6V8.5h2.7v11.8h-2.7zm10.6.3c-3.1 0-5.2-2.4-5.2-6.2s2.1-6.2 5.2-6.2c1.6 0 2.9.6 3.7 1.7V3.2h2.7v17.1h-2.7v-1.5c-.8 1.1-2.1 1.8-3.7 1.8zm.6-2.4c1.9 0 3.1-1.5 3.1-3.8s-1.2-3.8-3.1-3.8-3.1 1.5-3.1 3.8 1.2 3.8 3.1 3.8zm13.4 2.4c-3.5 0-5.7-2.4-5.7-6.2s2.2-6.2 5.5-6.2c3.4 0 5.3 2.4 5.3 5.9v1h-8c.2 1.9 1.4 3.2 3.2 3.2 1.3 0 2.3-.5 3.1-1.3l1.5 1.7c-1.2 1.2-2.8 1.9-4.9 1.9zm2.5-7.4c-.1-1.7-1.1-2.8-2.6-2.8-1.5 0-2.5 1.1-2.7 2.8h5.3z"
            />
          </svg>
        </div>
      );

    case 'Disney+':
      return (
        <div
          className="inline-flex items-center drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
          aria-label="Disney+"
        >
          {/* Pure-SVG Disney+ curved orbital emblem + official D+ mark */}
          <svg
            viewBox="0 0 88 44"
            className="h-9 w-auto"
            fill="none"
            role="img"
            aria-label="Disney+"
          >
            <defs>
              <linearGradient
                id="disneyPlusArc"
                x1="4"
                y1="20"
                x2="74"
                y2="18"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#113CCF" stopOpacity="0.1" />
                <stop offset="45%" stopColor="#00D4FF" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
              </linearGradient>
            </defs>
            {/* Signature sweeping Disney+ arc */}
            <path
              d="M5 20C21 2 55 2 74 20"
              stroke="url(#disneyPlusArc)"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Stylized Disney 'D' */}
            <path
              fill="#FFFFFF"
              d="M17.5 16.5c6.5 0 11.4 3.4 11.4 9.5 0 6.3-5.3 10.5-12.7 10.5-3.4 0-6-.8-7.4-2-.5-.4-.4-1.2.2-1.4 1.1-.3 2.5-.4 3.9-.4v-12c-1.7.1-3.3.5-4.3 1-.7.3-1.4-.3-1.1-1 .8-2.1 4.8-4.2 10-4.2zm-1.6 3.5v12.8c4.6-.1 8.8-2.5 8.8-6.8 0-4.1-3.5-6.1-8.8-6z"
            />
            {/* i */}
            <path
              fill="#FFFFFF"
              d="M32.4 20.6c-.9 0-1.6-.7-1.6-1.6s.7-1.6 1.6-1.6 1.6.7 1.6 1.6-.7 1.6-1.6 1.6zm-1.4 13.7V23.4h2.8v10.9H31z"
            />
            {/* s */}
            <path
              fill="#FFFFFF"
              d="M40.2 34.5c-2.2 0-3.9-.7-4.8-1.6l1.3-2c.9.8 2 1.3 3.4 1.3 1.4 0 2.1-.5 2.1-1.3 0-.8-.7-1.2-2.3-1.6-2.5-.6-3.9-1.5-3.9-3.4 0-2 1.7-3.4 4.3-3.4 1.8 0 3.3.6 4.3 1.4l-1.2 2c-.8-.6-1.8-1.1-3-1.1-1.2 0-1.8.5-1.8 1.1 0 .8.6 1.1 2.4 1.6 2.5.6 3.9 1.6 3.9 3.5 0 2.2-1.8 3.5-4.7 3.5z"
            />
            {/* n */}
            <path
              fill="#FFFFFF"
              d="M46.6 34.3V23.4h2.7v1.4c.7-1 1.9-1.7 3.4-1.7 2.4 0 4 1.6 4 4.3v6.9h-2.8v-6.2c0-1.5-.8-2.4-2.1-2.4s-2.4.9-2.4 2.6v6h-2.8z"
            />
            {/* + mark */}
            <path
              d="M74 17v15M66.5 24.5h15"
              stroke="#00D4FF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );
  }
}
