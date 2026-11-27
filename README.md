# WibbleJelly Games

Static site for **WibbleJelly Games** — <https://wibblejellygames.com> — a
manufacturer of hands-on games and activities for the activities hire
industry. Built on [Eleventy](https://www.11ty.dev/) as a fork of
[CfA Static](https://github.com/codeforamerica/cfa-static), rebuilt
page-for-page from a capture of the previous WordPress site.

The WordPress capture lives in `capture/`. Use it for provenance, not as the
current policy: the owner has since supplied updated sale terms and site copy.

## Provenance

Forked from CfA Static. Template updates arrive only through a reviewed
`upstream` merge — do not expect or pull automatic updates.

## What this fork changes from the template

- **Collections/CMS**: `pages`, `snippets`, `news` only; the guide collections
  and their demo content, listing page, and nav entries are deleted. CMS
  features: `permalinks`, `redirects`, and `no_index` enabled; `faqs`,
  `galleries`, and `external_navigation_urls` disabled. Set these via
  `npm run customise-cms`. Pages CMS preserves fields it does not expose,
  such as the contact page’s structured-data override.
- **Identity**: `src/_data/site.json` controls the site name, canonical URL and
  masthead image. The logo is Nick’s original Bauhaus wordmark artwork with
  the white backing removed. It renders without needing the Bauhaus 93 font
  installed or hosted.
- **Theme**: `src/css/theme.scss` uses warm paper surfaces with the site’s
  magenta and navy. Headings and body text use self-hosted Karla; labels use
  IBM Plex Mono. Game photos precede the description on narrow screens, while
  desktop keeps the description on the left.
- **Banner artwork**: `src/images/header-*.jpg` are edited close-ups based on
  the original WibbleJelly photos. `header-games-range.jpg` combines three
  games for the sales banner and homepage card. Keep the unedited product
  photos in the catalogue and product descriptions; use those photos and the
  specifications, not the banners, to show exactly what comes with a game.
- **Search**: client-side search over `pages` and `news`
  (`config.search_collections`); the search page is kept at `/search/` and
  adds the search field to the menu. The source's search was server-side
  WordPress search; index coverage (pages + news) matches its scope.
- **Breadcrumbs off** (`show_breadcrumbs: false`) — the source shows no
  breadcrumb trail.
- **Legacy links**: `/wordpress/` redirects home. Before moving the custom
  domain, use the [WordPress URL inventory](capture/README.md) to set up
  redirects for `/wordpress/index.php` and old `?page_id=N` / `?p=N` links.
  GitHub Pages alone cannot redirect by query parameter.

## Editing in Pages CMS

Install [Pages CMS](https://pagescms.org/) on the GitHub repository and invite
the site owner to edit it. Changes saved to the publishing branch trigger the
existing GitHub Pages workflow.

- **Add a page or news post:** start with an **Image Background** block and
  use a relevant photo with alt text. Set **CSS Class** to `compact-banner`
  when the content below should come into view sooner.
- **Add a game:** in **Pages**, create a page with a unique permalink. Use an
  existing game as a starting point. Keep the `game-banner` CSS Class on its
  image banner and turn on **Show image first on mobile** in its split-image
  block. Enter the sale price with currency and any VAT wording in the
  optional **Price** field once confirmed. Leave it blank if not confirmed.
  In existing specifications with a definition list, use the Markdown field's
  **Source** view to edit the value without replacing the label and value markup.
- **Manage the catalogue:** open **Snippets → Games catalogue → Image Cards**.
  Drag cards into order, or add one with a photo, title and link to the new
  game page. This updates both the homepage and Games Sales. To list a game
  in the Games Sales menu too, set **Parent menu key** to `Games Sales`.
- **Keep sale and hire listings separate:** `/past-games/` holds archived
  models and downloads; `/games-hire/` shows examples of past packages, not
  stock or availability. The dedicated hire form uses the same Formspark
  inbox as the sales form and labels the notification as a hire enquiry.
- **Promote a game:** open **Pages → Home → Image Cards**. Keep the first card
  linked to `/games-sales/`; change the photo, name, description and link on
  either of the other two cards.
- **Add videos and PDFs:** in a game page, use a Markdown block for links
  labelled for gameplay or setup. Use a **Downloads** block to select or
  upload the product information, manual and risk assessment PDFs. Only add
  links and files that are ready to publish.
- **Add future content:** publish real stories and case studies in **News**.
  The `*.md.example` files in `src/news/` are unpublished authoring examples.
  Add testimonials with permission and a hirers index once the hirer details
  are cleared. Use a new page for buying guidance, and build out the event
  planning material from `/fete-fun/`. That page includes the existing
  archive, fete guide and queue-planning article. Keep links out of the
  navigation until the destinations have useful, approved content.

## Working on it

- Engineering policy and workflow: `CLAUDE.md`.
- Site Builder Reference (generated): `docs/developer-reference.md`.
- Content model (generated from the block schemas — the authority on block
  fields): `skills/cfa-static-site-builder/references/blocks.md`; schema
  modules live in `src/_lib/utils/block-schema/`.
- Site data: `src/_data/` (`site.json`, `config.json`, `meta.json`,
  `strings.json`). Pages and news use blocks in frontmatter; shared footer
  content lives in `src/snippets/footer-content.md`.
- Downloadable files (product PDFs) live in `src/files/` (passthrough) and
  are referenced by `downloads` blocks as `/files/<name>`; images live in
  `src/images/`.
- The CfA Static site-builder skill (`skills/cfa-static-site-builder/`)
  documents the general workflow, including site mirroring.

## Checks

- `npm run build` — Eleventy build plus the internal-link check; fails on
  unknown block types/keys, schema violations, missing snippets, and
  missing `downloads` files.
- `npm run check:a11y`
- `npm run lint:scss`
- `npm run test`

The tests use fixtures. `npm run build` validates this site’s own content.

## Deployment

The site publishes to GitHub Pages on every push to `main` via
`.github/workflows/pages.yml`; Pages must be enabled with Source: GitHub
Actions under Settings → Pages (a one-time repository setting). The build
produces a static `_site/` directory — there is no application server.
`SITE_URL` is provided by `site.json` (`https://wibblejellygames.com`) and can
be overridden per environment; a Pages project subpath would additionally need
`PATH_PREFIX`.

- The custom domain still serves WordPress. At cutover, change only the web
  records for `wibblejellygames.com` and `www`. Keep the existing MX and the
  separate A record for `mail.wibblejellygames.com`, and leave nameservers
  unchanged. Enable HTTPS for the new site and configure `fetefun.co.uk` as
  a separate redirect to `https://wibblejellygames.com/fete-fun/`.
- The Pages build reads the `FORMSPARK_FORM_ID` GitHub Actions repository
  **secret** and stops if it is missing. Use the form ID, not an API key or
  the whole URL: the form ID is visible in the published submit URL. Local
  previews without the ID show the email and phone instead.
- In Formspark, select **Spam protection → Challenge → Botpoison** and enter
  the matching Botpoison secret key there, never in this repository. The
  public key is in `src/_includes/contact-enquiry.html`. If allowed domains
  are restricted, include both the preview and production hosts.
- After deployment, submit an agreed test enquiry and confirm it arrives in
  the existing inbox. Neither service requires any changes to mail DNS.
- The site does not set first-party cookies or run analytics. Game videos
  are external links. Review the privacy notice against the actual host,
  inbox and Formspark retention practices before launch.

## License

[MIT](LICENSE).
