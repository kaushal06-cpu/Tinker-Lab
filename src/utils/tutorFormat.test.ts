import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanReadableText,
  markersToPlainText,
  FRAC_START,
  FRAC_MID,
  FRAC_END,
  SUP_START,
  SUP_END,
  SUB_START,
  SUB_END,
} from './tutorFormat.ts';
import { sanitizeTranscriptOutput } from './audio.ts';

test('cleanReadableText converts Greek letters, operators, fractions, and preserves URLs & inline code', () => {
  const input =
    'Wave speed: $\\lambda \\times f = v$ and $\\Delta E \\approx 10^{-3}\\text{ J}$ (see https://example.com/my_path and `var_name = a^2`).';
  const out = cleanReadableText(input);

  assert.ok(out.includes('λ × f = v'));
  assert.ok(out.includes(`Δ E ≈ 10${SUP_START}-3${SUP_END} J`));
  assert.ok(out.includes('https://example.com/my_path'));
  assert.ok(out.includes('`var_name = a^2`'));
  assert.ok(!out.includes('$'));
  assert.ok(!out.includes('\\lambda'));
  assert.ok(!out.includes('\\times'));
});

test('cleanReadableText handles nested fractions and converts them cleanly to plain speech text', () => {
  const nested = cleanReadableText('$$K = \\frac{\\frac{1}{2} m v^2}{1}$$');
  assert.ok(nested.includes('@@EQ@@'));
  assert.ok(nested.includes(FRAC_START));
  assert.ok(nested.includes(FRAC_MID));
  assert.ok(nested.includes(FRAC_END));

  const spoken = markersToPlainText(cleanReadableText('$\\frac{a_1 + b^2}{c}$'));
  assert.equal(spoken, '(a1 + b²) ÷ (c)');
  assert.ok(!spoken.includes(SUB_START) && !spoken.includes(SUB_END));
});

test('sanitizeTranscriptOutput filters empty markers and preserves real STEM questions', () => {
  assert.equal(sanitizeTranscriptOutput('   '), '');
  assert.equal(sanitizeTranscriptOutput('0:00'), '');
  assert.equal(sanitizeTranscriptOutput('00:01 - 00:05'), '');
  assert.equal(sanitizeTranscriptOutput('[BLANK_AUDIO]'), '');
  assert.equal(sanitizeTranscriptOutput('(background noise)'), '');
  assert.equal(
    sanitizeTranscriptOutput('`What happens when capacitance doubles?`'),
    'What happens when capacitance doubles?'
  );
});
