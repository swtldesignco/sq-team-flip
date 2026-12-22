# sq-team-flip

Team cards that open to show a bio, built on a **native Squarespace 7.1 list section**.
Photos, names, roles and bios stay in the section editor.
Repo: <https://github.com/swtldesignco/sq-team-flip> · Version **1.0.1** · Status:
**1.0.1 not yet released (1.0.0 released Dec 12, 2026). Running on the Marginalia staging
site.**

SWTL Design.

---

# Part 1: Basic install

## Overview

- The card shows photo, name and role. The bio, and the item's button (LinkedIn or
  email) if it has one, sit on a colour fill that covers the card when it is open.
- The plus button on the photo opens the card: the fill rises from the bottom, then the
  bio fades in. The plus turns clockwise into a close mark.
- The close mark, a click outside the card, or Escape closes it: the bio fades, the fill
  drops back down and the mark turns back into a plus. Opening one card closes any other.
- Hovering anywhere on a card colours the plus in the fill colour. Hover never opens a
  card.
- Email, social and website links become icons under the role, using Squarespace's own
  social icon set (the same icons as a native Social Links block). They stay visible in
  both states (a long bio moves them down while the card is open) and follow the text's alignment. Closed, they are the
  fill colour; on hover the colours invert.
- A closed card is only as tall as its photo, name, role and icons. When it opens, it
  grows if the bio needs more room, and shrinks back on close. A long bio never gets cut
  off and never leaves a gap on the closed page.
- Fonts, sizes and colours come from Site Styles and the section's own settings.
- With reduced motion on, the fill and bio fade in. Nothing moves or turns.
- When the script is absent (for example in the editor), the list section looks and
  edits exactly as Squarespace renders it. The role and bio show together under the name.

Requires the **Core plan or higher** and Squarespace **7.1**.

## Step 1: Installation (once per team page)

1. Open the team page's **Settings → Advanced → Page Header Code Injection**.
2. Paste [`snippets/page-header-code-injection.html`](snippets/page-header-code-injection.html):

```html
<script>
  /* Global settings. Remove any line to use its default. */
  window.sqTeamFlip = {
    sections: ['SECTION-ID']
  };
</script>

<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/swtldesignco/sq-team-flip@1/sq-team-flip.min.css">

<script defer src="https://cdn.jsdelivr.net/gh/swtldesignco/sq-team-flip@1/sq-team-flip.min.js"></script>
```

3. Replace `SECTION-ID` with the list section's id (Step 2). Use the bare id only, for
   example `'6b1c0849a0f29938510b5d42'`.
4. Save. Check the **live** page with `?noredirect`. Code injection does not run in the
   editor.

