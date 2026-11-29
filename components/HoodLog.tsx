"use client";

import type { HoodLine } from "@lib/hood-log";

const ICON: Record<HoodLine["kind"], string> = {
  ok: "✓",
  warn: "!",
  err: "✗",
  info: "›",
};

export function HoodButton({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      className="hood-btn"
      aria-expanded={open}
      aria-controls="hood"
      onClick={onToggle}
    >
      <span className="hood-ic" aria-hidden="true">
        ⌘
      </span>
      Under the hood
      <span className="chev" aria-hidden="true">
        ▾
      </span>
    </button>
  );
}

export default function HoodLog({
  open,
  stepLabel,
  lines,
}: {
  open: boolean;
  stepLabel: string;
  lines: HoodLine[];
}) {
  if (!open) return null;

  return (
    <div className="hood" id="hood">
      <p className="hood-title">Under the hood · {stepLabel}</p>
      <ol className="hood-log">
        {lines.map((line, index) => (
          <li key={`${line.t}-${index}`}>
            <time>{line.t}</time>
            <span className={`k-${line.kind}`}>{ICON[line.kind]}</span>
            <span>{line.text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
