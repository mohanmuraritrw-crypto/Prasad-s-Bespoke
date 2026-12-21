/* Prasad's Bespoke – lead tracking (added 21 Dec 2026)
 * 1. Every visitor gets a short reference code (e.g. "Ref: K7Q2M") that is added to the
 *    WhatsApp message they send, so the studio can tell which chats came from the website/ads.
 * 2. Each WhatsApp or Call tap is logged (ref code + Google click ID, if the visitor came from an ad)
 *    to the "Website leads (Ira)" sheet. When the studio marks a Ref as a real enquiry, it is sent
 *    back to Google Ads as a "Real WhatsApp enquiry", so Google learns what real customers look like.
 * 3. Taps on Call buttons count as a "Phone call click (website)" conversion.
 * No personal data is collected: only the ref code, Google's click ID, the page and the time. */
(function () {
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSdIa4oIJf7Rdva5wwMPvVhJ-sS006r0YKOB1gUe4Tj3xK702w/formResponse';
  var ENTRY = 'entry.69139633';
  var CALL_CONV = 'AW-18589775354/88v2CI-tk9EdEPrrpaBF';
  var KEY = 'pb_lead', DAY = 864e5;
  var s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { s = {}; }
  var q = new URLSearchParams(location.search), now = Date.now();
  ['gclid', 'gbraid', 'wbraid'].forEach(function (k) { var v = q.get(k); if (v) { s[k] = v; s.t = now; } });
  if (s.t && now - s.t > 90 * DAY) { delete s.gclid; delete s.gbraid; delete s.wbraid; delete s.t; }
  if (!s.ref) {
    var c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = '';
    for (var i = 0; i < 5; i++) r += c.charAt(Math.floor(Math.random() * c.length));
    s.ref = r;
  }
  try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
  window.pbRef = s.ref;

  function withRef(u) {
    try {
      var x = new URL(u, location.href);
      if (!/(^|\.)wa\.me$|whatsapp\.com$/.test(x.hostname)) return u;
      var t = x.searchParams.get('text') || '';
      if (t.indexOf('Ref: ') < 0) t = (t ? t + '\n\n' : '') + 'Ref: ' + s.ref;
      return x.origin + x.pathname + '?text=' + encodeURIComponent(t);
    } catch (e) { return u; }
  }
  var last = 0;
  function log(kind) {
    if (Date.now() - last < 1500) return; last = Date.now();
    var data = [kind, s.ref, s.gclid || '', s.gbraid || '', s.wbraid || '', location.pathname, new Date().toISOString()].join('|');
    try {
      var body = new URLSearchParams(); body.append(ENTRY, data);
      if (!(navigator.sendBeacon && navigator.sendBeacon(FORM, body))) {
        fetch(FORM, {method: 'POST', mode: 'no-cors', body: body, keepalive: true});
      }
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (/wa\.me\/|whatsapp\.com\//.test(h)) { a.href = withRef(a.href); log('WA'); }
    else if (/^tel:/i.test(h)) {
      log('CALL');
      if (typeof gtag === 'function') gtag('event', 'conversion', {'send_to': CALL_CONV, 'transport_type': 'beacon'});
    }
  }, true);
  var _open = window.open;
  window.open = function (u) {
    try { if (/wa\.me\/|whatsapp\.com\//.test(String(u))) { arguments[0] = withRef(String(u)); log('WA'); } } catch (e) {}
    return _open.apply(window, arguments);
  };
})();
