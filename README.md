# sq-team-flip

Team cards that flip to show a bio, built on a **native Squarespace 7.1 list section**.
Photos, names, roles and bios stay in the section editor.
Repo: <https://github.com/swtldesignco/sq-team-flip> · Version **1.0.0** · Status:
**awaiting demo approval. Not yet installed on a Squarespace site.**

SWTL Design.

---

# Part 1: Basic install

## Overview

- Front of the card: photo, name, role. Back of the card: bio and the item's button
  (LinkedIn or email), if it has one.
- The plus button on the photo flips the card. The close button, a click outside the
  card, or Escape turns it back. Opening one card closes any other.
- Hover does nothing by default. Set `trigger: 'hover'` to also flip on hover and
  keyboard focus at desktop.
- The card is as tall as its longer side, so a long bio never gets cut off.
- Fonts, sizes and colours come from Site Styles and the section's own settings.
- With reduced motion on, the card cross-fades.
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
    sections: ['SECTION-ID'],
    trigger: 'click',
    button: true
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

Type the role, press **Shift + Enter** (or Enter), then type the bio. A person with only
one line gets no flip and no plus button.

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
| `sections` | `[]` | array of section ids, or objects | Which list sections become flip cards. Nothing happens when empty. |
| `trigger` | `'click'` | `'click'`, `'hover'` | `click`: only the plus button flips the card. The close button, a click outside, or Escape turns it back. `hover`: also flips on hover and keyboard focus at desktop; touch screens still use the button. |
| `button` | `true` | `true`, `false` | Shows the plus button on the photo and the close button on the bio. |
| `showLabel` | `'Show bio for'` | any text | Screen-reader label of the plus button. The person's name is added. |
| `hideLabel` | `'Hide bio for'` | any text | Screen-reader label of the close button. The person's name is added. |

Per-section settings. Use an object in place of the id:

```html
<script>
  window.sqTeamFlip = {
    sections: [
      'FIRST-SECTION-ID',
      { id: 'SECOND-SECTION-ID', trigger: 'hover', button: true }
    ]
  };
</script>
```

| Per-section key | Default | Options | What it does |
| --- | --- | --- | --- |
| `id` | none (required) | section id | The list section. |
| `trigger` | the global `trigger` | `'click'`, `'hover'` | Overrides the global value for this section. |
| `button` | the global `button` | `true`, `false` | Overrides the global value for this section. |

With `button: false` and `trigger: 'click'` there is no way to flip a card. Keep the
button on for `click`. With `button: false` and `trigger: 'hover'`, touch screens cannot
flip a card.

## Per-site checklist

- [ ] List section uses the **Simple list** design.
- [ ] Every description is: role, line break, bio.
- [ ] Section id is in `sections`.
- [ ] Live page checked at desktop, tablet (768 to 1024px) and mobile (767px and under).
- [ ] Longest bio checked on mobile: the card grows, nothing is cut off.
- [ ] Tab reaches every plus button, Enter flips the card, Escape turns it back.
- [ ] A click outside an open card turns it back.
- [ ] Page still reads well in the editor (role and bio under the name).

---

# Part 2: Styling

Columns, spacing, image ratio, text alignment and fonts are set in the section editor and
Site Styles. The flip itself is tuned with CSS variables. Paste
[`snippets/custom-css-examples.css`](snippets/custom-css-examples.css) into **Custom CSS**
as its own numbered section and keep only the lines you change.

| Variable | Default | What it does |
| --- | --- | --- |
| `--sq-tf-duration` | `0.7s` | Speed of the flip. |
| `--sq-tf-ease` | `cubic-bezier(0.65, 0, 0.35, 1)` | Easing of the flip. |
| `--sq-tf-perspective` | `1400px` | Depth. Smaller is more dramatic. |
| `--sq-tf-back-bg` | `hsla(var(--lightAccent-hsl), 1)` | Background of the bio side. |
| `--sq-tf-back-color` | `inherit` | Text colour of the bio side. |
| `--sq-tf-back-padding` | `8%` | Space around the bio. |
| `--sq-tf-radius` | `0px` | Corner rounding of the bio side. |
| `--sq-tf-button-size` | `40px` | Size of the plus and close buttons. |
| `--sq-tf-button-bg` | `hsla(var(--white-hsl), 1)` | Button background. |
| `--sq-tf-button-color` | `hsla(var(--black-hsl), 1)` | Button icon and focus ring colour. |
| `--sq-tf-button-offset` | `12px` | Distance of the button from the corner. |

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
<ul class="user-items-list-item-container user-items-list-simple sq-tf" data-sq-tf-trigger="click">
  <li class="list-item sq-tf-card sq-tf-card--has-bio">
    <div class="sq-tf__inner">
      <div class="sq-tf__face sq-tf__front">
        <!-- the native media and content, moved here -->
        <!-- inside .list-item-media-inner: -->
        <button class="sq-tf__toggle sq-tf__toggle--open" aria-expanded="false" aria-label="Show bio for Name"></button>
        <!-- the description now holds only: -->
        <p class="sq-tf__role">Role</p>
      </div>
      <div class="sq-tf__face sq-tf__back">
        <button class="sq-tf__toggle sq-tf__toggle--close" aria-expanded="false" aria-label="Hide bio for Name"></button>
        <div class="sq-tf__bio list-item-content__description">
          <p>Bio</p>
        </div>
        <!-- the item's button wrapper, if it has one -->
      </div>
    </div>
  </li>
</ul>
```

State classes: `is-flipped` on the `li` when a card is open. In `click` mode the side
facing away is `inert`, so Tab skips it.
In `hover` mode the hover and focus flip is CSS only, inside
`@media (hover: hover) and (pointer: fine)`.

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
| Nothing flips | You are on the live page, not the editor. The section id in `sections` matches `data-section-id`. The browser console shows a `[sq-team-flip]` warning when the id is not found. |
| Console says "is not a Simple list" | Change the section design to Simple list. Carousels and banner slideshows are skipped. |
| A card has no plus button | Its description has one line only. Add a line break and the bio. |
| Bio side is the wrong colour | Set `--sq-tf-back-bg` in Custom CSS. Keep the `~"..."` wrapper. |
| `@1` link returns 404 | `1.0.0` is not tagged yet. |

## Deployed on

No sites yet.

## Open items

- **Not installed on a Squarespace site.** It was checked against the staging
  `team-test` page (4 people, desktop, tablet, mobile) by loading the files into the live
  page from a test browser. The Code Injection install itself has not been done.
- **Item button class names are unverified.** No item on the staging page has a button.
  The script looks for `.list-item-content__button-wrapper` and
  `.list-item-content__button-container`. Add a button to one person and check that it
  moves to the bio side.
- **Site animations.** Squarespace adds a `preFade` class to list text. Moved text kept
  showing on the staging page, but other animation styles have not been checked.
- **Role as its own paragraph (Enter).** Passes a scripted check on the demo page. The
  staging page only has the Shift + Enter form.
- **Chrome only.** Safari, Firefox and real phones have not been checked.
- **Squarespace LESS version unknown.** The Custom CSS snippet follows the `~"..."` rule
  but has not been pasted into a site.
- **Filter chips** (by team or office) are not built. Phase 2, only if asked.
