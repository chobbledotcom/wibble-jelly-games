/**
 * Video URL utilities for handling YouTube IDs, Vimeo URLs, and custom video URLs.
 *
 * Supports YouTube video IDs, Vimeo embed URLs, and other custom embed URLs.
 * YouTube IDs are converted to privacy-respecting youtube-nocookie.com embed URLs.
 * Vimeo URLs are passed through directly and get thumbnails via the oEmbed API.
 * Other custom URLs (starting with "http") are used directly as iframe src.
 */

import { memoize } from "#utils/fp/memoize.js";

/**
 * Pattern matching Vimeo player and regular URLs, capturing the numeric video ID.
 * Matches:
 *   https://player.vimeo.com/video/123456
 *   https://vimeo.com/123456
 *   https://vimeo.com/123456?h=abc123
 */
const VIMEO_URL_PATTERN =
  /^https?:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)/;

/**
 * Check if a video identifier is a custom URL (starts with "http").
 * @param {string} videoId - YouTube video ID or custom URL
 * @returns {boolean}
 */
const isCustomVideoUrl = (videoId) =>
  typeof videoId === "string" && videoId.startsWith("http");

/**
 * Fetch a Vimeo video thumbnail URL via the oEmbed API.
 * Memoized so each video ID is fetched at most once per build.
 * @type {(vimeoId: string) => Promise<string>}
 */
const fetchVimeoThumbnail =
  /** @type {(vimeoId: string) => Promise<string>} */ (
    memoize(
      /** @param {string} vimeoId */
      async (vimeoId) => {
        const response = await fetch(
          `https://vimeo.com/api/oembed.json?url=https://vimeo.com/${vimeoId}&width=480`,
        );
        if (!response.ok) {
          throw new Error(
            `Vimeo oEmbed API returned ${response.status} for video ${vimeoId}`,
          );
        }
        const data = /** @type {{ thumbnail_url: string }} */ (
          await response.json()
        );
        return data.thumbnail_url;
      },
    )
  );

/**
 * Get the embed URL for a video.
 *
 * For Vimeo URLs, ensures autoplay=1 and loop=1 params are present; when
 * `autoplay` or `background` is requested a `muted=1` param is also added.
 * For other custom URLs (starting with "http"), returns the URL as-is.
 * For YouTube IDs, constructs a privacy-respecting youtube-nocookie.com URL.
 *
 * @param {string} videoId - YouTube video ID or custom URL
 * @param {{ background?: boolean, autoplay?: boolean }} [options]
 * @returns {string}
 */
const getVideoEmbedUrl = (videoId, options = {}) => {
  const autoplay = options.autoplay === true;
  const background = options.background === true;
  /** @param {string} vimeoUrl @param {boolean} muted */
  const buildVimeo = (vimeoUrl, muted) => {
    const parsed = new URL(vimeoUrl);
    if (!parsed.searchParams.has("autoplay")) {
      parsed.searchParams.set("autoplay", "1");
    }
    if (!parsed.searchParams.has("loop")) parsed.searchParams.set("loop", "1");
    if (muted && !parsed.searchParams.has("muted")) {
      parsed.searchParams.set("muted", "1");
    }
    return parsed.toString();
  };
  /** @param {string} id */
  const youtubeParams = (id) => {
    if (background) {
      return `autoplay=1&mute=1&loop=1&controls=0&playsinline=1&enablejsapi=1&playlist=${id}`;
    }
    if (autoplay) return "autoplay=1&mute=1&playsinline=1";
    return "autoplay=1";
  };
  if (typeof videoId === "string" && VIMEO_URL_PATTERN.test(videoId)) {
    return buildVimeo(videoId, autoplay || background);
  }
  if (isCustomVideoUrl(videoId)) return videoId;
  return `https://www.youtube-nocookie.com/embed/${videoId}?${youtubeParams(videoId)}`;
};

/**
 * Get the thumbnail URL for a video.
 *
 * For YouTube videos, returns the high-quality default thumbnail URL.
 * For Vimeo URLs, fetches the thumbnail URL via the oEmbed API.
 * For other custom URLs, returns null (no thumbnail available).
 *
 * @param {string} videoId - YouTube video ID or custom URL
 * @returns {Promise<string | null>}
 */
const getVideoThumbnailUrl = async (videoId) => {
  const vimeoMatch =
    typeof videoId === "string" ? videoId.match(VIMEO_URL_PATTERN) : null;
  if (vimeoMatch) {
    return fetchVimeoThumbnail(vimeoMatch[1]);
  }
  if (isCustomVideoUrl(videoId)) {
    return null;
  }
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
};

export { getVideoEmbedUrl, getVideoThumbnailUrl };
