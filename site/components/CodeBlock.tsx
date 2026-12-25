// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo } from "react";
import { CopyButton, cx } from "../../src";

interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  maxHeight?: number | string;
  className?: string;
}

/** 轻量无依赖语法高亮，严格适配亮/暗主题 semantic token */
function highlightLine(line: string): Array<{ text: string; cls?: string }> {
  const tokens: Array<{ text: string; cls?: string }> = [];
  const regex =
    /(\/\/.*$|\/\*.*?\*\/|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b(?:import|export|from|const|let|return|function|type|interface|default|true|false|null|undefined|new|async|await)\b|<\/?[A-Z][A-Za-z0-9]*|<\/?[a-z][a-z0-9-]*|\b\d+(?:\.\d+)?\b)/g;

  let last = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(line)) !== null) {
    if (match.index > last) {
      tokens.push({ text: line.slice(last, match.index) });
    }
    const raw = match[0];
    let cls: string | undefined;
    if (raw.startsWith("//") || raw.startsWith("/*")) {
      cls = "text-ink3 italic";
    } else if (raw.startsWith('"') || raw.startsWith("'") || raw.startsWith("`")) {
      cls = "text-good";
    } else if (/^<\/?[A-Z]/.test(raw)) {
      cls = "text-accent";
    } else if (/^<\/?[a-z]/.test(raw)) {
      cls = "text-info";
    } else if (/^\d/.test(raw)) {
      cls = "text-warn";
    } else {
      cls = "text-info font-medium";
    }
    tokens.push({ text: raw, cls });
    last = regex.lastIndex;
  }
  if (last < line.length) {
    tokens.push({ text: line.slice(last) });
  }
  return tokens;
}

export function CodeBlock({
  code,
  language = "tsx",
  title,
  maxHeight = 420,
  className,
}: CodeBlockProps) {
  const lines = useMemo(() => code.trimEnd().split("\n"), [code]);

  return (
    <div className={cx("code-surface overflow-hidden rounded-[14px]", className)}>
      <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="h-2 w-2 rounded-full bg-accent-fill/75" />
          <span className="truncate font-mono text-[11px] font-medium text-ink2">
            {title ?? language}
          </span>
        </div>
        <CopyButton text={code} size="iconXs" label="复制代码" copiedLabel="已复制" />
      </div>
      <div
        className="code-scroll overflow-auto p-4 font-mono text-[12px] leading-[1.68] text-ink"
        style={{ maxHeight }}
      >
        <pre className="m-0 whitespace-pre">
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              <span className="table-cell select-none pr-4 text-right text-[11px] text-ink3/55">
                {i + 1}
              </span>
              <span className="table-cell">
                {highlightLine(line).map((tok, j) => (
                  <span key={j} className={tok.cls}>
                    {tok.text}
                  </span>
                ))}
              </span>
            </div>
          ))}
        </pre>
      </div>
    </div>
  );
}
