import { afterEach, describe, expect, test, vi } from "vitest";
import { getVideoEmbedUrl, getVideoThumbnailUrl } from "#utils/video.js";

describe("getVideoEmbedUrl", () => {
  describe("with YouTube video ID", () => {
    test("returns youtube-nocookie embed URL with autoplay", () => {
      expect(getVideoEmbedUrl("lnbYtU7vJVo")).toBe(
        "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1",
      );
    });

    test("adds background params when background option is true", () => {
      expect(getVideoEmbedUrl("lnbYtU7vJVo", { background: true })).toBe(
        "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1&mute=1&loop=1&controls=0&playsinline=1&enablejsapi=1&playlist=lnbYtU7vJVo",
      );
    });

    test("does not add background params when background is false", () => {
      expect(getVideoEmbedUrl("lnbYtU7vJVo", { background: false })).toBe(
        "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1",
      );
    });

    test("adds mute and playsinline when autoplay is true", () => {
      expect(getVideoEmbedUrl("lnbYtU7vJVo", { autoplay: true })).toBe(
        "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1&mute=1&playsinline=1",
      );
    });

    test("background option wins over autoplay when both are true", () => {
      expect(
        getVideoEmbedUrl("lnbYtU7vJVo", { background: true, autoplay: true }),
      ).toBe(
        "https://www.youtube-nocookie.com/embed/lnbYtU7vJVo?autoplay=1&mute=1&loop=1&controls=0&playsinline=1&enablejsapi=1&playlist=lnbYtU7vJVo",
      );
    });
  });

  describe("with Vimeo URL", () => {
    test("adds autoplay and loop params to Vimeo player URL", () => {
      expect(getVideoEmbedUrl("https://player.vimeo.com/video/123456")).toBe(
        "https://player.vimeo.com/video/123456?autoplay=1&loop=1",
      );
    });

    test("adds autoplay and loop params to vimeo.com URL", () => {
      expect(getVideoEmbedUrl("https://vimeo.com/123456")).toBe(
        "https://vimeo.com/123456?autoplay=1&loop=1",
      );
    });

    test("preserves existing autoplay and loop params on Vimeo URL", () => {
      expect(
        getVideoEmbedUrl("https://player.vimeo.com/video/123456?autoplay=0"),
      ).toBe("https://player.vimeo.com/video/123456?autoplay=0&loop=1");
      expect(
        getVideoEmbedUrl("https://player.vimeo.com/video/123456?loop=0"),
      ).toBe("https://player.vimeo.com/video/123456?loop=0&autoplay=1");
    });

    test("preserves existing query params and adds muted when autoplay is true", () => {
      expect(
        getVideoEmbedUrl("https://player.vimeo.com/video/123456?h=abc123", {
          autoplay: true,
        }),
      ).toBe(
        "https://player.vimeo.com/video/123456?h=abc123&autoplay=1&loop=1&muted=1",
      );
    });
  });

  describe("with custom URL", () => {
    test("returns non-Vimeo http and https URLs unchanged", () => {
      expect(getVideoEmbedUrl("https://example.com/embed/video")).toBe(
        "https://example.com/embed/video",
      );
      expect(getVideoEmbedUrl("http://example.com/embed/video")).toBe(
        "http://example.com/embed/video",
      );
    });
  });
});

describe("getVideoThumbnailUrl", () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  test("returns YouTube hqdefault thumbnail URL for a video ID", async () => {
    expect(await getVideoThumbnailUrl("lnbYtU7vJVo")).toBe(
      "https://img.youtube.com/vi/lnbYtU7vJVo/hqdefault.jpg",
    );
  });

  test("returns null for non-Vimeo custom URLs", async () => {
    expect(await getVideoThumbnailUrl("https://example.com/embed/video")).toBe(
      null,
    );
    expect(await getVideoThumbnailUrl("http://example.com/embed/video")).toBe(
      null,
    );
  });

  test("fetches thumbnail for Vimeo URLs via oEmbed", async () => {
    const thumbnailUrl = "https://i.vimeocdn.com/video/test1_480.jpg";
    globalThis.fetch = vi.fn(() =>
      Promise.resolve(
        new Response(JSON.stringify({ thumbnail_url: thumbnailUrl }), {
          status: 200,
        }),
      ),
    );

    expect(
      await getVideoThumbnailUrl("https://player.vimeo.com/video/900001"),
    ).toBe(thumbnailUrl);
    expect(globalThis.fetch).toHaveBeenCalledWith(
      "https://vimeo.com/api/oembed.json?url=https://vimeo.com/900001&width=480",
    );
  });

  test("throws when Vimeo oEmbed returns a non-OK response", async () => {
    globalThis.fetch = vi.fn(() =>
      Promise.resolve(new Response(null, { status: 404 })),
    );

    await expect(
      getVideoThumbnailUrl("https://player.vimeo.com/video/900003"),
    ).rejects.toThrow("Vimeo oEmbed API returned 404 for video 900003");
  });
});
