# Changelog

## 1.0.0 (unreleased)

First build. Awaiting demo approval. Not tagged.

- Flip cards on a native Simple list section. Content stays in the section editor.
- Description split: first line is the role (front), the rest is the bio (back).
- Triggers: `click` (default: only the plus button flips the card) or `hover` (also
  flips on hover and keyboard focus at desktop).
- Plus button on the photo and close button on the bio, with `aria-expanded`.
- The close button, a click outside the card, or Escape turns a card back. Reduced motion uses a cross-fade.
- Card height follows the longer face. No fixed heights.
- Demo on a mock of the native list section. Checked against the staging `team-test`
  page by loading the files into the live page from a test browser.
