/**
 * Pure formatting and math typesetting utilities for the AI Study Tutor.
 * Transforms raw LaTeX/Markdown math syntax into clean, human-readable
 * Unicode and structured tokens (stacked fractions, superscripts, subscripts)
 * so students never see raw `\frac`, `\sqrt`, `\pm`, `$`, `^`, `_`, or `###`.
 */

export const FRAC_START = '\uFFF0';
export const FRAC_MID = '\uFFF1';
export const FRAC_END = '\uFFF2';
export const SUP_START = '\uFFF3';
export const SUP_END = '\uFFF4';
export const SUB_START = '\uFFF5';
export const SUB_END = '\uFFF6';

const SUPERSCRIPT_CHAR_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  n: 'ⁿ',
  i: 'ⁱ',
};

function readBalancedGroup(str: string, openIdx: number): { content: string; nextIdx: number } | null {
  if (str[openIdx] !== '{') return null;
  let depth = 0;
  for (let i = openIdx; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { content: str.slice(openIdx + 1, i), nextIdx: i + 1 };
      }
    }
  }
  return null;
}

function replaceCommandWithArg(
  input: string,
  command: string,
  transform: (inner: string) => string
): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input.startsWith(command, i)) {
      let argStart = i + command.length;
      while (argStart < input.length && input[argStart] === ' ') argStart++;
      const grp = readBalancedGroup(input, argStart);
      if (grp) {
        out += transform(replaceCommandWithArg(grp.content, command, transform));
        i = grp.nextIdx;
        continue;
      }
    }
    out += input[i];
    i++;
  }
  return out;
}

function replaceFracCommands(input: string): string {
  let out = '';
  let i = 0;
  while (i < input.length) {
    if (input.startsWith('\\frac', i) || input.startsWith('\\dfrac', i) || input.startsWith('\\tfrac', i)) {
      const cmdLen = input.startsWith('\\frac', i) ? 5 : 6;
      let p = i + cmdLen;
      while (p < input.length && input[p] === ' ') p++;
      const numGrp = readBalancedGroup(input, p);
      if (numGrp) {
        let q = numGrp.nextIdx;
        while (q < input.length && input[q] === ' ') q++;
        const denGrp = readBalancedGroup(input, q);
        if (denGrp) {
          const cleanNum = cleanMathChunk(numGrp.content).trim();
          const cleanDen = cleanMathChunk(denGrp.content).trim();
          out += `${FRAC_START}${cleanNum}${FRAC_MID}${cleanDen}${FRAC_END}`;
          i = denGrp.nextIdx;
          continue;
        }
      }
    }
    out += input[i];
    i++;
  }
  return out;
}

