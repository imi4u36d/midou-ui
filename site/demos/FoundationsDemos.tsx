// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  Button,
  Checkbox,
  CopyButton,
  Divider,
  ICON_NAMES,
  Icon,
  IconButton,
  Kbd,
  SearchInput,
  Segmented,
  Skeleton,
  Spinner,
  copyText,
  toast,
  type ButtonSize,
  type ButtonVariant,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function ButtonDemo() {
  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<"xs" | "sm" | "md" | "lg">("md");
  const [loading, setLoading] = useState(false);
  const [pill, setPill] = useState(false);
  const [disabled, setDisabled] = useState(false);

  return (
    <div className="space-y-4">
      <DemoSection
        title="形态组合"
        description="覆盖纯文字、左图标+文字、右图标+文字、双图标、纯图标（Button 自动方形与 IconButton）。"
        code={`<Button variant="primary">纯文字</Button>
<Button variant="secondary" icon="plus">左图标+文字</Button>
<Button variant="outline" iconRight="chevronRight">右图标+文字</Button>
<Button variant="soft" icon="download" iconRight="external">双图标</Button>
<Button variant="secondary" icon="search" aria-label="搜索" />
<IconButton icon="settings" label="设置" />`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary">纯文字</Button>
          <Button variant="secondary" icon="plus">
            左图标+文字
          </Button>
          <Button variant="outline" iconRight="chevronRight">
            右图标+文字
          </Button>
          <Button variant="soft" icon="download" iconRight="external">
            双图标
          </Button>
          <Button variant="secondary" icon="search" aria-label="搜索" />
          <IconButton icon="settings" label="设置" variant="ghost" />
          <IconButton icon="trash" label="删除" variant="danger" />
        </div>
      </DemoSection>

      <DemoSection
        title="语义变体"
        description="6 种内置层级：primary / secondary / soft / outline / ghost / danger。"
        code={`<Button variant="primary">primary</Button>
<Button variant="secondary">secondary</Button>
<Button variant="soft">soft</Button>
<Button variant="outline">outline</Button>
<Button variant="ghost">ghost</Button>
<Button variant="danger">danger</Button>`}
      >
        <div className="flex flex-wrap items-center gap-2.5">
          {(["primary", "secondary", "soft", "outline", "ghost", "danger"] as const).map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </div>
      </DemoSection>

      <DemoSection
        title="尺寸、胶囊与状态"
        description="xs (26px) / sm (30px) / md (34px) / lg (40px)，支持 pill、loading + loadingText、disabled 与 fullWidth。"
        code={`<Button size="xs">xs</Button>
<Button size="sm">sm</Button>
<Button size="md">md</Button>
<Button size="lg">lg</Button>
<Button variant="primary" pill icon="sparkles">胶囊按钮</Button>
<Button variant="primary" loading loadingText="保存中…" />
<Button variant="secondary" disabled>禁用</Button>
<Button variant="primary" fullWidth>通栏按钮</Button>`}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            {(["xs", "sm", "md", "lg"] as const).map((s) => (
              <Button key={s} size={s} variant="secondary" icon="plus">
                {s}
              </Button>
            ))}
            <span className="mx-1 h-5 w-px bg-line" />
            {(["iconXs", "iconSm", "iconMd", "icon", "iconLg"] as const).map((s) => (
              <IconButton key={s} size={s} variant="outline" icon="settings" label={s} />
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="primary" pill icon="sparkles">
              胶囊按钮
            </Button>
            <Button variant="primary" loading loadingText="保存中…" />
            <Button variant="secondary" loading aria-label="加载中" />
            <Button variant="secondary" disabled>
              禁用状态
            </Button>
          </div>
          <div className="max-w-[320px]">
            <Button variant="primary" fullWidth icon="check">
              通栏主操作
            </Button>
          </div>
        </div>
      </DemoSection>

      <DemoSection
        title="CopyButton 与 Spinner"
        description="CopyButton 支持纯图标与带文案模式，以及自定义变体与圆角。"
        code={`<CopyButton text="npm i midou-ui" />
<CopyButton text="npm i midou-ui" size="sm" variant="secondary" label="复制命令" copiedLabel="已复制" />
<CopyButton text="npm i midou-ui" size="sm" variant="soft" pill label="复制" copiedLabel="成功" />
<Spinner size={18} className="text-accent" />`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <CopyButton text="npm i midou-ui" />
          <CopyButton
            text="npm i midou-ui"
            size="sm"
            variant="secondary"
            label="复制命令"
            copiedLabel="已复制"
          />
          <CopyButton
            text="npm i midou-ui"
            size="sm"
            variant="soft"
            pill
            label="复制"
            copiedLabel="成功"
          />
          <Spinner size={16} className="text-ink2" />
          <Spinner size={22} className="text-accent" />
        </div>
      </DemoSection>

      <DemoSection title="交互调试器" description="自由组合 variant / size / loading / pill / disabled 实时查看效果。">
        <div className="space-y-4">
          <div className="flex min-h-[76px] items-center justify-center rounded-[10px] border border-line bg-well/40 p-4">
            <Button
              variant={variant}
              size={size as ButtonSize}
              loading={loading}
              loadingText="处理中…"
              pill={pill}
              disabled={disabled}
              icon="sparkles"
            >
              示例按钮
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Segmented<ButtonVariant>
              size="xs"
              value={variant}
              onChange={setVariant}
              options={[
                { value: "primary", label: "primary" },
                { value: "secondary", label: "secondary" },
                { value: "soft", label: "soft" },
                { value: "outline", label: "outline" },
                { value: "ghost", label: "ghost" },
                { value: "danger", label: "danger" },
              ]}
            />
            <Segmented<"xs" | "sm" | "md" | "lg">
              size="xs"
              value={size}
              onChange={setSize}
              options={[
                { value: "xs", label: "xs" },
                { value: "sm", label: "sm" },
                { value: "md", label: "md" },
                { value: "lg", label: "lg" },
              ]}
            />
            <Checkbox checked={loading} onChange={setLoading} label="loading" size="sm" />
            <Checkbox checked={pill} onChange={setPill} label="pill" size="sm" />
            <Checkbox checked={disabled} onChange={setDisabled} label="disabled" size="sm" />
          </div>
        </div>
      </DemoSection>
    </div>
  );
}

export function IconDemo() {
  const [q, setQ] = useState("");
  const [weight, setWeight] = useState<"regular" | "duotone" | "bold" | "fill">("regular");
  const filtered = ICON_NAMES.filter((name) => name.toLowerCase().includes(q.trim().toLowerCase()));

  return (
    <DemoSection
      title={`全部 ${ICON_NAMES.length} 枚语义图标`}
      description="点击任意图标复制 JSX；支持实时切换字重预览。"
    >
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <SearchInput value={q} onChange={setQ} size="sm" placeholder="过滤图标名…" containerClassName="w-[220px]" />
        <Segmented
          size="sm"
          value={weight}
          onChange={setWeight}
          options={[
            { value: "regular", label: "regular" },
            { value: "duotone", label: "duotone" },
            { value: "bold", label: "bold" },
            { value: "fill", label: "fill" },
          ]}
        />
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-8">
        {filtered.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              const jsx = `<Icon name="${name}" weight="${weight}" />`;
              void copyText(jsx);
              toast.success("已复制图标", jsx);
            }}
            className="flex cursor-pointer flex-col items-center gap-1.5 rounded-[8px] border border-line bg-canvas px-2 py-2.5 text-ink2 transition-colors hover:border-accent-line hover:text-ink"
          >
            <Icon name={name} size={18} weight={weight} />
            <span className="max-w-full truncate font-mono text-[10px] text-ink3">{name}</span>
          </button>
        ))}
      </div>
    </DemoSection>
  );
}

export function KbdDemo() {
  return (
    <div className="space-y-4">
      <DemoSection
        title="组合键与尺寸"
        description="支持单个按键与组合键数组，提供 xs 与 sm 两档。"
        code={`<Kbd keys={["⌘", "K"]} />
<Kbd keys={["⌘", "⇧", "P"]} size="xs" />
<Kbd>ESC</Kbd>`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <Kbd keys={["⌘", "K"]} />
          <Kbd keys={["⌘", "⇧", "P"]} />
          <Kbd keys={["Ctrl", "Enter"]} size="xs" />
          <Kbd>ESC</Kbd>
          <Kbd size="xs">↵</Kbd>
        </div>
      </DemoSection>
    </div>
  );
}

export function DividerDemo() {
  return (
    <div className="space-y-4">
      <DemoSection
        title="实线、虚线与标签对齐"
        description="支持 solid / dashed 以及 labelAlign 左、中、右。"
        code={`<Divider />
<Divider variant="dashed" />
<Divider label="居中标签" />
<Divider label="左对齐" labelAlign="left" />
<Divider label="右对齐" labelAlign="right" variant="dashed" />`}
      >
        <div className="space-y-5">
          <Divider />
          <Divider variant="dashed" />
          <Divider label="居中标签" />
          <Divider label="左对齐" labelAlign="left" />
          <Divider label="右对齐" labelAlign="right" variant="dashed" />
        </div>
      </DemoSection>

      <DemoSection title="垂直分隔线" description="用于行内工具栏或文字项之间。">
        <div className="flex items-center gap-3 text-[13px] text-ink2">
          <span>概览</span>
          <Divider orientation="vertical" />
          <span>配置</span>
          <Divider orientation="vertical" variant="dashed" />
          <span>日志</span>
        </div>
      </DemoSection>
    </div>
  );
}

export function SkeletonDemo() {
  const [animated, setAnimated] = useState(true);
  return (
    <DemoSection
      title="形状与扫光开关"
      description="支持 text（多行）、rect、circle 以及 animated 开关。"
      code={`<Skeleton variant="circle" width={40} height={40} />
<Skeleton variant="text" lines={3} />
<Skeleton variant="rect" height={88} />`}
    >
      <div className="space-y-4">
        <Checkbox checked={animated} onChange={setAnimated} label="启用扫光动画 (animated)" size="sm" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-3 rounded-[10px] border border-line bg-well/40 p-4">
            <Skeleton variant="circle" width={40} height={40} animated={animated} />
            <Skeleton variant="text" lines={3} animated={animated} className="flex-1" />
          </div>
          <Skeleton variant="rect" height={88} animated={animated} />
        </div>
      </div>
    </DemoSection>
  );
}
