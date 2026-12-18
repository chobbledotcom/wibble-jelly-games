/**
 * Eleventy configuration for video embed filters.
 *
 * Exposes video URL utilities as Liquid filters for use in templates.
 */
import { registerFilters } from "#eleventy/register.js";
import { getVideoEmbedUrl } from "#utils/video.js";

/** @param {{ addFilter: Function }} eleventyConfig */
const configureVideo = (eleventyConfig) =>
  registerFilters(eleventyConfig)({
    /**
     * @param {string} videoId
     * @param {boolean} [background=false]
     * @param {boolean} [autoplay=false]
     */
    video_embed_url: (videoId, background = false, autoplay = false) =>
      getVideoEmbedUrl(videoId, { background, autoplay }),
  });

export { configureVideo };
