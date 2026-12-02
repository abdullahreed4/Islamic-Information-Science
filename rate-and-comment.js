/* ============================================================
   rate-and-comment.js

   Called by Writing.html with one line:
   <script src="rate-and-comment.js"></script>

   What it does:
   - Finds each section of the booklet by its h2 or h3 heading.
   - Skips a heading that has no text of its own before the next
     heading (for example an h2 that is followed straight away by
     an h3).
   - Adds a score (1 to 5) and a comment box at the end of each
     section.
   - Adds an Email button and a Save button at the end of the page.
     Email opens the reader's own email app with everything filled
     in. Save downloads everything as a text file.

   It does not change, add to, or remove any of the booklet's text.
   Section titles are copied from the page exactly as they appear.
   Nothing is stored between visits.
   ============================================================ */

(function () {
  'use strict';

  /* ---- Settings (change here only) ---- */
  var EMAIL_TO = 'abdullahreed@protonmail.com';
  var MAX_SCORE = 5;
  var FILE_NAME = 'Writing-Rate-and-Comment.txt';

  var sections = [];

  /* ---- Styles. They reuse the page's own colour variables. ---- */
  function addStyles() {
    var css = [
      '.rc-panel{box-sizing:border-box;max-width:64ch;margin:2rem auto 3rem;padding:1rem 1.2rem;',
      'border:5px solid var(--all-borders,#9cfc4677);background:var(--lesson-background,#050005);',
      'font-family:Arial,Helvetica,sans-serif;font-size:1rem;line-height:1.5;text-align:left;',
      'color:var(--surface-3,#bdbdbb);font-weight:400;}',
      '.rc-title{margin:0 0 0.6rem;font-size:1rem;font-weight:700;color:var(--link-text,#9cec66);}',
      '.rc-scores{display:flex;flex-wrap:wrap;gap:0.5rem;margin:0 0 0.8rem;}',
      '.rc-score{box-sizing:border-box;min-width:2.75rem;height:2.75rem;padding:0 0.5rem;',
      'font:inherit;font-weight:700;cursor:pointer;color:var(--link-text,#9cec66);',
      'background:transparent;border:3px solid var(--heathgrass-dark,#9cec4666);border-radius:8px;}',
      '.rc-score:hover{border-color:var(--link-text,#9cec66);}',
      '.rc-score[aria-pressed="true"]{background:var(--link-text,#9cec66);color:#050005;',
      'border-color:var(--link-text,#9cec66);}',
      '.rc-score:focus-visible,.rc-comment:focus-visible,.rc-action:focus-visible{',
      'outline:3px solid var(--surface-1,#d9d9d6);outline-offset:2px;}',
      '.rc-comment{box-sizing:border-box;display:block;width:100%;min-height:6rem;padding:0.6rem;',
      'font:inherit;color:var(--surface-1,#d9d9d6);background:#000;resize:vertical;',
      'border:3px solid var(--heathgrass-dark,#9cec4666);border-radius:8px;}',
      '.rc-actions{display:flex;flex-wrap:wrap;gap:0.8rem;margin:0.8rem 0 0;}',
      '.rc-action{box-sizing:border-box;padding:0.7rem 1.4rem;font:inherit;font-weight:700;',
      'cursor:pointer;color:var(--link-text,#9cec66);background:transparent;',
      'border:3px solid var(--link-text,#9cec66);border-radius:6px;}',
      '.rc-action:hover{background:var(--link-text,#9cec66);color:#050005;}',
      '.rc-count{margin:0 0 0.6rem;color:var(--surface-4,#adadab);}',
      '.rc-status{margin:0.8rem 0 0;min-height:1.5em;color:var(--surface-4,#adadab);}'
    ].join('');
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  /* ---- Find the sections ---- */
  function cleanText(node) {
    return node.textContent.replace(/\s+/g, ' ').trim();
  }

  function findSections() {
    var headings = Array.prototype.slice.call(document.querySelectorAll('h2, h3'));
    var lastContainer = null;

    if (headings.length) {
      var lastHeading = headings[headings.length - 1];
      lastContainer = lastHeading.closest('.container') || lastHeading.parentNode;
    }

    headings.forEach(function (heading, i) {
      var next = headings[i + 1] || null;
      var range = document.createRange();
      range.setStartAfter(heading);
      if (next) {
        range.setEndBefore(next);
      } else {
        range.setEnd(lastContainer, lastContainer.childNodes.length);
      }
      var hasText = range.toString().trim().length > 0;
      if (!hasText) { return; }

      sections.push({
        title: cleanText(heading),
        next: next,
        container: next ? null : lastContainer,
        score: 0,
        comment: ''
      });
    });

    return lastContainer;
  }

  /* ---- Build one panel ---- */
  function buildPanel(section, onChange) {
    var panel = document.createElement('div');
    panel.className = 'rc-panel';

    var title = document.createElement('p');
    title.className = 'rc-title';
    title.textContent = 'Rate and comment: ' + section.title;
    panel.appendChild(title);

    var scores = document.createElement('div');
    scores.className = 'rc-scores';
    scores.setAttribute('role', 'group');
    scores.setAttribute('aria-label', 'Score for ' + section.title + ', out of ' + MAX_SCORE);

    var buttons = [];
    for (var n = 1; n <= MAX_SCORE; n++) {
      (function (value) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'rc-score';
        b.textContent = String(value);
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', value + ' out of ' + MAX_SCORE);
        b.addEventListener('click', function () {
          section.score = (section.score === value) ? 0 : value;
          buttons.forEach(function (other, idx) {
            other.setAttribute('aria-pressed', String(section.score === idx + 1));
          });
          onChange();
        });
        buttons.push(b);
        scores.appendChild(b);
      })(n);
    }
    panel.appendChild(scores);

    var box = document.createElement('textarea');
    box.className = 'rc-comment';
    box.setAttribute('aria-label', 'Comment on ' + section.title);
    box.addEventListener('input', function () {
      section.comment = box.value;
    });
    panel.appendChild(box);

    return panel;
  }

  /* ---- Build the report text (used by both Email and Save) ---- */
  function buildReport() {
    var lines = [];
    lines.push(document.title + ': Rate and Comment');
    lines.push('Date: ' + new Date().toLocaleDateString('en-AU', {
      day: 'numeric', month: 'long', year: 'numeric'
    }));
    lines.push('');
    sections.forEach(function (s, i) {
      lines.push((i + 1) + '. ' + s.title);
      lines.push('Score: ' + (s.score ? s.score + ' out of ' + MAX_SCORE : 'Not scored'));
      lines.push('Comment: ' + (s.comment.trim() ? s.comment.trim() : 'No comment'));
      lines.push('');
    });
    return lines.join('\n');
  }

  /* ---- Final panel with Email and Save ---- */
  function buildFinalPanel(statusSetter) {
    var panel = document.createElement('div');
    panel.className = 'rc-panel';

    var count = document.createElement('p');
    count.className = 'rc-count';
    panel.appendChild(count);

    var actions = document.createElement('div');
    actions.className = 'rc-actions';

    var emailButton = document.createElement('button');
    emailButton.type = 'button';
    emailButton.className = 'rc-action';
    emailButton.textContent = 'Email';

    var saveButton = document.createElement('button');
    saveButton.type = 'button';
    saveButton.className = 'rc-action';
    saveButton.textContent = 'Save';

    actions.appendChild(emailButton);
    actions.appendChild(saveButton);
    panel.appendChild(actions);

    var status = document.createElement('p');
    status.className = 'rc-status';
    status.setAttribute('role', 'status');
    panel.appendChild(status);

    emailButton.addEventListener('click', function () {
      var subject = document.title + ': Rate and Comment';
      var body = buildReport().replace(/\n/g, '\r\n');
      window.location.href = 'mailto:' + EMAIL_TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      status.textContent = 'Your email app should open with everything filled in.';
    });

    saveButton.addEventListener('click', function () {
      var blob = new Blob([buildReport()], { type: 'text/plain;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = FILE_NAME;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      status.textContent = 'Saved as ' + FILE_NAME + '.';
    });

    function updateCount() {
      var scored = sections.filter(function (s) { return s.score > 0; }).length;
      count.textContent = scored + ' of ' + sections.length + ' sections scored';
    }
    updateCount();

    return { element: panel, update: updateCount };
  }

  /* ---- Start ---- */
  function init() {
    addStyles();
    var lastContainer = findSections();
    if (!sections.length) { return; }

    var finalPanel = null;
    function onChange() {
      if (finalPanel) { finalPanel.update(); }
    }

    // Build every panel first, then place them.
    var panels = sections.map(function (s) { return buildPanel(s, onChange); });

    sections.forEach(function (s, i) {
      if (s.next) {
        s.next.parentNode.insertBefore(panels[i], s.next);
      } else {
        s.container.appendChild(panels[i]);
      }
    });

    finalPanel = buildFinalPanel();
    lastContainer.appendChild(finalPanel.element);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
