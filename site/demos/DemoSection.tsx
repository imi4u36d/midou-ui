// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState, type ReactNode } from "react";
import { Button, Card, CardHeader, CodeBlock, Collapsible, cx } from "../../src";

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
    <Card padding="none" className="overflow-hidden">
      <CardHeader
        title={title}
        description={description}
        className="px-4 py-3"
        actions={
          code ? (
            <Button
              size="xs"
              variant="outline"
              active={showCode}
              icon="code"
              iconWeight="regular"
              onClick={() => setShowCode((v) => !v)}
            >
              {showCode ? "隐藏代码" : "代码"}
            </Button>
          ) : undefined
        }
      />

      <div className={cx("p-5", className)}>{children}</div>

      {code ? (
        <Collapsible open={showCode}>
          <div className="border-t border-line bg-well/40 p-3">
            <CodeBlock
              code={code}
              copyLabel="复制代码"
              copiedLabel="已复制"
              maxHeight={340}
            />
          </div>
        </Collapsible>
      ) : null}
    </Card>
  );
}
