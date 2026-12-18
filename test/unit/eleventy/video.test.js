import { describe, expect, test } from "vitest";
import { configureVideo } from "#eleventy/video.js";
import { createMockEleventyConfig } from "#test/test-utils.js";

describe("configureVideo", () => {
  test("registers the video_embed_url filter with background and autoplay flags", () => {
    const mockConfig = createMockEleventyConfig();
    configureVideo(mockConfig);
    const { video_embed_url } = mockConfig.filters;

    expect(video_embed_url("lnbYtU7vJVo")).toBe(
      "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1",
    );
    expect(video_embed_url("lnbYtU7vJVo", true, false)).toBe(
      "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1&mute=1&loop=1&controls=0&playsinline=1&enablejsapi=1&playlist=lnbYtU7vJVo",
    );
    expect(video_embed_url("lnbYtU7vJVo", false, true)).toBe(
      "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1&mute=1&playsinline=1",
    );
  });
});
