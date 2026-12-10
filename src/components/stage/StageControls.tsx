import React from 'react';
import type { SimDef } from '../../types/sim';
import { f } from '../../utils/canvasHelpers';

const LOGIC_GATES = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR', 'XNOR'];

interface StageControlsProps {
  sim: SimDef;
  vals: Record<string, any>;
  mainLabel: string;
  mainValue: number;
  mainUnit: string;
  readouts: Array<[string, string | number]>;
  onChangeVar: (key: string, val: number) => void;
  onCommitVar: (key: string, val: number) => void;
  onChangeChk: (key: string, checked: boolean) => void;
  onSelectAllChk: (selectAll: boolean) => void;
  onSelectGate: (gateIdx: number) => void;
  onChangeTxt: (text: string) => void;
  onApplyPreset: (mode: 'low' | 'mid' | 'peak') => void;
  onReset: () => void;
}

export const StageControls: React.FC<StageControlsProps> = ({
  sim,
  vals,
  mainLabel,
  mainValue,
  mainUnit,
  readouts,
  onChangeVar,
  onCommitVar,
  onChangeChk,
  onSelectAllChk,
  onSelectGate,
  onChangeTxt,
  onApplyPreset,
  onReset,
}) => {
  const isMultiSelectChk = Boolean(sim.chk && (Array.isArray(vals.sel) || Array.isArray(sim.init?.sel)));
  const selectedKeysCount = sim.chk
    ? Object.keys(sim.chk).filter((key) =>
        isMultiSelectChk ? Array.isArray(vals.sel) && vals.sel.includes(key) : Boolean(vals[key])
      ).length
    : 0;
  const totalChkCount = sim.chk ? Object.keys(sim.chk).length : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-7 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--mu)]">Parameters</h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {sim.vars.length > 0 && (
              <div className="flex items-center rounded-md border border-[var(--ln)] bg-[var(--bg)] p-0.5 text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => onApplyPreset('low')}
                  title="Jump all parameters to minimum bounds"
                  className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                >
                  Min
                </button>
                <button
                  type="button"
                  onClick={onReset}
                  title="Restore standard experiment preset"
                  className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                >
                  Default
                </button>
                <button
                  type="button"
                  onClick={() => onApplyPreset('peak')}
                  title="Push all parameters to peak maximums"
                  className="px-2 py-0.5 rounded text-[var(--mu)] hover:text-[var(--ink)] hover:bg-[var(--sf)] cursor-pointer"
                >
                  Peak
                </button>
              </div>
            )}
            {sim.lab && <span className="text-xs font-semibold text-[var(--ac)]">{sim.lab(vals)}</span>}
          </div>
        </div>

        {sim.id === 'gate' && (
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">
              Select Any Logic Gate
            </div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Logic gate selector">
              {LOGIC_GATES.map((gName, idx) => {
                const active = (vals.g || 0) === idx;
                return (
                  <button
                    key={gName}
                    type="button"
                    aria-pressed={active}
                    data-testid={`gate-btn-${gName}`}
                    onClick={() => onSelectGate(idx)}
                    className={`px-3 py-1.5 rounded-md border text-xs font-mono-num font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--sf)] border-[var(--ink)] shadow-xs'
                        : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--ln)] hover:border-[var(--ac)]'
                    }`}
                  >
                    {gName}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {sim.vars.map(([key, label, min, max, step, , unit]) => {
          const val = Number(vals[key] ?? min);
          return (
            <div key={key} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <label htmlFor={`var-${sim.id}-${key}`} className="font-semibold text-[var(--ink)]">
                  {label}
                </label>
                <span className="font-mono-num font-bold text-[var(--ac)]">
                  {val}
                  {unit ? ` ${unit}` : ''}
                </span>
              </div>
              <input
                id={`var-${sim.id}-${key}`}
                data-var-key={key}
                type="range"
                min={min}
                max={max}
                step={step}
                value={val}
                aria-valuetext={`${val}${unit ? ' ' + unit : ''}`}
                onChange={(e) => onChangeVar(key, parseFloat(e.target.value))}
                onMouseUp={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                onTouchEnd={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                onKeyUp={(e) => onCommitVar(key, parseFloat((e.target as HTMLInputElement).value))}
                className="lab-slider"
              />
              <div className="flex justify-between text-[11px] font-mono-num text-[var(--mu)]">
                <span>
                  {min}
                  {unit ? ` ${unit}` : ''}
                </span>
                <span>
                  {max}
                  {unit ? ` ${unit}` : ''}
                </span>
              </div>
            </div>
          );
        })}

        {sim.chk && (
          <div className="space-y-2.5 pt-1 border-t border-[var(--ln)]/60">
            {totalChkCount > 1 && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-xs font-bold uppercase tracking-wider text-[var(--mu)]">
                  Options ({selectedKeysCount}/{totalChkCount} selected)
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="chk-select-all"
                    onClick={() => onSelectAllChk(true)}
                    className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--ac)] cursor-pointer"
                  >
                    Select all
                  </button>
                  <button
                    type="button"
                    data-testid="chk-clear-all"
                    onClick={() => onSelectAllChk(false)}
                    className="px-2.5 py-1 text-xs font-semibold rounded border border-[var(--ln)] bg-[var(--bg)] text-[var(--mu)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-2">
              {Object.entries(sim.chk).map(([key, lbl]) => {
                const isChecked = isMultiSelectChk
                  ? Array.isArray(vals.sel) && vals.sel.includes(key)
                  : Boolean(vals[key]);
                return (
                  <label
                    key={key}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink)] cursor-pointer select-none"
                  >
                    <input
                      type="checkbox"
                      data-testid={`chk-${key}`}
                      checked={isChecked}
                      onChange={(e) => onChangeChk(key, e.target.checked)}
                      className="w-4 h-4 accent-[var(--ac)] rounded cursor-pointer"
                    />
                    <span>{lbl}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {sim.txt && (
          <div className="space-y-1.5 pt-1">
            <label htmlFor={`txt-${sim.id}`} className="block text-sm font-semibold text-[var(--ink)]">
              {sim.txt}
            </label>
            <input
              id={`txt-${sim.id}`}
              data-testid={`txt-input-${sim.id}`}
              type="text"
              maxLength={24}
              value={String(vals.text ?? vals.msg ?? '')}
              onChange={(e) => onChangeTxt(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono-num rounded-md border border-[var(--ln)] bg-[var(--bg)] text-[var(--ink)] focus:outline-none focus:border-[var(--ac)]"
            />
          </div>
        )}
      </div>

      <div className="lg:col-span-5 bg-[var(--sf)] border border-[var(--ln)] rounded-xl p-4 flex flex-col justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--mu)] mb-3">Live Readouts</h2>
          <div className="p-3.5 rounded-lg border border-[var(--ln)] bg-[var(--bg)] mb-3">
            <div className="text-xs font-semibold text-[var(--mu)]">{mainLabel}</div>
            <div className="text-2xl sm:text-3xl font-bold font-mono-num text-[var(--ink)] mt-0.5">
              {Number.isFinite(mainValue) ? f(mainValue, Math.abs(mainValue) >= 100 ? 1 : 2) : '∞'}
              {mainUnit && <span className="text-base font-semibold text-[var(--mu)] ml-1.5">{mainUnit}</span>}
            </div>
          </div>

          <div className="divide-y divide-[var(--ln)] border border-[var(--ln)] rounded-lg overflow-hidden">
            {readouts.map(([label, value]) => (
              <div key={label} className="px-3 py-2 flex items-center justify-between gap-2 text-sm bg-[var(--sf)]">
                <span className="text-[var(--mu)]">{label}</span>
                <span className="font-mono-num font-semibold text-[var(--ink)] text-right">{value}</span>
              </div>
            ))}
          </div>
        </div>

        {sim.click && (
          <p className="text-xs text-[var(--mu)]">
            Tip: Click inside the stage—or focus the canvas and press Enter/Space—to interact with this experiment.
          </p>
        )}
      </div>
    </div>
  );
};
