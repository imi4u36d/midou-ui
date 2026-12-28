// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, type ReactNode } from "react";

import { cx } from "../../core/utils";
import { CopyButton } from "../primitives/Button";

export interface CodeBlockProps {
  code: string;
  language?: string;
  title?: string;
  showLineNumbers?: boolean;
  copyable?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  compact?: boolean;
  prefix?: ReactNode;
  maxHeight?: number | string;
  className?: string;
}

/** 轻量无依赖语法高亮，严格适配亮/暗主题语义 Token。 */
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

/**
 * 通用代码展示块：支持多行轻量高亮 + 行号 + 复制按钮，或 compact 单行命令模式。
 */
export function CodeBlock({
  code,
  language = "tsx",
  title,
  showLineNumbers = true,
  copyable = true,
  copyLabel = "Copy code",
  copiedLabel = "Copied",
  compact = false,
  prefix,
  maxHeight = 420,
  className,
}: CodeBlockProps) {
  const lines = useMemo(() => code.trimEnd().split("\n"), [code]);

  if (compact) {
    return (
      <div
        className={cx(
          "code-surface flex min-w-0 items-center justify-between gap-2 rounded-[9px] px-3 py-1 font-mono text-[12px] text-ink2",
          className,
        )}
      >
        <div
          title={code}
          className="code-scroll min-w-0 flex-1 overflow-x-auto py-1 whitespace-nowrap"
        >
          {prefix !== undefined ? (
            <span className="mr-1.5 select-none text-accent">{prefix}</span>
          ) : null}
          <code className="font-mono text-ink2">{code}</code>
        </div>
        {copyable ? (
          <CopyButton
            text={code}
            size="iconXs"
            label={copyLabel}
            copiedLabel={copiedLabel}
          />
        ) : null}
      </div>
    );
  }

  const headerTitle = title ?? language;
  const showHeader = Boolean(headerTitle || copyable);

  return (
    <div
      className={cx(
        "code-surface overflow-hidden rounded-[var(--radius-card)]",
        className,
      )}
    >
      {showHeader ? (
        <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2">
          <div className="flex min-w-0 items-center gap-2">
            {headerTitle ? (
              <>
                <span className="h-2 w-2 shrink-0 rounded-full bg-accent-fill/75" />
                <span className="truncate font-mono text-[11px] font-medium text-ink2">
                  {headerTitle}
                </span>
              </>
            ) : null}
          </div>
          {copyable ? (
            <CopyButton
              text={code}
              size="iconXs"
              label={copyLabel}
              copiedLabel={copiedLabel}
            />
          ) : null}
        </div>
      ) : null}
      <div
        className="code-scroll overflow-auto p-4 font-mono text-[12px] leading-[1.68] text-ink"
        style={{ maxHeight }}
      >
        <pre className="m-0 whitespace-pre">
          {lines.map((line, i) => (
            <div key={i} className={showLineNumbers ? "table-row" : undefined}>
              {showLineNumbers ? (
                <span className="table-cell select-none pr-4 text-right text-[11px] text-ink3/55">
                  {i + 1}
                </span>
              ) : null}
              <span className={showLineNumbers ? "table-cell" : "block"}>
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
