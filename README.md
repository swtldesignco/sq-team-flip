# sq-team-flip

Team cards that open to show a bio, built on a **native Squarespace 7.1 list section**.
Photos, names, roles and bios stay in the section editor.
Repo: <https://github.com/swtldesignco/sq-team-flip> · Version **1.0.0** · Status:
**awaiting demo approval. On the staging site only, loaded from `@main`.**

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
- Email, social and website links become icons under the role. They stay visible in both
  states, in the same place, and follow the text's alignment. Their colours come from the
  site's Social Links colours in Site Styles.
- The card is as tall as the longer of its two states, so a long bio never gets cut off.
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

`@1` follows the latest `1.x` tag. Never use `@latest`. Until `1.0.0` is tagged, `@1`
does not resolve.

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
| `mailto:` | Envelope |
| `tel:` | Phone |
| LinkedIn, Instagram, Facebook, X (Twitter), YouTube, TikTok, Pinterest, Vimeo | That service's mark |
| Any other web address | Globe |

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
| `--sq-tf-radius` | `0px` | Corner rounding of the fill. |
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
| `--sq-tf-icon-weight` | `1.6px` | Line weight of the icons. |
| `--sq-tf-icon-gap` | `14px` | Space between icons. |
| `--sq-tf-links-space` | `14px` | Space above the icons. |
| `--sq-tf-icon-color` | Site Styles Social Links icon colour | Icon colour, card closed. |
| `--sq-tf-icon-hover-color` | `var(--sq-tf-fill)` | Icon colour on hover, card closed. |
| `--sq-tf-icon-open-color` | `var(--sq-tf-fill-color)` | Icon colour on the fill. |
| `--sq-tf-icon-open-hover-color` | `var(--sq-tf-fill-color)` | Icon colour on hover, on the fill. |
| `--sq-tf-icon-padding` | `0px` | Space inside a circle behind each icon. Set above 0 to show the circle. |
| `--sq-tf-icon-bg` | `transparent` | Circle fill. |
| `--sq-tf-icon-border-width` | `0px` | Circle border. |
| `--sq-tf-icon-border-color` | `currentColor` | Circle border colour. |
| `--sq-tf-icon-radius` | `50%` | `50%` circle, `4px` rounded, `0` square. |

The icon colour reads `--social-links-block-main-icon-color`, the variable Squarespace
sets from **Site Styles → Colors** for Social Links blocks in each section theme. A native
Social Links block's style, size and shape are set per block, not site-wide, so the
circle and size variables above stand in for them. The snippet has examples that use
Squarespace's own Social Links background and border colours.

The fill uses the site's accent colour with white text. If the accent is a light colour,
set `--sq-tf-fill-color` to the site's black, or pick another palette colour for the fill.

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

State class: `is-open` on the `li`. A closed bio is `inert`, so Tab skips it. A card with
icons also gets `sq-tf-card--has-links`. The icons sit above the fill (`z-index: 3`), and
the bio is laid out in the space above them (`--sq-tf-links-top`). If a bio is too long
for that space, the icons move down by `--sq-tf-links-extra` in both states, so they
never jump when the card opens.
The script sets `--sq-tf-media-top` and `--sq-tf-media-right` on each `li`, so the button
sits on the corner of the photo. It stays there in both states: only the icon turns.

## Global settings

See the Customizations tables. `window.sqTeamFlip` must be set **above** the script.

## Functions

| Call | What it does |
| --- | --- |
| `window.sqTeamFlip.init()` | Builds any listed section not built yet. Call it after adding a section to the page by script. |
| `window.sqTeamFlip.version` | `'1.0.0'` |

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
| `@1` link returns 404 | `1.0.0` is not tagged yet. |

## Deployed on

No sites yet.

## Open items

- **Staging only.** The first (flip) version was installed on the staging `team-test`
  page through Page Header Code Injection and worked. The current fill version was
  checked against the same page (4 people, desktop, tablet, mobile) by loading the files
  into the live page from a test browser.
- **Brand icons are simple outlines drawn for this plugin**, not the official marks or
  Squarespace's own icon set. Swap them in `ICONS` in the script if a client needs the
  official ones.
- **The name.** The card no longer flips. The repo and class names keep `sq-team-flip`
  and `sq-tf` for now.
- **`inert`.** Browsers from before 2023 ignore it. There the closed bio's links can
  still take keyboard focus while hidden.
- **Item button class names are unverified.** No item on the staging page has a button.
  The script looks for `.list-item-content__button-wrapper` and
  `.list-item-content__button-container`. Add a button to one person and check that it
  shows under the bio.
- **Site animations.** Squarespace adds a `preFade` class to list text. Moved text kept
  showing on the staging page, but other animation styles have not been checked.
- **Role as its own paragraph (Enter).** Passes a scripted check on the demo page. The
  staging page only has the Shift + Enter form.
- **Chrome only.** Safari, Firefox and real phones have not been checked.
- **Squarespace LESS version unknown.** The Custom CSS snippet follows the `~"..."` rule
  but has not been pasted into a site.
- **Filter chips** (by team or office) are not built. Phase 2, only if asked.
