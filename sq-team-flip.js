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
 * A link that sits on a line of its own in the description (email, social,
 * website) becomes an icon under the role, visible in both states.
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
     Link icons. 24 x 24, outline, drawn in currentColor.
     ------------------------------------------------------------ */

  var ICONS = {
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone: '<path d="M5 4h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6 6l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    web: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.5v.01M12 17v-6.5M12 13.5a3 3 0 0 1 6 0V17"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.3 6.7v.01"/>',
    facebook: '<path d="M14.5 21v-7h2.6l.4-3.3h-3V8.8c0-.9.3-1.6 1.6-1.6h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.5H9V14h2.5v7"/>',
    x: '<path d="M4 4h4.5L20 20h-4.5zM19.5 4l-6.4 7.3M4.5 20l6.4-7.3"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9.3v5.4l4.6-2.7z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.4 4.6 5 4.8"/>',
    pinterest: '<circle cx="12" cy="12" r="9"/><path d="M10.6 8.6c2.9-1.1 5.6.6 5.1 3.2-.4 2.1-2.5 3.3-4.3 2.4M11.6 10.8L9.8 20"/>',
    vimeo: '<path d="M3 8.6l1 1.3c1-.8 2-1.3 2.4-.3.8 2.2 1.6 7.4 3.5 7.4 2.1 0 6.5-5.4 7.7-8.4 1-2.5-.3-4.1-3-3.2"/>'
  };

  // Host name endings for each service. Anything else on the web is a globe.
  var SERVICES = [
    ['linkedin', ['linkedin.com', 'lnkd.in']],
    ['instagram', ['instagram.com']],
    ['facebook', ['facebook.com', 'fb.com', 'fb.me']],
    ['x', ['x.com', 'twitter.com']],
    ['youtube', ['youtube.com', 'youtu.be']],
    ['tiktok', ['tiktok.com']],
    ['pinterest', ['pinterest.com', 'pin.it']],
    ['vimeo', ['vimeo.com']]
  ];

  var NAMES = {
    email: 'Email', phone: 'Phone', web: 'Website', linkedin: 'LinkedIn', instagram: 'Instagram',
    facebook: 'Facebook', x: 'X', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', vimeo: 'Vimeo'
  };

  function linkType(href) {
    if (/^mailto:/i.test(href)) { return 'email'; }
    if (/^tel:/i.test(href)) { return 'phone'; }
    var host = '';
    try { host = new URL(href, document.baseURI).hostname.toLowerCase(); } catch (e) { return 'web'; }
    for (var i = 0; i < SERVICES.length; i++) {
      for (var j = 0; j < SERVICES[i][1].length; j++) {
        var end = SERVICES[i][1][j];
        if (host === end || host.slice(-(end.length + 1)) === '.' + end) { return SERVICES[i][0]; }
      }
    }
    return 'web';
  }

  // What sits at one edge of a node: a line break, real content, or nothing.
  function edge(node, fromEnd) {
    if (node.nodeType === 3) { return node.nodeValue.replace(/\s| /g, '') ? 'content' : 'empty'; }
    if (node.nodeType !== 1) { return 'empty'; }
    if (node.tagName === 'BR') { return 'br'; }
    if (node.tagName === 'IMG') { return 'content'; }
    var child = fromEnd ? node.lastChild : node.firstChild;
    while (child) {
      var found = edge(child, fromEnd);
      if (found !== 'empty') { return found; }
      child = fromEnd ? child.previousSibling : child.nextSibling;
    }
    return 'empty';
  }

  var BLOCKS = /^(P|DIV|LI|UL|OL|H[1-6]|BLOCKQUOTE)$/;

  // True when nothing but a line break (or the edge of the paragraph) sits beside "node".
  function breakBeside(node, before, root) {
    while (node && node !== root) {
      var sibling = before ? node.previousSibling : node.nextSibling;
      while (sibling) {
        var found = edge(sibling, before);
        if (found === 'br') { return true; }
        if (found === 'content') { return false; }
        sibling = before ? sibling.previousSibling : sibling.nextSibling;
      }
      node = node.parentNode;
      if (node && BLOCKS.test(node.tagName)) { return true; }
    }
    return true;
  }

  // Take the links that sit on a line of their own out of the bio.
  function takeLinks(bio) {
    var found = [];
    var anchors = bio.querySelectorAll('a[href]');
    for (var i = 0; i < anchors.length; i++) {
      var a = anchors[i];
      if (!breakBeside(a, true, bio) || !breakBeside(a, false, bio)) { continue; } // inside a sentence: stays
      found.push({ href: a.getAttribute('href'), text: a.textContent.replace(/\s+/g, ' ').trim(), target: a.getAttribute('target') });
      // Remove the link with any wrapper that only holds it, and the line break after it.
      var node = a;
      while (node.parentNode && node.parentNode !== bio && !BLOCKS.test(node.parentNode.tagName) &&
        node.parentNode.textContent.trim() === a.textContent.trim()) {
        node = node.parentNode;
      }
      var next = node.nextSibling;
      while (next && next.nodeType === 3 && !next.nodeValue.trim()) { next = next.nextSibling; }
      if (next && next.nodeType === 1 && next.tagName === 'BR') { next.parentNode.removeChild(next); }
      node.parentNode.removeChild(node);
    }
    // Tidy what is left: no empty paragraphs, no stray line breaks at the ends.
    var blocks = Array.prototype.slice.call(bio.children);
    for (var b = 0; b < blocks.length; b++) {
      trimStart(blocks[b]);
      trimEnd(blocks[b]);
      if (isBlank(blocks[b])) { bio.removeChild(blocks[b]); }
    }
    return found;
  }

  function buildLinks(links) {
    var row = document.createElement('div');
    row.className = 'sq-tf__links';
    for (var i = 0; i < links.length; i++) {
      var type = linkType(links[i].href);
      var a = document.createElement('a');
      a.className = 'sq-tf__link sq-tf__link--' + type;
      a.href = links[i].href;
      if (links[i].target) { a.target = links[i].target; }
      if (a.target === '_blank') { a.rel = 'noopener'; }
      a.setAttribute('aria-label', links[i].text || NAMES[type]);
      a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" ' +
        'stroke-linejoin="round" aria-hidden="true" focusable="false">' + ICONS[type] + '</svg>';
      row.appendChild(a);
    }
    return row;
  }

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
    var links = takeLinks(bio);
    var row = links.length ? buildLinks(links) : null;
    if (description) {
      description.textContent = '';
      if (parts.role) { description.appendChild(parts.role); }
      // The icons sit under the role, so they follow the text's alignment and width.
      if (row) { description.appendChild(row); }
    } else if (row) {
      content.appendChild(row);
    }

    var hasBio = bio.children.length > 0;
    if (hasBio) {
      panel.appendChild(bio);
      // The optional item button (LinkedIn, email) sits under the bio.
      var button = item.querySelector('.list-item-content__button-wrapper') ||
        item.querySelector('.list-item-content__button-container');
      if (button) { panel.appendChild(button); }
      back.appendChild(panel);
    }

    // Front: everything Squarespace rendered, in its original order.
    while (item.firstChild) { front.appendChild(item.firstChild); }
    inner.appendChild(front);
    item.appendChild(inner);
    item.classList.add('sq-tf-card');
    if (row) {
      item.classList.add('sq-tf-card--has-links');
      // The icons follow the text's alignment from the section settings.
      var align = window.getComputedStyle(row.parentNode).textAlign;
      var justify = (align === 'center') ? 'center' :
        (align === 'right' || align === 'end') ? 'flex-end' : 'flex-start';
      item.style.setProperty('--sq-tf-links-justify', justify);
    }
    if (!hasBio) { return; } // nothing to open
    item.classList.add('sq-tf-card--has-bio');

    var name = title ? title.textContent.replace(/\s+/g, ' ').trim() : '';

    // One button: a plus that turns into a close mark. It sits between the
    // front and the bio, so Tab goes from the button into the open bio.
    var toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'sq-tf__toggle';
    toggle.innerHTML = PLUS_ICON;
    inner.appendChild(fill);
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
    // With icons, the bio fills the space above them; a long bio moves the
    // icons down (in both states, so they never jump).
    var media = front.querySelector('.list-item-media-inner') || front.querySelector('.list-item-media');
    var extra = 0;
    function place() {
      var card = inner.getBoundingClientRect();
      if (media) {
        var photo = media.getBoundingClientRect();
        if (photo.width) {
          item.style.setProperty('--sq-tf-media-top', Math.max(0, Math.round(photo.top - card.top)) + 'px');
          item.style.setProperty('--sq-tf-media-right', Math.max(0, Math.round(card.right - photo.right)) + 'px');
        }
      }
      if (row) {
        var rowTop = row.getBoundingClientRect().top - card.top - extra;
        var style = window.getComputedStyle(back);
        var need = panel.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
        var next = Math.max(0, Math.ceil(need - rowTop));
        if (next !== extra) {
          extra = next;
          item.style.setProperty('--sq-tf-links-extra', extra + 'px');
        }
        item.style.setProperty('--sq-tf-links-top', Math.round(rowTop + extra) + 'px');
      }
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
