/*!
 * sq-team-flip.js v1.0.0
 * Team cards that open to show a bio, on a native Squarespace 7.1 list section.
 * SWTL Design. github.com/swtldesignco/sq-team-flip
 *
 * Content stays in the list section editor:
 *   image        the photo
 *   title        the name
 *   description  first line is the role, the rest is the bio
 *   button       optional (LinkedIn or email). Shown under the bio.
 *
 * The plus button on the photo opens a card: a colour fill rises from the
 * bottom and the bio fades in. The same button, now a close mark, a click
 * outside the card, or Escape closes it.
 *
 * Global settings (set above this script):
 *   window.sqTeamFlip = { sections: ['SECTION-ID'] };
 */
(function () {
  'use strict';

  if (window.sqTeamFlip && window.sqTeamFlip.version) {
    return; // already loaded
  }

  var DEFAULTS = {
    sections: [],      // list section ids (the bare data-section-id value)
    showLabel: 'Show bio for',
    hideLabel: 'Hide bio for'
  };

  var user = window.sqTeamFlip || {};
  var cfg = {};
  var key;
  for (key in DEFAULTS) { cfg[key] = (user[key] !== undefined) ? user[key] : DEFAULTS[key]; }

  var PLUS_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
    'stroke-linecap="round" aria-hidden="true" focusable="false">' +
    '<path d="M12 5v14M5 12h14"/></svg>';

  /* ------------------------------------------------------------
     Split the description: first line is the role, the rest is the bio
     ------------------------------------------------------------ */

  function isBlank(node) {
    return !node.textContent.replace(/\s| /g, '') && !node.querySelector('img');
  }

  // Remove line breaks and empty wrappers left at the start of the bio.
  function trimStart(node) {
    var first = node.firstChild;
    while (first) {
      if (first.nodeType === 3 && !first.nodeValue.replace(/\s| /g, '')) {
        node.removeChild(first);
      } else if (first.nodeType === 1 && first.tagName === 'BR') {
        node.removeChild(first);
      } else if (first.nodeType === 1 && first.tagName !== 'IMG') {
        trimStart(first);
        if (!first.firstChild) {
          node.removeChild(first);
        } else {
          return;
        }
      } else {
        return;
      }
      first = node.firstChild;
    }
  }

  // Remove line breaks and empty wrappers left at the end of the bio.
  function trimEnd(node) {
    var last = node.lastChild;
    while (last) {
      if (last.nodeType === 3 && !last.nodeValue.replace(/\s|\u00a0/g, '')) {
        node.removeChild(last);
      } else if (last.nodeType === 1 && last.tagName === 'BR') {
        node.removeChild(last);
      } else if (last.nodeType === 1 && last.tagName !== 'IMG') {
        trimEnd(last);
        if (!last.firstChild) {
          node.removeChild(last);
        } else {
          return;
        }
      } else {
        return;
      }
      last = node.lastChild;
    }
  }

  // Returns { role: element or null, bio: [elements] }. Moves nodes out of "description".
  function splitDescription(description) {
    var blocks = [];
    var child = description.firstElementChild;
    while (child) {
      blocks.push(child);
      child = child.nextElementSibling;
    }
    if (!blocks.length) { return { role: null, bio: [] }; }

    var first = blocks[0];
    var role = document.createElement('p');
    role.className = 'sq-tf__role';
    var lineBreak = first.querySelector('br');

    if (lineBreak) {
      // Everything before the first line break is the role.
      var range = document.createRange();
      range.setStart(first, 0);
      range.setEndBefore(lineBreak);
      role.appendChild(range.extractContents());
      trimStart(first);
    } else {
      // No line break: the whole first paragraph is the role.
      while (first.firstChild) { role.appendChild(first.firstChild); }
    }

    var bio = [];
    for (var i = 0; i < blocks.length; i++) {
      if (!isBlank(blocks[i])) {
        trimEnd(blocks[i]);
        bio.push(blocks[i]);
      }
    }
    return { role: isBlank(role) ? null : role, bio: bio };
  }

  /* ------------------------------------------------------------
     Build one card
     ------------------------------------------------------------ */

  var cards = []; // built cards that have a bio

  function buildCard(item) {
    if (item.classList.contains('sq-tf-card')) { return; }

    var content = item.querySelector('.list-item-content');
    var title = item.querySelector('.list-item-content__title');
    var description = item.querySelector('.list-item-content__description');
    if (!content) { return; }

    var inner = document.createElement('div');
    inner.className = 'sq-tf__inner';
    var front = document.createElement('div');
    front.className = 'sq-tf__front';
    var back = document.createElement('div');
    back.className = 'sq-tf__back';

    // Back: a colour fill, and a panel that holds the bio.
    var fill = document.createElement('span');
    fill.className = 'sq-tf__fill';
    fill.setAttribute('aria-hidden', 'true');
    var panel = document.createElement('div');
    panel.className = 'sq-tf__panel';

    // The bio keeps the native description class, so its size follows the section settings.
    var bio = document.createElement('div');
    bio.className = 'sq-tf__bio list-item-content__description';
    var parts = description ? splitDescription(description) : { role: null, bio: [] };
    for (var i = 0; i < parts.bio.length; i++) { bio.appendChild(parts.bio[i]); }
    if (description) {
      description.textContent = '';
      if (parts.role) { description.appendChild(parts.role); }
    }

    var hasBio = bio.children.length > 0;
    if (hasBio) {
      panel.appendChild(bio);
      // The optional item button (LinkedIn, email) sits under the bio.
      var button = item.querySelector('.list-item-content__button-wrapper') ||
        item.querySelector('.list-item-content__button-container');
      if (button) { panel.appendChild(button); }
      back.appendChild(fill);
      back.appendChild(panel);
    }

    // Front: everything Squarespace rendered, in its original order.
    while (item.firstChild) { front.appendChild(item.firstChild); }
    inner.appendChild(front);
    item.appendChild(inner);
    item.classList.add('sq-tf-card');
    if (!hasBio) { return; } // nothing to open
    item.classList.add('sq-tf-card--has-bio');

    var name = title ? title.textContent.replace(/\s+/g, ' ').trim() : '';

    // One button: a plus that turns into a close mark. It sits between the
    // front and the bio, so Tab goes from the button into the open bio.
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'sq-tf__toggle';
    toggle.innerHTML = PLUS_ICON;
    inner.appendChild(toggle);
    inner.appendChild(back);

    function setOpen(value) {
      item.classList.toggle('is-open', value);
      back.inert = !value; // a closed bio takes no focus and no clicks
      toggle.setAttribute('aria-expanded', value ? 'true' : 'false');
      toggle.setAttribute('aria-label', (value ? cfg.hideLabel : cfg.showLabel) + ' ' + name);
    }

    toggle.addEventListener('click', function () {
      setOpen(!item.classList.contains('is-open'));
    });

    // Escape closes the card and returns focus to its button.
    item.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && item.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Keep the button on the corner of the photo, whatever the photo's width.
    var media = front.querySelector('.list-item-media-inner') || front.querySelector('.list-item-media');
    function place() {
      if (!media) { return; }
      var card = inner.getBoundingClientRect();
      var photo = media.getBoundingClientRect();
      if (!photo.width) { return; }
      item.style.setProperty('--sq-tf-media-top', Math.max(0, Math.round(photo.top - card.top)) + 'px');
      item.style.setProperty('--sq-tf-media-right', Math.max(0, Math.round(card.right - photo.right)) + 'px');
    }

    setOpen(false);
    place();
    cards.push({ item: item, close: function () { setOpen(false); }, place: place });
  }

  /* ------------------------------------------------------------
     A click, tap or keyboard focus outside an open card closes it
     ------------------------------------------------------------ */

  function closeOthers(event) {
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].item.classList.contains('is-open') && !cards[i].item.contains(event.target)) {
        cards[i].close();
      }
    }
  }

  function placeAll() {
    for (var i = 0; i < cards.length; i++) { cards[i].place(); }
  }

  document.addEventListener('click', closeOthers);
  document.addEventListener('focusin', closeOthers);
  window.addEventListener('resize', placeAll);
  window.addEventListener('load', placeAll);

  /* ------------------------------------------------------------
     Find the sections and build them
     ------------------------------------------------------------ */

  function init() {
    var sections = cfg.sections || [];
    if (typeof sections === 'string') { sections = [sections]; }

    for (var s = 0; s < sections.length; s++) {
      var id = (typeof sections[s] === 'string') ? sections[s] : (sections[s] || {}).id;
      if (!id) { continue; }

      var list = document.querySelector('.user-items-list-item-container[data-section-id="' + id + '"]');
      if (!list) {
        if (window.console) { console.warn('[sq-team-flip] no list section with id "' + id + '" on this page. Use the bare id only.'); }
        continue;
      }
      if (!list.classList.contains('user-items-list-simple')) {
        if (window.console) { console.warn('[sq-team-flip] section "' + id + '" is not a Simple list. Skipped.'); }
        continue;
      }

      var items = list.querySelectorAll('.list-item');
      list.classList.add('sq-tf');
      for (var i = 0; i < items.length; i++) { buildCard(items[i]); }
    }

    // The photo's place can shift as images and fonts load.
    if (window.ResizeObserver && cards.length) {
      var observer = new ResizeObserver(placeAll);
      for (var c = 0; c < cards.length; c++) { observer.observe(cards[c].item); }
    }
  }

  cfg.version = '1.0.0';
  cfg.init = init;
  window.sqTeamFlip = cfg;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
