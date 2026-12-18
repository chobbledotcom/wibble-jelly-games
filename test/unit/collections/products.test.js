import { describe, expect, test } from "vitest";
import { directoryData } from "#collections/directory-data.js";
import { configureProducts } from "#collections/products.js";
import { collectionApi, item, withConfiguredMock } from "#test/test-utils.js";

const { collections, filters } = withConfiguredMock(configureProducts)();
const listings = (...entries) =>
  collections.productListings(collectionApi(entries));
const { permalink } = directoryData("products").eleventyComputed;
const detail = { type: "split-image", figure_src: "game.jpg", price: "£1,200" };
const page = {
  ...item("Game", {
    order: 20,
    blocks: [{ type: "split-image", figure_src: "intro.jpg" }, detail],
  }),
  url: "/custom-link/",
};
const variant = item("Duo", { list_only_price: "£800", order: 10 });

describe("product listings", () => {
  test("orders unlinked options alongside page prices and omits hidden products", () => {
    const hidden = item("Hidden", { no_index: true, blocks: [detail] });
    expect(listings(page, hidden, variant)).toEqual([
      { name: "Duo", price: "£800" },
      {
        name: "Game",
        price: "£1,200",
        image: "game.jpg",
        link: "/custom-link/",
      },
    ]);
  });

  test("cards link only to pages and show the image from the priced block", () => {
    expect(filters.productCards(listings(page, variant)).items).toMatchObject([
      { name: "Game", image: "game.jpg", link: "/custom-link/" },
    ]);
  });

  test("list-only entries do not publish an empty page", () => {
    expect(permalink(variant.data)).toBe(false);
    expect(permalink({ page: { filePathStem: "/products/new-game" } })).toBe(
      "/new-game/",
    );
  });

  test("rejects a list-only price that would hide a detail page", () => {
    const conflict = item("Duo", { list_only_price: "£800", blocks: [detail] });
    expect(() => listings(conflict)).toThrow(/Duo: .*cannot have blocks/);
  });

  test.each([
    ["missing", []],
    ["blank", [{ ...detail, price: " " }]],
    ["ambiguous", [detail, detail]],
  ])("rejects a %s page price", (_, blocks) => {
    expect(() => listings(item("Game", { blocks }))).toThrow(
      /Game: expected one Split Image with a price/,
    );
  });
});
