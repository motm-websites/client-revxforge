/* Independent, fire-and-forget copy of form leads to the CRM middleware.
   Runs alongside (never instead of) the existing email lead API call.
   Must never throw, touch the DOM, or affect the form UI. */
(function () {
  'use strict';

  var ENDPOINT = 'https://crm-api.b2botix.ai/api/leads';
  var SITE_ID = 'revxforge';
  var WEBSITE = 'revxforge.com';

  function str(v) {
    return v == null ? '' : String(v).trim();
  }

  function uuid() {
    var c = window.crypto;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
    var b = new Uint8Array(16);
    c.getRandomValues(b);
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    var h = [];
    for (var i = 0; i < 16; i++) h.push((b[i] + 0x100).toString(16).slice(1));
    return h.slice(0, 4).join('') + '-' + h.slice(4, 6).join('') + '-' + h.slice(6, 8).join('') + '-' +
      h.slice(8, 10).join('') + '-' + h.slice(10, 16).join('');
  }

  window.b2xCrmForward = function (fields, extras) {
    try {
      fields = fields || {};
      extras = extras || {};

      var lines = [];
      function add(label, value) {
        value = str(value);
        if (value) lines.push(label + ': ' + value);
      }
      add('Website', WEBSITE);
      add('Form', extras.form);
      add('Page', window.location && window.location.pathname);
      add('Reason for contact', extras.reason);

      var userMessage = str(fields.message);
      var message = lines.join('\n') + (userMessage ? '\n\n' + userMessage : '');

      var body = {
        siteId: SITE_ID,
        submissionId: uuid(),
        name: str(fields.name),
        email: str(fields.email),
        phone: str(fields.phone),
        company: str(fields.company),
        message: message,
        b2x_hp: ''
      };

      var p = fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        keepalive: true,
        credentials: 'omit'
      });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (_) {}
  };
})();
