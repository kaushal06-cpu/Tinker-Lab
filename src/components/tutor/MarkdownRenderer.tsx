import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  cleanReadableText,
  FRAC_END,
  FRAC_MID,
  FRAC_START,
  SUB_END,
  SUB_START,
  SUP_END,
  SUP_START,
} from '../../utils/tutorFormat';

const MATH_TOKEN_RE = new RegExp(
  `(${FRAC_START}[^${FRAC_END}]*${FRAC_END}|${SUP_START}[^${SUP_END}]*${SUP_END}|${SUB_START}[^${SUB_END}]*${SUB_END})`,
  'g'
);

export function renderMathFragments(text: string, keySeed = 'm'): React.ReactNode {
  if (
    !text.includes(FRAC_START) &&
    !text.includes(SUP_START) &&
    !text.includes(SUB_START)
  ) {
    return text;
  }
  const tokens = text.split(MATH_TOKEN_RE);
  return tokens.map((tok, idx) => {
    if (tok.startsWith(FRAC_START) && tok.endsWith(FRAC_END)) {
      const inner = tok.slice(1, -1);
      const midIdx = inner.indexOf(FRAC_MID);
      const num = midIdx >= 0 ? inner.slice(0, midIdx) : inner;
      const den = midIdx >= 0 ? inner.slice(midIdx + 1) : '';
      return (
        <span
          key={`${keySeed}-f-${idx}`}
          className="inline-flex flex-col items-center align-middle mx-1 leading-[1.1] text-[0.9em]"
        >
          <span className="px-1.5 pb-[2px] border-b border-current/75">
            {renderMathFragments(num, `${keySeed}-n-${idx}`)}
          </span>
          <span className="px-1.5 pt-[2px]">
            {renderMathFragments(den, `${keySeed}-d-${idx}`)}
          </span>
        </span>
      );
    }
    if (tok.startsWith(SUP_START) && tok.endsWith(SUP_END)) {
      return (
        <sup
          key={`${keySeed}-sup-${idx}`}
          className="text-[0.74em] font-semibold align-super leading-none ml-[0.5px]"
        >
          {tok.slice(1, -1)}
        </sup>
      );
    }
    if (tok.startsWith(SUB_START) && tok.endsWith(SUB_END)) {
      return (
        <sub
          key={`${keySeed}-sub-${idx}`}
          className="text-[0.74em] font-medium align-sub leading-none ml-[0.5px]"
        >
          {tok.slice(1, -1)}
        </sub>
      );
    }
    return <React.Fragment key={`${keySeed}-t-${idx}`}>{tok}</React.Fragment>;
  });
}

export function renderInlineTokens(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={i} className="font-bold text-[var(--ink)]">
          {renderMathFragments(part.slice(2, -2), `b-${i}`)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded border border-[var(--ln)] bg-[var(--bg)] font-mono-num text-[0.88em] text-[var(--ac)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={i} className="italic">
          {renderMathFragments(part.slice(1, -1), `em-${i}`)}
        </em>
      );
    }
    return <React.Fragment key={i}>{renderMathFragments(part, `p-${i}`)}</React.Fragment>;
  });
}

const CodeFenceBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard failures in restricted frames
    }
  };

  return (
    <div className="my-2 rounded-lg border border-[var(--ln)] bg-[#0f172a] text-[#f8fafc] overflow-hidden">
      <div className="px-3 py-1.5 bg-[#1e293b] border-b border-white/10 flex items-center justify-between text-[11px] font-mono-num text-slate-300">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopyCode}
          className="inline-flex items-center gap-1 text-slate-200 hover:text-white cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="p-3 text-xs font-mono-num overflow-x-auto leading-relaxed whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

