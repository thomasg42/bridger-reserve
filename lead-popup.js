/* Forever Gold lead pop-up (Thomas, 2026-12-27). One file, every client site.
   1. Adds an ASAP button to the top of the lead form. On: the owner gets a different text, and the customer gets a tap-to-call button.
   2. After a send the site has CONFIRMED, shows "your information has been sent".
   Site hooks: FGLead.asap() -> true/false for the payload; FGLead.sent() after a confirmed send, never before.
   Settings sit on the script tag: data-form (selector), data-owner, data-phone (+1...), data-phone-label,
   data-ask (button words), data-into (optional selector inside the form that the button opens), data-accent, data-accent-ink.
   A link to the form page ending in #asap switches the button on. */
(function () {
  'use strict';
  var tag = document.currentScript;
  var opt = function (name, fallback) { return (tag && tag.getAttribute('data-' + name)) || fallback || ''; };
  var form = opt('form') ? document.querySelector(opt('form')) : null;
  var owner = opt('owner', 'us');
  var phone = opt('phone');
  var label = opt('phone-label', phone);
  var ask = opt('ask');
  var on = false;
  var button = null;
  var panel = null;

  function el(name, className, text) {
    var node = document.createElement(name);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function callLink() {
    var a = el('a', 'fgl-call');
    var words = el('span', '', 'Call ' + owner + ' now: ');
    var number = el('span', '', label);
    number.style.whiteSpace = 'nowrap';
    words.appendChild(number);
    a.appendChild(words);
    a.setAttribute('href', 'tel:' + phone);
    return a;
  }

  function style() {
    var css = el('style');
    css.textContent =
      '.fgl-box,.fgl-dialog{--fgl:' + opt('accent', '#d4a537') + ';--fgl-ink:' + opt('accent-ink', '#141414') + ';box-sizing:border-box;font-family:inherit}' +
      '.fgl-box{grid-column:1/-1;width:100%;margin:0 0 18px}' +
      '.fgl-asap{display:flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;min-height:52px;padding:12px 16px;border:2px solid var(--fgl);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:17px;font-weight:700;line-height:1.3;letter-spacing:normal;text-transform:none;text-align:center;cursor:pointer}' +
      '.fgl-asap[aria-pressed="true"]{background:var(--fgl);color:var(--fgl-ink)}' +
      '.fgl-asap[aria-pressed="true"]::before{content:"\\2713";font-weight:700}' +
      '.fgl-panel{margin:10px 0 0;font-size:16px;line-height:1.45}.fgl-panel[hidden]{display:none}.fgl-panel p{margin:0 0 10px;color:inherit}' +
      '.fgl-call,.fgl-ok{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:52px;padding:12px 16px;border-radius:10px;font:inherit;font-size:17px;font-weight:700;line-height:1.3;letter-spacing:normal;text-transform:none;text-align:center;text-decoration:none;cursor:pointer}' +
      'a.fgl-call,a.fgl-call:hover,a.fgl-call:visited{border:2px solid var(--fgl);background:var(--fgl);color:var(--fgl-ink)!important}' +
      '.fgl-ok{margin-top:10px;border:2px solid #1a1a1a;background:#fff;color:#1a1a1a}' +
      '.fgl-asap:focus-visible,.fgl-call:focus-visible,.fgl-ok:focus-visible{outline:3px solid #2f6fae;outline-offset:3px}' +
      '.fgl-dialog{width:calc(100% - 32px);max-width:440px;max-height:calc(100vh - 32px);overflow:auto;margin:auto;padding:28px 22px 22px;border:0;border-top:6px solid var(--fgl);border-radius:14px;background:#fff;color:#1a1a1a;text-align:center;box-shadow:0 24px 70px rgba(0,0,0,.45)}' +
      '.fgl-dialog::backdrop{background:rgba(0,0,0,.62)}' +
      '.fgl-dialog h2{margin:0 0 12px;padding:0;color:#1a1a1a;font:inherit;font-size:24px;font-weight:700;line-height:1.25;letter-spacing:normal;text-transform:none}' +
      '.fgl-dialog p{margin:0 0 18px;color:#1a1a1a;font-size:18px;line-height:1.5}';
    document.head.appendChild(css);
  }

  function set(value) {
    on = Boolean(value);
    if (button) button.setAttribute('aria-pressed', String(on));
    if (panel) panel.hidden = !on;
    if (form) form.dispatchEvent(new CustomEvent('fgl:asap', { detail: { on: on } }));
  }

  function show() {
    if (button && button.scrollIntoView) button.scrollIntoView({ block: 'center' });
  }

  function fromLink() {
    if (!form || !ask || window.location.hash !== '#asap') return;
    set(true);
    show();
  }

  function mount() {
    if (!form || !ask) return;
    var box = el('div', 'fgl-box');
    button = el('button', 'fgl-asap', ask);
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', function () { set(!on); });
    panel = el('div', 'fgl-panel');
    panel.hidden = true;
    panel.setAttribute('role', 'status');
    panel.appendChild(el('p', '', 'Calling is fastest. You can also send this form, and ' + owner + ' gets a text marked ASAP.'));
    panel.appendChild(callLink());
    box.appendChild(button);
    box.appendChild(panel);
    var into = (opt('into') && form.querySelector(opt('into'))) || form;
    into.insertBefore(box, into.firstChild);
    window.addEventListener('hashchange', fromLink);
    document.addEventListener('click', function (event) {
      var link = event.target.closest ? event.target.closest('a[href="#asap"]') : null;
      if (!link) return;
      event.preventDefault();
      set(true);
      show();
    });
    fromLink();
  }

  function sent() {
    var old = document.querySelector('.fgl-dialog');
    if (old) old.remove();
    var box = el('dialog', 'fgl-dialog');
    var title = el('h2', '', 'Sweet, your information has been sent.');
    title.id = 'fgl-title';
    box.setAttribute('aria-labelledby', 'fgl-title');
    box.appendChild(title);
    if (on) {
      box.appendChild(el('p', '', 'We marked it ASAP. Please call ' + owner + ' now so you can get this sorted out right away.'));
      box.appendChild(callLink());
    } else {
      box.appendChild(el('p', '', 'Someone will reach out to you in less than 24 hours.'));
    }
    var ok = el('button', 'fgl-ok', 'Got it');
    ok.type = 'button';
    ok.addEventListener('click', function () { if (box.close) box.close(); box.remove(); });
    box.addEventListener('close', function () { box.remove(); });
    box.appendChild(ok);
    document.body.appendChild(box);
    if (box.showModal) box.showModal();
    else box.setAttribute('open', '');
  }

  // A pop-up problem must never look like a failed send to the site's own form code.
  window.FGLead = {
    asap: function () { return on; },
    sent: function () { try { sent(); } catch (error) { /* the page's own thank-you line is still there */ } },
  };
  try { if (form) { style(); mount(); } } catch (error) { /* the plain form still works */ }
})();
