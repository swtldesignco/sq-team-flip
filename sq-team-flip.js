/*!
 * sq-team-flip.js v1.0.0
 * Team cards that flip to show a bio, on a native Squarespace 7.1 list section.
 * SWTL Design. github.com/swtldesignco/sq-team-flip
 *
 * Content stays in the list section editor:
 *   image        the photo
 *   title        the name
 *   description  first line is the role, the rest is the bio
 *   button       optional (LinkedIn or email). Shown under the bio.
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
    sections: [],      // list section ids, or objects: { id: '...', trigger: 'click' }
    trigger: 'click',  // click | hover. Click: only the plus button flips the card.
    button: true,      // show the plus button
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

  function buildCard(item, options) {
    if (item.classList.contains('sq-tf-card')) { return; }

    var content = item.querySelector('.list-item-content');
    var title = item.querySelector('.list-item-content__title');
    var description = item.querySelector('.list-item-content__description');
    if (!content) { return; }

    var inner = document.createElement('div');
    inner.className = 'sq-tf__inner';
    var front = document.createElement('div');
    front.className = 'sq-tf__face sq-tf__front';
    var back = document.createElement('div');
    back.className = 'sq-tf__face sq-tf__back';

    // Back: the bio keeps the native description class, so its size follows the section settings.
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
      back.appendChild(bio);
      // The optional item button (LinkedIn, email) sits under the bio.
      var button = item.querySelector('.list-item-content__button-wrapper') ||
        item.querySelector('.list-item-content__button-container');
      if (button) { back.appendChild(button); }
    }

    // Front: everything Squarespace rendered, in its original order.
    while (item.firstChild) { front.appendChild(item.firstChild); }
    inner.appendChild(front);
    if (hasBio) { inner.appendChild(back); }
    item.appendChild(inner);
    item.classList.add('sq-tf-card');
    if (!hasBio) { return; } // nothing to flip to
    item.classList.add('sq-tf-card--has-bio');

    var name = title ? title.textContent.replace(/\s+/g, ' ').trim() : '';

    // Two buttons share one state: a plus on the photo, a close mark on the bio.
    var toggles = [];

    var clickOnly = options.trigger !== 'hover';

    // focusTarget (optional): the button to focus once the card has turned.
    function setFlipped(value, focusTarget) {
      item.classList.toggle('is-flipped', value);
      if (clickOnly) {
        // The side facing away takes no focus and no clicks.
        back.inert = !value;
        front.inert = false;
      }
      if (focusTarget) { focusTarget.focus(); }
      if (clickOnly) { front.inert = value; }
      for (var t = 0; t < toggles.length; t++) {
        toggles[t].setAttribute('aria-expanded', value ? 'true' : 'false');
        toggles[t].setAttribute('aria-label', (value ? cfg.hideLabel : cfg.showLabel) + ' ' + name);
      }
    }

    function addToggle(parent, extraClass) {
      var toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'sq-tf__toggle ' + extraClass;
      toggle.innerHTML = PLUS_ICON;
      toggle.addEventListener('click', function () {
        var next = !item.classList.contains('is-flipped');
        // Keep keyboard focus on the button that is now facing the visitor.
        var facing = toggles[next ? toggles.length - 1 : 0];
        var moveFocus = facing && facing !== toggle && document.activeElement === toggle;
        setFlipped(next, moveFocus ? facing : null);
      });
      // On the bio the button comes first, so Tab reaches it before any link.
      if (extraClass === 'sq-tf__toggle--close') {
        parent.insertBefore(toggle, parent.firstChild);
      } else {
        parent.appendChild(toggle);
      }
      toggles.push(toggle);
    }

    if (options.button) {
      // The photo holds the plus, so it sits on the corner of the image.
      var mediaInner = front.querySelector('.list-item-media-inner');
      if (mediaInner) { mediaInner.classList.add('sq-tf__media'); }
      addToggle(mediaInner || front, 'sq-tf__toggle--open');
      addToggle(back, 'sq-tf__toggle--close');
    }
    setFlipped(false);

    // A link on the back that takes keyboard focus must be visible.
    back.addEventListener('focusin', function () { setFlipped(true); });

    // Escape turns a pinned card back.
    item.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && item.classList.contains('is-flipped')) {
        setFlipped(false, toggles[0]);
      }
    });

    // Used by the click-outside handler below.
    item.sqTeamFlipClose = function () { setFlipped(false); };

  }

  /* ------------------------------------------------------------
     A click, tap or keyboard focus outside an open card turns it back
     ------------------------------------------------------------ */

  function closeOthers(event) {
    var open = document.querySelectorAll('.sq-tf-card.is-flipped');
    for (var i = 0; i < open.length; i++) {
      if (!open[i].contains(event.target) && open[i].sqTeamFlipClose) {
        open[i].sqTeamFlipClose();
      }
    }
  }

  document.addEventListener('click', closeOthers);
  document.addEventListener('focusin', closeOthers);

  /* ------------------------------------------------------------
     Find the sections and build them
     ------------------------------------------------------------ */

  function init() {
    var sections = cfg.sections || [];
    if (typeof sections === 'string') { sections = [sections]; }

    for (var s = 0; s < sections.length; s++) {
      var entry = (typeof sections[s] === 'string') ? { id: sections[s] } : (sections[s] || {});
      if (!entry.id) { continue; }
      var options = {
        trigger: entry.trigger || cfg.trigger,
        button: (entry.button !== undefined) ? entry.button : cfg.button
      };

      var list = document.querySelector('.user-items-list-item-container[data-section-id="' + entry.id + '"]');
      if (!list) {
        if (window.console) { console.warn('[sq-team-flip] no list section with id "' + entry.id + '" on this page'); }
        continue;
      }
      if (!list.classList.contains('user-items-list-simple')) {
        if (window.console) { console.warn('[sq-team-flip] section "' + entry.id + '" is not a Simple list. Skipped.'); }
        continue;
      }

      var items = list.querySelectorAll('.list-item');
      for (var i = 0; i < items.length; i++) { buildCard(items[i], options); }
      list.classList.add('sq-tf');
      list.setAttribute('data-sq-tf-trigger', options.trigger === 'hover' ? 'hover' : 'click');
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
