import { registerFilters } from "#eleventy/register.js";
import { applyBlockDefaults } from "#utils/block-schema.js";
import { createTagCollection } from "#utils/collection-utils.js";
import { sortItems } from "#utils/sorting.js";

const products = createTagCollection("products", "no_index", sortItems);

/**
 * A product either has one priced Split Image on its page or is sold
 * without a detail page. Never silently drop a page from the catalogue.
 * @param {{ url: string, data: { name: string, list_only_price?: string, blocks?: { type: string, price?: string, figure_src?: string }[] } }} product
 */
const productListing = ({ url, data: { name, list_only_price, blocks } }) => {
  if (list_only_price) {
    if (blocks?.length) {
      throw new Error(`${name}: a price-list-only product cannot have blocks`);
    }
    return { name, price: list_only_price };
  }

  const priced = blocks?.filter(
    (block) => block.type === "split-image" && block.price?.trim(),
  );
  if (priced?.length !== 1) {
    throw new Error(`${name}: expected one Split Image with a price`);
  }
  const [detail] = priced;
  return { name, link: url, image: detail.figure_src, price: detail.price };
};

/** @param {ReturnType<typeof productListing>[]} listings */
const productCards = (listings) =>
  applyBlockDefaults({
    type: "image-cards",
    intro_content: "## Browse all games",
    items: listings.filter((item) => item.link),
  });

/** @param {*} eleventyConfig */
export const configureProducts = (eleventyConfig) => {
  eleventyConfig.addCollection(
    "productListings",
    /** @param {import("#lib/types").EleventyCollectionApi} api */
    (api) => products(api).map(productListing),
  );
  registerFilters(eleventyConfig)({ productCards });
};