`@1` follows the latest `1.x` tag. Never use `@latest`. A new `1.x` release reaches sites
on `@1` within about 12 hours (jsDelivr's cache), and a visitor's browser can keep the old
copy for up to a week.

To test a change before it is released, point both links at the exact version instead of
`@1`, for example `@be4a91c8bc946a8f2d0d5937307ce8bc8e02033b` (a commit id from the repo). That
address is new, so no cache holds an old copy. Switch back to `@1` once it is released.

If more than one page has a team section, put the same snippet in **Settings → Advanced →
Code Injection → Footer** instead and list every section id.

## Step 2: Usage (once per section)

**Add the section.** Add a **List section** and choose the **Simple list** design. Turn
on image, title and description. The button is optional.

**Fill in each person.**

| Field in the editor | Where it shows |
| --- | --- |
| Image | Front: the photo |
| Title | Front: the name |
| Description, first line | Front: the role |
| Description, after a line break | Back: the bio |
| Button (optional) | Back: under the bio |

Type the role, press **Shift + Enter** (or Enter), then type the bio.

**Add link icons.** At the end of the bio, put each link on a line of its own: type a
word (for example "Email"), select it and link it. Use `mailto:` for email. Each such link
becomes an icon:

| Link | Icon |
| --- | --- |
| `mailto:` | Squarespace email icon |
| LinkedIn, Instagram, Facebook, YouTube, Pinterest, Vimeo, Behance, Dribbble, GitHub, Spotify, SoundCloud, Medium, Tumblr, Flickr, Houzz, Yelp, Tripadvisor, Reddit, Twitch, VSCO, Snapchat | That service's Squarespace icon |
| X (Twitter), TikTok, `tel:` | A simple outline drawn by the plugin (not in Squarespace's set) |
| A site's home page, nothing after the domain (`example.com`) | Globe, drawn by the plugin to sit with Squarespace's icons |
| A page within a site (`example.com/about`) | Squarespace link icon (the chain link a native block uses for a website) |

The linked word becomes the icon's label for screen readers. A link inside a sentence
stays in the bio as a normal text link. A person with only
one line gets no plus button and does not open.

**Find the section id.** On the live page, right-click the section → Inspect. Look for
`data-section-id="..."` on the `<section>`. Copy **only the value between the quotes**
into `sections`. Do not include `section[data-section-id=...]`.

```html
<!-- Right -->
sections: ['6b1c0849a0f29938510b5d42']

<!-- Wrong -->
sections: ['section[data-section-id="6b1c0849a0f29938510b5d42"]']
```

## Customizations

Global settings, in `window.sqTeamFlip`:

| Setting | Default | Options | What it does |
| --- | --- | --- | --- |
| `sections` | `[]` | array of section ids | Which list sections get the cards. Use the bare `data-section-id` value. Nothing happens when empty. |
| `showLabel` | `'Show bio for'` | any text | Screen-reader label of the button on a closed card. The person's name is added. |
| `hideLabel` | `'Hide bio for'` | any text | Screen-reader label of the button on an open card. The person's name is added. |

There are no per-section settings. Colours, speed and button size are CSS variables
(Part 2), and can be set per section in Custom CSS.

## Per-site checklist

- [ ] List section uses the **Simple list** design.
- [ ] Every description is: role, line break, bio.
- [ ] Section id is in `sections`.
- [ ] Live page checked at desktop, tablet (768 to 1024px) and mobile (767px and under).
- [ ] Longest bio checked on mobile: the card grows, nothing is cut off.
- [ ] Fill colour and bio text colour read well together (Part 2).
- [ ] Tab reaches every plus button, Enter opens the card, Escape closes it.
- [ ] A click outside an open card closes it.
- [ ] Page still reads well in the editor (role and bio under the name).

---

# Part 2: Styling

Columns, spacing, image ratio, text alignment and fonts are set in the section editor and
Site Styles. The fill, the motion and the button are tuned with CSS variables. Paste
[`snippets/custom-css-examples.css`](snippets/custom-css-examples.css) into **Custom CSS**
as its own numbered section and keep only the lines you change.

| Variable | Default | What it does |
| --- | --- | --- |
| `--sq-tf-fill` | `hsla(var(--accent-hsl), 1)` | Colour of the fill that rises over the card. |
| `--sq-tf-fill-color` | `hsla(var(--white-hsl), 1)` | Colour of the bio text on the fill. |
| `--sq-tf-duration` | `0.6s` | Speed of the fill and of the plus turning. |
| `--sq-tf-ease` | `cubic-bezier(0.65, 0, 0.35, 1)` | Easing of the fill. The same curve as sq-cover's `smooth`. |
| `--sq-tf-bio-duration` | `0.35s` | Speed of the bio fading in. |
| `--sq-tf-padding` | `8%` | Space around the bio. |
| `--sq-tf-image-radius` | `0px` | Corner rounding of the photo. |
| `--sq-tf-image-hover-radius` | same as `--sq-tf-image-radius` | Corner rounding of the photo while the card is hovered. |
| `--sq-tf-radius` | `0px` | Corner rounding of the fill (the open card). |
| `--sq-tf-hover-radius` | same as `--sq-tf-radius` | Corner rounding of the fill while the card is hovered. |
| `--sq-tf-open-radius` | same as `--sq-tf-hover-radius` | Corner rounding of the fill while the card is open, hovered or not. |
| `--sq-tf-radius-duration` | `0.35s` | Speed of the change between the two corner values. |
| `--sq-tf-button-size` | `30px` | Size of the button's circle. |
| `--sq-tf-button-icon-size` | `14px` | Size of the plus / close mark. |
| `--sq-tf-button-icon-weight` | `2px` | Line weight of the plus / close mark. |
| `--sq-tf-button-bg` | `hsla(var(--white-hsl), 1)` | Circle fill. `transparent` for none. |
| `--sq-tf-button-border-width` | `0px` | Circle border. For example `1px`. |
| `--sq-tf-button-border-color` | `currentColor` | Border colour. `currentColor` follows the plus. |
| `--sq-tf-button-color` | `hsla(var(--black-hsl), 1)` | Plus colour at rest, and the focus ring colour. |
| `--sq-tf-button-active-color` | `var(--sq-tf-fill)` | Plus colour when the card is hovered, and close mark colour when it is open. |
| `--sq-tf-button-offset` | `10px` | Distance of the button from the photo's corner. |
| `--sq-tf-button-turn` | `135deg` | How far the plus turns to become the close mark. Use `45deg` for a shorter turn. A plus only becomes an x at 45, 135, 225 degrees and so on. |

Link icons:

| Variable | Default | What it does |
| --- | --- | --- |
| `--sq-tf-icon-size` | `20px` | Size of each icon. |
| `--sq-tf-icon-padding` | `6px` | Space around each icon, inside its hover circle. |
| `--sq-tf-icon-gap` | `4px` | Space between icons (added to the padding). |
| `--sq-tf-icon-radius` | `50%` | Shape of the hover background: `50%` circle, `4px` rounded, `0` square. |
| `--sq-tf-links-space` | `12px` | Space above the icons. |
| `--sq-tf-links-bottom` | `18px` | Space below the icons, so they never sit on the card's bottom edge. |
| `--sq-tf-icon-color` | `var(--sq-tf-fill)` | Icon colour, card closed. |
| `--sq-tf-icon-bg` | `transparent` | Background, card closed. |
| `--sq-tf-icon-hover-color` | `var(--sq-tf-fill-color)` | Icon colour on hover, card closed. |
| `--sq-tf-icon-hover-bg` | `var(--sq-tf-fill)` | Background on hover, card closed. |
| `--sq-tf-icon-open-color` | `var(--sq-tf-fill-color)` | Icon colour on the fill. |
| `--sq-tf-icon-open-bg` | `transparent` | Background on the fill. |
| `--sq-tf-icon-open-hover-color` | `var(--sq-tf-fill)` | Icon colour on hover, on the fill. |
| `--sq-tf-icon-open-hover-bg` | `var(--sq-tf-fill-color)` | Background on hover, on the fill. |
| `--sq-tf-icon-border-width` | `0px` | Border around each icon. |
| `--sq-tf-icon-border-color` | `currentColor` | Border colour. |
| `--sq-tf-icon-weight` | `1.6px` | Line weight of the few outline icons (X, TikTok, phone). |
| `--sq-tf-globe-weight` | `2px` | Line weight of the globe. |

The icons load from Squarespace's icon file
(`assets.squarespace.com/universal/svg/social-accounts.svg`), the same file a native
Social Links block uses. If it cannot load, email and web links fall back to simple
outlines.

Text (all optional):

Each text setting only takes effect when you set it. Anything you leave out keeps the
Site Styles value, including Squarespace's responsive sizing. Values set inside a media
query (for example smaller text on phones) are picked up when the screen size changes.

| Variable | Applies to | Example |
| --- | --- | --- |
| `--sq-tf-name-size` | Name: font size | `1.6rem` |
| `--sq-tf-name-weight` | Name: weight | `500` |
| `--sq-tf-name-color` | Name: colour | `~"hsla(var(--black-hsl), 1)"` |
| `--sq-tf-name-line-height` | Name: line height | `1.2` |
| `--sq-tf-name-spacing` | Name: letter spacing | `-0.01em` |
| `--sq-tf-name-transform` | Name: case | `uppercase` |
| `--sq-tf-role-size` | Role: font size | `0.85rem` |
| `--sq-tf-role-weight` | Role: weight | `400` |
| `--sq-tf-role-color` | Role: colour | `~"hsla(var(--darkAccent-hsl), 1)"` |
| `--sq-tf-role-line-height` | Role: line height | `1.4` |
| `--sq-tf-role-spacing` | Role: letter spacing | `0.08em` |
| `--sq-tf-role-transform` | Role: case | `uppercase` |
| `--sq-tf-bio-size` | Bio: font size | `0.95rem` |
| `--sq-tf-bio-weight` | Bio: weight | `400` |
| `--sq-tf-bio-color` | Bio: colour on the fill (default: `--sq-tf-fill-color`) | `~"hsla(var(--white-hsl), 1)"` |
| `--sq-tf-bio-line-height` | Bio: line height | `1.7` |
| `--sq-tf-bio-spacing` | Bio: letter spacing | `0` |
| `--sq-tf-bio-transform` | Bio: case | `none` |

Fonts (the typeface itself) stay in Site Styles.

The fill uses the site's accent colour with white text. If the accent is a light colour,
set `--sq-tf-fill-color` to the site's black, or pick another palette colour for the fill.

Values set on `.sq-tf` in Custom CSS always win over the plugin's defaults; no
`!important` is needed.

Custom CSS runs an old LESS compiler. Wrap `hsla(var(...))` and `calc(var(...))` values
in `~"..."`, as the snippet does.

---

# Part 3: For developers

## HTML breakdown

Native markup (Squarespace, unchanged in the editor):

```html
<ul class="user-items-list-item-container user-items-list-simple" data-section-id="...">
  <li class="list-item">
    <div class="list-item-media">
      <div class="list-item-media-inner">
        <img class="list-image">
      </div>
    </div>
    <div class="list-item-content">
      <div class="list-item-content__text-wrapper">
        <h2 class="list-item-content__title">Name</h2>
        <div class="list-item-content__description">
          <p>Role<br>Bio</p>
        </div>
      </div>
    </div>
  </li>
</ul>
```

After the script runs:

```html
<ul class="user-items-list-item-container user-items-list-simple sq-tf">
  <li class="list-item sq-tf-card sq-tf-card--has-bio">
    <div class="sq-tf__inner">
      <div class="sq-tf__front">
        <!-- the native media and content, moved here -->
        <!-- the description now holds only: -->
        <p class="sq-tf__role">Role</p>
        <div class="sq-tf__links">
          <a class="sq-tf__link sq-tf__link--email" href="mailto:..." aria-label="Email"><svg></svg></a>
          <!-- one per link line: --email --phone --web --linkedin --instagram ... -->
        </div>
      </div>
      <span class="sq-tf__fill" aria-hidden="true"></span>
      <button class="sq-tf__toggle" aria-expanded="false" aria-label="Show bio for Name"></button>
      <div class="sq-tf__back" inert>
        <div class="sq-tf__panel">
          <div class="sq-tf__bio list-item-content__description">
            <p>Bio</p>
          </div>
          <!-- the item's button wrapper, if it has one -->
        </div>
      </div>
    </div>
  </li>
</ul>
```

Text settings: for each text variable that is set, the script adds a class to the list,
for example `sq-tf--name-size`, and that class turns on the matching rule. The rules use
`!important` to outrank Squarespace's own list text sizes, but only when you have set a
value.

State class: `is-open` on the `li`. A closed bio is `inert`, so Tab skips it. A card with
icons also gets `sq-tf-card--has-links`. The icons sit above the fill (`z-index: 3`), and
the bio is laid out in the space above them. The bio is out of the page flow. If it is too
long for the closed card, the script sets `--sq-tf-extra` on the `li`: the height the card
grows by while open. With icons, they move down by that much; without, the room is added
under the text. `--sq-tf-bio-height` is the height of the bio area.
The script sets `--sq-tf-media-top` and `--sq-tf-media-right` on each `li`, so the button
sits on the corner of the photo. It stays there in both states: only the icon turns. It
measures `.list-item-media`, because Squarespace's site animations slide
`.list-item-media-inner` on load, and measures again when that slide ends.

## Global settings

See the Customizations tables. `window.sqTeamFlip` must be set **above** the script.

## Functions

| Call | What it does |
| --- | --- |
| `window.sqTeamFlip.init()` | Builds any listed section not built yet. Call it after adding a section to the page by script. |
| `window.sqTeamFlip.version` | `'1.0.1'` |

The component fires no events.

---

# Part 4: Support

## Troubleshooting

| Problem | Check |
| --- | --- |
| Nothing opens | You are on the live page, not the editor. The section id in `sections` matches `data-section-id`. The browser console shows a `[sq-team-flip]` warning when the id is not found. |
| Console says "is not a Simple list" | Change the section design to Simple list. Carousels and banner slideshows are skipped. |
| A card has no plus button | Its description has one line only. Add a line break and the bio. |
| Fill is the wrong colour, or the bio is hard to read | Set `--sq-tf-fill` and `--sq-tf-fill-color` in Custom CSS. Keep the `~"..."` wrapper. |
| A change does not show on the live site | jsDelivr and the browser cache `@1`. Wait up to 12 hours and hard-reload, or test with the exact version (Step 1). |

## Deployed on

| Site | Page | Version | Notes |
| --- | --- | --- | --- |
| Marginalia (staging) | `team-test` | exact commit, moving to `@1` | Test page. Social Links block on the page for comparison. |

## Open items

- **Staging only so far.** Installed on the staging `team-test` page through Page Header
  Code Injection and reviewed there (4 people, desktop, tablet, mobile). Not yet on a
  client site.
- **Icons come from Squarespace's icon file.** If Squarespace moves or renames it, the
  icons fall back to outlines. X, TikTok and the globe are not in that file, so
  they are simple outlines drawn for the plugin.
- **Icons do not show in the editor.** The script builds them, and scripts do not run in
  the editor. There the links show as normal text links in the description.
- **The name.** The card no longer flips. The repo and class names keep `sq-team-flip`
  and `sq-tf` for now.
- **`inert`.** Browsers from before 2023 ignore it. There the closed bio's links can
  still take keyboard focus while hidden.
- **Item button class names are unverified.** No item on the staging page has a button.
  The script looks for `.list-item-content__button-wrapper` and
  `.list-item-content__button-container`. Add a button to one person and check that it
  shows under the bio.
- **Site animations.** Squarespace adds a `preFade` class to list text. Moved text kept
  showing on the staging page. The slide style (`preSlide`) is handled in 1.0.1 and passes
  a simulated check on the demo page; it has not been checked on a live site.
- **Role as its own paragraph (Enter).** Passes a scripted check on the demo page. The
  staging page only has the Shift + Enter form.
- **Chrome only.** Safari, Firefox and real phones have not been checked.
- **Custom CSS snippet.** The corner settings were pasted into the staging site's Custom
  CSS and saved. The rest of the snippet follows the same `~"..."` rule but has not been
  pasted into a site.
- **Filter chips** (by team or office) are not built. Phase 2, only if asked.