export const MarkdownBlockRenderer: React.FC<{ text: string; streaming?: boolean }> = ({
  text,
  streaming,
}) => {
  const cleaned = cleanReadableText(text);
  const segments = cleaned.split(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g);

  const renderProseChunk = (chunk: string, keyPrefix: string) => {
    const lines = chunk.split('\n');
    const nodes: React.ReactNode[] = [];
    let idx = 0;

    while (idx < lines.length) {
      const line = lines[idx].trim();
      if (!line) {
        nodes.push(<div key={`${keyPrefix}-sp-${idx}`} className="h-1" />);
        idx++;
        continue;
      }

      if (/^[-*_]{3,}$/.test(line)) {
        nodes.push(<hr key={`${keyPrefix}-hr-${idx}`} className="my-2 border-[var(--ln)]/65" />);
        idx++;
        continue;
      }

      const eqMatch = line.match(/^@@EQ@@(.*)@@\/EQ@@$/);
      const unwrappedLine =
        line.startsWith('`') && line.endsWith('`') && !line.slice(1, -1).includes('`')
          ? line.slice(1, -1).trim()
          : line;
      const isStandaloneMathLine =
        !eqMatch &&
        unwrappedLine.length >= 5 &&
        unwrappedLine.length <= 140 &&
        /^[A-Za-z0-9(√Δπθ][A-Za-z0-9\s().,+\-×÷±√½⅓¼²³⁰¹⁴⁵⁶⁷⁸⁹·≈≤≥=/\uFFF0-\uFFF6]+$/.test(
          unwrappedLine
        ) &&
        /[=≈]/.test(unwrappedLine) &&
        /[×÷±√½²³⁰¹⁴⁵⁶⁷⁸⁹≈+\-()\uFFF0\uFFF3]/.test(unwrappedLine) &&
        !/[{};]|\b(const|let|var|return|function|def|print|if|for|while|import|http)\b/.test(
          unwrappedLine
        );

      if (eqMatch || isStandaloneMathLine) {
        const expr = eqMatch ? eqMatch[1].trim() : unwrappedLine;
        nodes.push(
          <div
            key={`${keyPrefix}-eq-${idx}`}
            className="my-2 px-3.5 py-2 rounded-xl border border-[var(--ln)]/80 bg-[var(--bg)]/85 text-center text-[14px] font-medium text-[var(--ink)] tracking-[0.01em] overflow-x-auto"
          >
            {renderInlineTokens(expr)}
          </div>
        );
        idx++;
        continue;
      }

      if (line.startsWith('|') && line.includes('|', 1)) {
        const tableLines: string[] = [];
        while (idx < lines.length && lines[idx].trim().startsWith('|')) {
          tableLines.push(lines[idx].trim());
          idx++;
        }
        const rows = tableLines
          .filter((r) => !/^\|[\s:-]+\|/.test(r))
          .map((r) =>
            r
              .split('|')
              .slice(1, -1)
              .map((cell) => cell.trim())
          );
        if (rows.length > 0) {
          const [head, ...body] = rows;
          nodes.push(
            <div
              key={`${keyPrefix}-tbl-${idx}`}
              className="overflow-x-auto my-2 rounded-lg border border-[var(--ln)]"
            >
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-[var(--bg)] border-b border-[var(--ln)] font-semibold text-[var(--ink)]">
                  <tr>
                    {head.map((h, ci) => (
                      <th key={ci} className="px-2.5 py-1.5">
                        {renderInlineTokens(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ln)]/60">
                  {body.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci} className="px-2.5 py-1.5 text-[var(--ink)]">
                          {renderInlineTokens(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
          continue;
        }
      }

      const numMatch = line.match(/^(\d+)\.\s+(.*)$/);
      if (numMatch) {
        nodes.push(
          <div key={`${keyPrefix}-num-${idx}`} className="flex items-start gap-2.5 pl-0.5 py-0.5">
            <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 rounded-md bg-[var(--sf-muted)] text-[var(--ac)] shrink-0 mt-0.5">
              {numMatch[1]}
            </span>
            <span className="flex-1">{renderInlineTokens(numMatch[2])}</span>
          </div>
        );
        idx++;
        continue;
      }

      const bulMatch = line.match(/^[-*•]\s+(.*)$/);
      if (bulMatch) {
        nodes.push(
          <div key={`${keyPrefix}-bul-${idx}`} className="flex items-start gap-2 pl-1">
            <span className="text-[var(--ac)] font-bold mt-0.5 shrink-0">•</span>
            <span className="flex-1">{renderInlineTokens(bulMatch[1])}</span>
          </div>
        );
        idx++;
        continue;
      }

      const quoteMatch = line.match(/^>\s+(.*)$/);
      if (quoteMatch) {
        nodes.push(
          <blockquote
            key={`${keyPrefix}-qt-${idx}`}
            className="my-1.5 px-3.5 py-2 rounded-r-xl border-l-3 border-[var(--ac)] bg-[var(--ac)]/6 text-[var(--ink)]"
          >
            {renderInlineTokens(quoteMatch[1])}
          </blockquote>
        );
        idx++;
        continue;
      }

      const headMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (headMatch) {
        const level = headMatch[1].length;
        nodes.push(
          <div
            key={`${keyPrefix}-hd-${idx}`}
            className={`font-display font-bold text-[var(--ink)] pt-2 pb-0.5 ${
              level <= 2 ? 'text-[15px]' : level === 3 ? 'text-[14px]' : 'text-[13.5px]'
            }`}
          >
            {renderInlineTokens(headMatch[2])}
          </div>
        );
        idx++;
        continue;
      }

      nodes.push(<p key={`${keyPrefix}-p-${idx}`}>{renderInlineTokens(line)}</p>);
      idx++;
    }
    return nodes;
  };

  return (
    <div className="space-y-1.5 text-[13.5px] leading-relaxed text-[var(--ink)]">
      {segments.map((seg, idx) => {
        const mod = idx % 3;
        if (mod === 0) {
          return <React.Fragment key={idx}>{renderProseChunk(seg, `seg-${idx}`)}</React.Fragment>;
        }
        if (mod === 1) {
          const lang = seg;
          const code = segments[idx + 1] ?? '';
          return <CodeFenceBlock key={idx} lang={lang} code={code.replace(/\n$/, '')} />;
        }
        return null;
      })}
      {streaming && (
        <span
          aria-hidden="true"
          className="inline-block w-2 h-4 ml-1 align-middle bg-[var(--ac)] animate-pulse rounded-[1px]"
        />
      )}
    </div>
  );
};