function cleanMathChunk(raw: string): string {
  let s = raw;
  s = replaceCommandWithArg(s, '\\text', (x) => x);
  s = replaceCommandWithArg(s, '\\textbf', (x) => x);
  s = replaceCommandWithArg(s, '\\mathbf', (x) => x);
  s = replaceCommandWithArg(s, '\\mathrm', (x) => x);
  s = replaceCommandWithArg(s, '\\mathit', (x) => x);
  s = replaceFracCommands(s);
  s = replaceCommandWithArg(s, '\\sqrt', (x) => {
    const cleaned = cleanMathChunk(x).trim();
    return /^[A-Za-z0-9]+$/.test(cleaned) ? `√${cleaned}` : `√(${cleaned})`;
  });

  s = s
    .replace(/\\left\s*([(|[\]])/g, '$1')
    .replace(/\\right\s*([)|[\]])/g, '$1')
    .replace(/\\left\s*\./g, '')
    .replace(/\\right\s*\./g, '')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\cdot/g, '·')
    .replace(/\\pm/g, '±')
    .replace(/\\mp/g, '∓')
    .replace(/\\neq/g, '≠')
    .replace(/\\approx/g, '≈')
    .replace(/\\equiv/g, '≡')
    .replace(/\\propto/g, '∝')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\rightarrow|\\to/g, '→')
    .replace(/\\leftarrow/g, '←')
    .replace(/\\Rightarrow/g, '⇒')
    .replace(/\\infty/g, '∞')
    .replace(/\\degree|\^\\circ/g, '°')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\Sigma/g, 'Σ')
    .replace(/\\Omega/g, 'Ω')
    .replace(/\\pi/g, 'π')
    .replace(/\\theta/g, 'θ')
    .replace(/\\phi/g, 'φ')
    .replace(/\\omega/g, 'ω')
    .replace(/\\lambda/g, 'λ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\gamma/g, 'γ')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\rho/g, 'ρ')
    .replace(/\\tau/g, 'τ')
    .replace(/\\,/g, ' ')
    .replace(/\\;/g, ' ')
    .replace(/\\:/g, ' ')
    .replace(/\\quad/g, '  ')
    .replace(/\\%/g, '%');

  // Exponents: ^{...} or ^x -> structured superscript markers (rendered as <sup>)
  s = s.replace(/\^\{([^}]+)\}/g, (_m, exp: string) => `${SUP_START}${exp.trim()}${SUP_END}`);
  s = s.replace(/\^(-?[A-Za-z0-9]+)/g, (_m, exp: string) => `${SUP_START}${exp}${SUP_END}`);

  // Subscripts: x_{...} or single-letter/variable x_y -> clean subscript markers (never show "_")
  s = s.replace(/_\{([^}]+)\}/g, (_m, sub: string) => `${SUB_START}${sub.trim()}${SUB_END}`);
  s = s.replace(
    /([A-Za-z])_([A-Za-z0-9]{1,4})\b/g,
    (_m, base: string, sub: string) => `${base}${SUB_START}${sub}${SUB_END}`
  );

  return s;
}

/**
 * Cleans non-code prose/math segments while keeping fenced ```code``` blocks
 * and inline `code` spans untouched.
 */
export function cleanReadableText(raw: string): string {
  // Split by fenced code blocks first so code snippets are never altered
  const fenceParts = raw.split(/(```[\s\S]*?```)/g);
  return fenceParts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // fenced code block untouched
      // Also preserve inline `code` and URLs untouched
      const inlineParts = part.split(/(`[^`]+`|https?:\/\/[^\s)]+)/g);
      return inlineParts
        .map((sub, sIdx) => {
          if (sIdx % 2 === 1) return sub;
          let cleaned = sub
            // Convert $$...$$ display math blocks into explicit marker lines
            .replace(/\$\$([\s\S]*?)\$\$/g, (_m, inner: string) => {
              const innerTrim = inner.trim().replace(/\n+/g, '  ');
              return `\n@@EQ@@${cleanMathChunk(innerTrim)}@@/EQ@@\n`;
            })
            // Strip inline $...$ delimiters while cleaning math inside
            .replace(/\$([^$\n]+?)\$/g, (_m, inner: string) => cleanMathChunk(inner));

          // Also clean any un-delimited LaTeX, carets, or variable subscripts in prose
          cleaned = cleanMathChunk(cleaned);
          return cleaned;
        })
        .join('');
    })
    .join('');
}

/**
 * Strips special internal markers for plain-text speech synthesis or simple previews.
 */
export function markersToPlainText(raw: string): string {
  return raw
    .replace(/@@EQ@@|@@\/EQ@@/g, '')
    .replace(new RegExp(`${FRAC_START}([^${FRAC_MID}]*)${FRAC_MID}([^${FRAC_END}]*)${FRAC_END}`, 'g'), '($1) ÷ ($2)')
    .replace(new RegExp(`${SUP_START}([^${SUP_END}]*)${SUP_END}`, 'g'), (_m, exp: string) =>
      [...exp].map((ch) => SUPERSCRIPT_CHAR_MAP[ch] ?? ch).join('')
    )
    .replace(new RegExp(`${SUB_START}([^${SUB_END}]*)${SUB_END}`, 'g'), '$1');
}
