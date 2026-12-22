/*!
 * sq-team-flip.js v1.0.1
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
 * website) becomes an icon under the role, visible in both states. The icons
 * are Squarespace's own social icon set.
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
     Link icons
     The icons come from Squarespace's own social icon set, the same file
     a native Social Links block uses. A link type that set has no icon
     for gets a simple outline drawn here (24 x 24, currentColor).
     ------------------------------------------------------------ */

  var SPRITE_URL = 'https://assets.squarespace.com/universal/svg/social-accounts.svg';

  // Link type -> symbol in Squarespace's icon set.
  var SPRITE_IDS = {
    email: 'email-icon',
    web: 'url-icon',
    linkedin: 'linkedin-unauth-icon',
    instagram: 'instagram-unauth-icon',
    facebook: 'facebook-unauth-icon',
    youtube: 'youtube-unauth-icon',
    pinterest: 'pinterest-unauth-icon',
    vimeo: 'vimeo-unauth-icon',
    behance: 'behance-icon',
    dribbble: 'dribbble-icon',
    github: 'github-unauth-icon',
    spotify: 'spotify-unauth-icon',
    soundcloud: 'soundcloud-unauth-icon',
    medium: 'medium-icon',
    tumblr: 'tumblr-unauth-icon',
    flickr: 'flickr-unauth-icon',
    houzz: 'houzz-icon',
    yelp: 'yelp-icon',
    tripadvisor: 'tripadvisor-icon',
    reddit: 'reddit-icon',
    twitch: 'twitch-icon',
    vsco: 'vsco-icon',
    snapchat: 'snapchat-icon'
  };

  // Outlines for types the Squarespace set does not have (or only has an old version of).
  // "site" is a web address with nothing after the domain: a globe.
  var OUTLINES = {
    phone: '<path d="M5 4h3.5l1.8 4.6-2.3 1.4a11 11 0 0 0 6 6l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    x: '<path d="M4 4h4.5L20 20h-4.5zM19.5 4l-6.4 7.3M4.5 20l6.4-7.3"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2.4 4.6 5 4.8"/>',
    site: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    web: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
    email: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>'
  };

  // Host name endings for each service. Anything else on the web is "web".
  var SERVICES = [
    ['linkedin', ['linkedin.com', 'lnkd.in']],
    ['instagram', ['instagram.com']],
    ['facebook', ['facebook.com', 'fb.com', 'fb.me']],
    ['x', ['x.com', 'twitter.com']],
    ['youtube', ['youtube.com', 'youtu.be']],
    ['tiktok', ['tiktok.com']],
    ['pinterest', ['pinterest.com', 'pin.it']],
    ['vimeo', ['vimeo.com']],
    ['behance', ['behance.net']],
    ['dribbble', ['dribbble.com']],
    ['github', ['github.com']],
    ['spotify', ['spotify.com']],
    ['soundcloud', ['soundcloud.com']],
    ['medium', ['medium.com']],
    ['tumblr', ['tumblr.com']],
    ['flickr', ['flickr.com']],
    ['houzz', ['houzz.com']],
    ['yelp', ['yelp.com']],
    ['tripadvisor', ['tripadvisor.com']],
    ['reddit', ['reddit.com']],
    ['twitch', ['twitch.tv']],
    ['vsco', ['vsco.co']],
    ['snapchat', ['snapchat.com']]
  ];

  var NAMES = {
    email: 'Email', phone: 'Phone', site: 'Website', web: 'Website', linkedin: 'LinkedIn', instagram: 'Instagram',
    facebook: 'Facebook', x: 'X', youtube: 'YouTube', tiktok: 'TikTok', pinterest: 'Pinterest', vimeo: 'Vimeo'
  };

  function linkType(href) {
    if (/^mailto:/i.test(href)) { return 'email'; }
    if (/^tel:/i.test(href)) { return 'phone'; }
    var host = '';
    var path = '/';
    try {
      var url = new URL(href, document.baseURI);
      host = url.hostname.toLowerCase();
      path = url.pathname;
    } catch (e) { return 'web'; }
    for (var i = 0; i < SERVICES.length; i++) {
      for (var j = 0; j < SERVICES[i][1].length; j++) {
        var end = SERVICES[i][1][j];
        if (host === end || host.slice(-(end.length + 1)) === '.' + end) { return SERVICES[i][0]; }
      }
    }
    // A site's home page (nothing after the domain) gets a globe.
    // A link to a page within a site gets Squarespace's link icon.
    return (path === '' || path === '/') ? 'site' : 'web';
  }

  function outlineSvg(type) {
    return '<svg class="sq-tf__glyph sq-tf__glyph--outline" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + OUTLINES[type] + '</svg>';
  }

  // The Squarespace symbols are 64 x 64 with the mark in the middle half,
  // so the view is cropped to that half, as a native "regular" icon is.
  function spriteSvg(id) {
    return '<svg class="sq-tf__glyph" viewBox="16 16 32 32" aria-hidden="true" focusable="false">' +
      '<use href="#sq-tf-' + id + '" width="64" height="64"></use></svg>';
  }

  // Load Squarespace's icon set once and copy the symbols in use into the page.
  var sprite = null;
  function loadSprite(ids) {
    if (!sprite) {
      sprite = window.fetch ? window.fetch(SPRITE_URL).then(function (response) {
        if (!response.ok) { throw new Error('icon set ' + response.status); }
        return response.text();
      }).then(function (text) {
        return new DOMParser().parseFromString(text, 'image/svg+xml');
      }) : Promise.reject(new Error('no fetch'));
    }
    return sprite.then(function (doc) {
      var holder = document.getElementById('sq-tf-icons');
      if (!holder) {
        holder = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        holder.id = 'sq-tf-icons';
        holder.setAttribute('aria-hidden', 'true');
        holder.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
        document.body.appendChild(holder);
      }
      var missing = [];
      for (var i = 0; i < ids.length; i++) {
        if (document.getElementById('sq-tf-' + ids[i])) { continue; }
        var symbol = doc.getElementById(ids[i]);
        if (!symbol) { missing.push(ids[i]); continue; }
        var copy = document.importNode(symbol, true);
        copy.id = 'sq-tf-' + ids[i];
        holder.appendChild(copy);
      }
      return missing;
    });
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
    var wanted = [];
    for (var i = 0; i < links.length; i++) {
      var type = linkType(links[i].href);
      var a = document.createElement('a');
      a.className = 'sq-tf__link sq-tf__link--' + type;
      a.href = links[i].href;
      if (links[i].target) { a.target = links[i].target; }
      if (a.target === '_blank') { a.rel = 'noopener'; }
      a.setAttribute('aria-label', links[i].text || NAMES[type] || type);
      if (SPRITE_IDS[type]) {
        a.innerHTML = spriteSvg(SPRITE_IDS[type]);
        a.setAttribute('data-sq-tf-icon', SPRITE_IDS[type]);
        wanted.push(SPRITE_IDS[type]);
      } else {
        a.innerHTML = outlineSvg(type);
      }
      row.appendChild(a);
    }
    if (wanted.length) {
      // If the icon set cannot load, fall back to the outlines for email and web,
      // and the plain service name for the rest.
      loadSprite(wanted).then(function (missing) {
        swapMissing(row, missing);
      }, function () {
        swapMissing(row, wanted);
      });
    }
    return row;
  }

  function swapMissing(row, missing) {
    var icons = row.querySelectorAll('[data-sq-tf-icon]');
    for (var i = 0; i < icons.length; i++) {
      if (missing.indexOf(icons[i].getAttribute('data-sq-tf-icon')) === -1) { continue; }
      var type = icons[i].className.replace(/.*sq-tf__link--/, '');
      icons[i].innerHTML = OUTLINES[type] ? outlineSvg(type) : outlineSvg('web');
    }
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

  // Distance from the top of "root" to the top of "node", ignoring transforms
  // (Squarespace's site animations slide the text in on load).
  function offsetIn(node, root) {
    var top = 0;
    while (node && node !== root) {
      top += node.offsetTop;
      node = node.offsetParent;
    }
    return top;
  }

  // Opening a card closes any other. When the other one sits above (phones),
  // the page gets shorter, so scroll along to keep the pressed button in view.
  function holdInPlace(button) {
    if (!document.querySelector('.sq-tf-card.is-open')) { return; }
    var top = button.getBoundingClientRect().top;
    var end = Date.now() + 1500;
    function stop() { end = 0; }
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    (function step() {
      if (Date.now() > end) {
        window.removeEventListener('wheel', stop);
        window.removeEventListener('touchstart', stop);
        window.removeEventListener('keydown', stop);
        return;
      }
      var moved = button.getBoundingClientRect().top - top;
      if (Math.abs(moved) >= 1) { window.scrollBy({ top: moved, behavior: 'instant' }); }
      window.requestAnimationFrame(step);
    })();
  }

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
      holdInPlace(toggle);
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
    // A closed card is only as tall as its photo, name, role and icons. If the
    // bio needs more room, "extra" is how much the card grows while it is open.
    // The outer wrapper is measured because Squarespace's site animations slide
    // the inner one, so on load its position is not where the photo ends up.
    var mediaInner = front.querySelector('.list-item-media-inner');
    var media = front.querySelector('.list-item-media') || mediaInner;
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
      var style = window.getComputedStyle(back);
      var need = panel.offsetHeight + parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      var room; // height the bio has in the closed card
      if (row) {
        // Down to the icons. The space above them is taken out of the margin,
        // so the sum is the same closed, open, or part way.
        // (The back's bottom padding is --sq-tf-links-space, in pixels.)
        var grown = parseFloat(window.getComputedStyle(row).marginTop) - parseFloat(style.paddingBottom);
        room = offsetIn(row, inner) - grown;
      } else {
        room = front.offsetHeight - parseFloat(window.getComputedStyle(front).paddingBottom);
      }
      // Part way through the motion the sums are off by a rounded pixel. Taking
      // that as a change would restart the motion on every frame.
      var next = Math.max(0, Math.ceil(need - room));
      if (Math.abs(next - extra) > 1) { extra = next; }
      item.style.setProperty('--sq-tf-extra', extra + 'px');
      item.style.setProperty('--sq-tf-bio-height', Math.round(room + extra) + 'px');
    }

    // Safety net: measure again once the photo's own load animation ends.
    // Transitions on the image inside it (rounded corners) are ignored.
    if (mediaInner) {
      mediaInner.addEventListener('transitionend', function (event) {
        if (event.target === mediaInner) { place(); }
      });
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
  // Keyboard focus only: a mouse press also moves focus, and closing a card
  // then could shift the page before the click lands.
  document.addEventListener('focusin', function (event) {
    if (event.target.matches(':focus-visible')) { closeOthers(event); }
  });
  window.addEventListener('resize', placeAll);
  window.addEventListener('load', placeAll);

  /* ------------------------------------------------------------
     Text settings
     A text variable (for example --sq-tf-name-size) only takes effect when
     it is set in Custom CSS. The script looks for each one and turns on its
     rule, so anything not set keeps the Site Styles value exactly.
     ------------------------------------------------------------ */

  var TEXT_PARTS = ['name', 'role', 'bio'];
  var TEXT_PROPS = ['size', 'weight', 'color', 'line-height', 'spacing', 'transform'];
  var lists = [];

  function applyText(list) {
    var style = window.getComputedStyle(list);
    for (var p = 0; p < TEXT_PARTS.length; p++) {
      for (var q = 0; q < TEXT_PROPS.length; q++) {
        var name = TEXT_PARTS[p] + '-' + TEXT_PROPS[q];
        var value = style.getPropertyValue('--sq-tf-' + name).trim();
        list.classList.toggle('sq-tf--' + name, value !== '');
      }
    }
  }

  function applyTextAll() {
    for (var i = 0; i < lists.length; i++) { applyText(lists[i]); }
  }

  // Values set inside a media query can change with the screen width.
  window.addEventListener('resize', function () { window.requestAnimationFrame(applyTextAll); });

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
      if (lists.indexOf(list) === -1) { lists.push(list); }
      applyText(list);
      for (var i = 0; i < items.length; i++) { buildCard(items[i]); }
    }

    // The photo's place can shift as images and fonts load.
    if (window.ResizeObserver && cards.length) {
      var observer = new ResizeObserver(placeAll);
      for (var c = 0; c < cards.length; c++) { observer.observe(cards[c].item); }
    }
  }

  cfg.version = '1.0.1';
  cfg.init = init;
  window.sqTeamFlip = cfg;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
