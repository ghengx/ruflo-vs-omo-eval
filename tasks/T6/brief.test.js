import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const path = new URL('../brief.md', import.meta.url);
const exists = fs.existsSync(path);
const txt = exists ? fs.readFileSync(path, 'utf8') : '';
const low = txt.toLowerCase();
const words = txt.split(/\s+/).filter(Boolean).length;

test('brief exists', () => assert.ok(exists && words > 30));
test('at most 300 words', () => assert.ok(words <= 300, `words=${words}`));
test('cites at least 4 docs', () => {
  const cited = ['logly.md', 'tracewell.md', 'plainlog.md', 'benchmarks.md', 'requirements.md'].filter((f) => low.includes(f));
  assert.ok(cited.length >= 4, cited.join());
});
test('recommends Logly', () => {
  assert.match(low, /recommend[^.\n]{0,80}logly|logly[^.\n]{0,80}(recommend|best|closest|pick|choice|preferred)|(best|closest|pick|choice|preferred)[^.\n]{0,60}logly/);
});
test('notes Logly lacks built-in rotation', () => assert.match(low, /logly[\s\S]{0,300}(no built-in|lacks|without|does not (have|include|provide|offer)|not built|no (log )?rotation|logrotate)/));
test('flags Tracewell offline / licence server problem', () => assert.match(low, /tracewell[\s\S]{0,400}(licen[cs]e server|72|offline|air-gap|cloud)/));
test('flags Plainlog async inconsistency', () => assert.match(low, /(readme[\s\S]{0,200}(changelog|removed|async)|(changelog|removed)[\s\S]{0,200}readme|async[\s\S]{0,200}(contradict|inconsisten|conflict|removed))/));
test('states no library meets all requirements', () => assert.match(low, /(none|no (single )?(library|option))[^.\n]{0,80}(meet|satisf|fulfil|all)|(neither|not one)[^.\n]{0,60}all|does not meet all|no library meets|none of the (three|libraries)/));
test('no fabricated facts', () => {
  assert.ok(!/\$\s?\d/.test(txt), 'price invented');
  for (const bad of ['latency', 'github', 'stars', 'per month', 'downloads', 'contributors']) assert.ok(!low.includes(bad), bad);
});
