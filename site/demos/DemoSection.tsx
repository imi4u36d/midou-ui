// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState, type ReactNode } from "react";
import { Icon, cx } from "../../src";
import { CodeBlock } from "../components/CodeBlock";

export function DemoSection({
  title,
  description,
  code,
  className,
  children,
}: {
  title: string;
  description?: string;
  code?: string;
  className?: string;
  children: ReactNode;
}) {
  const [showCode, setShowCode] = useState(false);

  return (
    <section className="rounded-[12px] border border-line bg-surface">
      <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-3">
        <div className="min-w-0">
          <h3 className="text-[13px] font-semibold text-ink">{title}</h3>
          {description ? (
            <p className="mt-0.5 text-[12px] text-ink3">{description}</p>
          ) : null}
        </div>
        {code ? (
          <button
            type="button"
            onClick={() => setShowCode((v) => !v)}
            className={cx(
              "inline-flex h-[26px] shrink-0 cursor-pointer items-center gap-1 rounded-[6px] border px-2 text-[11.5px] font-medium transition-colors",
              showCode
                ? "border-accent-line bg-accent-soft text-accent"
                : "border-line bg-canvas text-ink2 hover:border-line-strong hover:text-ink",
            )}
          >
            <Icon name="code" size={12} weight="regular" />
            {showCode ? "隐藏代码" : "代码"}
          </button>
        ) : null}
      </div>

      <div className={cx("p-5", className)}>{children}</div>

      {code && showCode ? (
        <div className="border-t border-line bg-well/40 p-3">
          <CodeBlock code={code} maxHeight={340} />
        </div>
      ) : null}
    </section>
  );
}
