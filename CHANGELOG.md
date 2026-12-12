# Changelog

## 1.0.0 (unreleased)

First build. Awaiting demo approval. Not tagged.

- Bio cards on a native Simple list section. Content stays in the section editor.
- Description split: first line is the role, the rest is the bio.
- The plus button opens a card: a colour fill rises from the bottom and the bio fades
  in. The plus turns into a close mark. Hover only colours the plus.
- The close mark, a click outside the card, or Escape closes it. One card open at a time.
- One button with `aria-expanded`. A closed bio is `inert`.
- Email, social and website links on their own line in the bio become icons under the
  role, visible in both states and aligned with the text. Icons are Squarespace's own
  social icon set. Closed they use the fill colour; hover inverts.
- A web address with nothing after the domain gets a globe; a deeper link gets
  Squarespace's link icon.
- Smaller plus button (30px) with CSS variables for circle size, icon size, line weight,
  fill and border.
- Corner rounding for the photo and the fill, with separate values while hovered and
  while open.
- Plugin defaults have no selector weight, so Custom CSS values win without `!important`.
- Optional text settings for the name, role and bio (size, weight, colour, line height,
  letter spacing, case). Only the ones set take effect; the rest keep Site Styles.
- Reduced motion uses a short fade.
- Card height follows the longer state. No fixed heights.
- Demo on a mock of the native list section. Checked against the staging `team-test`
  page by loading the files into the live page from a test browser.
