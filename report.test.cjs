const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const assert = require('node:assert/strict');
const { test } = require('node:test');

// Emulate the n8n Code node's lookup helper using local data only.
const run = new Function('$', readFileSync(join(__dirname, 'report.html'), 'utf8'));
function render(review) {
  const inputs = {
    'code summary through ai': review,
    'Extract Commit Info': { repoName: 'Example & Co', pusher: 'Pat' },
    regex: { regexHits: [] },
  };
  return run(name => ({ first: () => ({ json: inputs[name] }) }))[0].json.reportHtml;
}

test('renders a summary when the review returns a scalar and malformed finding lists', () => {
  const html = render({
    quality: { improvements: 'Use clear labels' },
    bugs: { bugs: 'invalid format' },
    security: { findings: [null] },
  });
  assert.match(html, /Use clear labels/);
  assert.match(html, /Bug review output unavailable/);
  assert.match(html, /Security review output unavailable/);
  assert.match(html, /Example &amp; Co/);
});

test('preserves properly structured findings and empty sections', () => {
  const html = render({ bugs: { bugs: [{ severity: 0, issue: 'Check total', location: 'invoice.js' }] } });
  assert.match(html, /Check total/);
  assert.match(html, /invoice\.js/);
  assert.match(html, /No security findings/);
});
