import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { SIM_BY_ID } from '../data/simsRegistry.ts';
import { buildLabReportMarkdown, buildNotesExportText } from './reportExport.ts';

function readText(relPath: string): string {
  return fs.readFileSync(path.resolve(process.cwd(), relPath), 'utf8');
}

function walkFiles(dirRel: string, extFilter: (name: string) => boolean): string[] {
  const root = path.resolve(process.cwd(), dirRel);
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (extFilter(entry.name)) out.push(full);
    }
  };
  walk(root);
  return out;
}

test('HTML entry point and global CSS satisfy accessibility baselines', () => {
  const html = readText('index.html');
  assert.match(html, /<html\s+lang="en"/i);
  assert.match(html, /<title>Tinker Lab/);
  assert.doesNotMatch(html, /maximum-scale\s*=\s*1|user-scalable\s*=\s*no/i);

  const css = readText('src/index.css');
  assert.ok(css.includes(':focus-visible'), 'CSS must define visible keyboard focus rings');
  assert.ok(css.includes('prefers-reduced-motion: reduce'), 'CSS must honor reduced motion preference');
});

test('App shell exposes skip-to-main link, main landmark, nav labels, and live regions', () => {
  const app = readText('src/App.tsx');
  assert.ok(app.includes('href="#main-content"'), 'App must provide a skip-to-main link');
  assert.ok(app.includes('<main id="main-content"'), 'App must provide a <main id="main-content"> landmark');
  assert.ok(app.includes('aria-live="polite"'), 'App must announce toast/live status politely');

  const header = readText('src/components/Header.tsx');
  assert.ok(header.includes('aria-label="Main navigation"'), 'Header must expose nav landmark label');
  assert.ok(header.includes('aria-current='), 'Navigation buttons must mark active page with aria-current');
});

test('All client files avoid unsafe DOM/HTML patterns, client secrets, and committed .env files', () => {
  const srcFiles = walkFiles('src', (name) => (name.endsWith('.ts') || name.endsWith('.tsx')) && !name.endsWith('.test.ts'));
  for (const file of srcFiles) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(content.includes('dangerouslySetInnerHTML'), false, `Disallowed raw HTML injection in ${file}`);
    assert.equal(/\bwindow\.(alert|open)\(/.test(content), false, `Disallowed blocking dialog/popup in ${file}`);
    assert.equal(content.includes('@google/genai'), false, `Server SDK leaked to client bundle in ${file}`);
    assert.equal(
      /GEMINI_API_KEY|VITE_[A-Z0-9_]*(KEY|TOKEN|SECRET)/.test(content),
      false,
      `Secret identifier leaked to client source in ${file}`
    );
    assert.equal(/@ts-ignore|@ts-nocheck|eslint-disable/.test(content), false, `Lint/type suppression in ${file}`);

    if (file.endsWith('.tsx')) {
      const imgs = content.match(/<img\b[\s\S]*?>/g) ?? [];
      for (const img of imgs) {
        assert.ok(/\balt=/.test(img), `Image tag missing alt attribute in ${file}`);
      }
    }
  }
  assert.equal(fs.existsSync(path.resolve(process.cwd(), '.env')), false, 'Real .env file must never be committed');
});

test('Circular motion orbits continuously while idle before Cut the string and draws visible ball positions', () => {
  const circ = SIM_BY_ID['circ'];
  assert.ok(circ, 'Circular motion simulation must exist');
  assert.equal(circ.idleAnim, true, 'Circular motion must declare idleAnim: true');

  const vals = { m: 2, r: 2, v: 4 };
  const calc = circ.calc(vals);
  const recordedArcs0: Array<[number, number]> = [];
  const recordedArcs1: Array<[number, number]> = [];

  const makeMockCtx = (arcsOut: Array<[number, number]>) =>
    ({
      strokeStyle: '',
      fillStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      scale() {},
      setLineDash() {},
      beginPath() {},
      closePath() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      fill() {},
      strokeRect() {},
      fillRect() {},
      clearRect() {},
      fillText() {},
      measureText(t: string) {
        return { width: t.length * 7 };
      },
      arc(cx: number, cy: number, r: number) {
        if (r > 7.5 && r < 40) arcsOut.push([Math.round(cx), Math.round(cy)]);
      },
    }) as unknown as CanvasRenderingContext2D;

  const baseCtx = {
    t0: null,
    el: 0,
    dur: 3.5,
    runClock: 0,
    p: 0,
    active: false,
    done: false,
    rm: false,
    ink: '#0F172A',
    mu: '#475569',
    ac: '#1D4ED8',
    am: '#B45309',
    gr: '#DCE4EE',
    sf: '#FFFFFF',
    ok: '#047857',
    no: '#DC2626',
    ln: '#D8E0EB',
  };

  circ.draw(makeMockCtx(recordedArcs0), vals, calc, { ...baseCtx, clock: 0 });
  circ.draw(makeMockCtx(recordedArcs1), vals, calc, { ...baseCtx, clock: 1.4 });

  assert.ok(recordedArcs0.length > 0 && recordedArcs1.length > 0);
  const [x0, y0] = recordedArcs0[0];
  const [x1, y1] = recordedArcs1[0];
  assert.notDeepEqual([x0, y0], [x1, y1], 'Ball position must move smoothly around circle while idle');
  assert.ok(x0 > 0 && x0 < 640 && y0 > 0 && y0 < 340);
  assert.ok(x1 > 0 && x1 < 640 && y1 > 0 && y1 < 340);
});

test('Report export helpers generate structured Markdown and notes cleanly', () => {
  const circ = SIM_BY_ID['circ'];
  const vals = { m: 2, r: 2, v: 7 };
  const calc = circ.calc(vals);
  const md = buildLabReportMarkdown({
    sim: circ,
    vals,
    calc,
    formulaStr: circ.formula!(vals, calc),
    userNote: 'Tension scales squarely with speed.',
    snapA: {
      label: 'A',
      vars: { 'Ball mass': '2 kg', 'String length': '2 m', Speed: '4 m/s' },
      readouts: [['String tension', '16.0 N']],
    },
    snapB: null,
    timestamp: '2026-12-10',
  });
  assert.ok(md.includes('# Tinker Lab Report — Circular motion'));
  assert.ok(md.includes('Achieved ✓'));
  assert.ok(md.includes('Snapshot A/B Experiment Comparison'));
  assert.ok(md.includes('Tension scales squarely with speed.'));

  const notesTxt = buildNotesExportText([circ], { circ: 'Watched tangent release.' }, '2026-12-10');
  assert.ok(notesTxt.includes('Watched tangent release.'));
});
