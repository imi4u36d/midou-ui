// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  Button,
  Callout,
  Collapsible,
  CommandPalette,
  Drawer,
  IconButton,
  MenuDivider,
  MenuItem,
  MenuLabel,
  Modal,
  Popover,
  Spinner,
  ThinkingIndicator,
  Tooltip,
  toast,
  useClickOutside,
  type DrawerSide,
  type ModalSize,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function ModalDemo() {
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState<ModalSize>("md");
  const [lockBackdrop, setLockBackdrop] = useState(false);

  return (
    <DemoSection title="4 档尺寸与遮罩控制" description="sm (400) / md (560) / lg (720) / xl (880)，内置焦点陷阱与 IME 安全 Escape 栈。">
      <div className="flex flex-wrap items-center gap-2.5">
        {(["sm", "md", "lg", "xl"] as const).map((s) => (
          <Button
            key={s}
            size="sm"
            variant="secondary"
            onClick={() => {
              setSize(s);
              setLockBackdrop(false);
              setOpen(true);
            }}
          >
            打开 {s}
          </Button>
        ))}
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSize("sm");
            setLockBackdrop(true);
            setOpen(true);
          }}
        >
          禁用遮罩点击关闭
        </Button>
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size={size}
        closeOnOverlayClick={!lockBackdrop}
        title={`对话框 (${size})`}
        description="支持副标题 description、footer 页脚槽与 Escape 栈式关闭。"
        footer={
          <>
            <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>取消</Button>
            <Button size="sm" variant="primary" onClick={() => setOpen(false)}>确认</Button>
          </>
        }
      >
        <p className="text-[13px] leading-relaxed text-ink2">
          {lockBackdrop
            ? "当前禁用点击背景遮罩关闭（closeOnOverlayClick=false），请点击按钮或按 Esc 关闭。"
            : "点击外部遮罩、右上角关闭按钮或按 Esc 均可关闭当前弹窗。"}
        </p>
      </Modal>
    </DemoSection>
  );
}

export function DrawerDemo() {
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<DrawerSide>("right");

  return (
    <DemoSection title="三方向滑出抽屉" description="支持 right / left / bottom 方向与 sm / md / lg 尺寸。">
      <div className="flex flex-wrap gap-2.5">
        {(["right", "left", "bottom"] as const).map((dir) => (
          <Button
            key={dir}
            size="sm"
            variant="secondary"
            onClick={() => {
              setSide(dir);
              setOpen(true);
            }}
          >
            {dir} 抽屉
          </Button>
        ))}
      </div>
      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        side={side}
        size="sm"
        title={`侧滑抽屉 (${side})`}
        description="适合参数编辑、详情查看与低频筛选表单。"
        footer={<Button size="sm" variant="primary" onClick={() => setOpen(false)}>完成</Button>}
      >
        <p className="text-[13px] text-ink2">在此放置无需离开当前上下文的辅助面板内容。</p>
      </Drawer>
    </DemoSection>
  );
}

export function PopoverDemo() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("sync");
  const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));

  return (
    <DemoSection
      title="下拉菜单（分段标题、描述、徽标、快捷键、危险态）"
      description="组合 Popover + MenuLabel + MenuItem + MenuDivider 构建结构清晰的操作菜单。"
    >
      <div ref={ref} className="relative inline-block">
        <Button size="sm" variant="secondary" icon="more" iconRight="chevronDown" onClick={() => setOpen((v) => !v)}>
          打开菜单
        </Button>
        <Popover open={open} className="absolute left-0 top-[calc(100%+6px)] z-30 w-[240px]">
          <MenuLabel icon="sliders" action={<span className="font-mono text-[10px] text-ink3">2</span>}>
            模式选择
          </MenuLabel>
          <MenuItem
            icon="refresh"
            label="自动同步"
            description="变更后实时推送"
            active={selected === "sync"}
            onClick={() => {
              setSelected("sync");
              setOpen(false);
            }}
          />
          <MenuItem
            icon="clock"
            label="定时任务"
            description="按分钟批量处理"
            badge="Beta"
            active={selected === "cron"}
            onClick={() => {
              setSelected("cron");
              setOpen(false);
            }}
          />
          <MenuDivider />
          <MenuLabel>快捷动作</MenuLabel>
          <MenuItem icon="copy" label="复制链接" shortcut="⌘C" onClick={() => { setOpen(false); toast.success("已复制"); }} />
          <MenuItem icon="external" label="新窗口打开" iconRight="chevronRight" onClick={() => setOpen(false)} />
          <MenuItem icon="lock" label="受限操作" disabled onClick={() => {}} />
          <MenuDivider />
          <MenuItem icon="trash" label="删除条目" danger onClick={() => { setOpen(false); toast.error("已触发删除确认"); }} />
        </Popover>
      </div>
    </DemoSection>
  );
}

export function TooltipDemo() {
  return (
    <DemoSection title="四方向、快捷键与多行换行">
      <div className="flex flex-wrap items-center gap-3 py-4">
        {(["top", "bottom", "left", "right"] as const).map((side) => (
          <Tooltip key={side} content={`${side} 提示`} shortcut="⌘K" side={side}>
            <Button size="sm" variant="secondary">{side}</Button>
          </Tooltip>
        ))}
        <Tooltip content="当提示文案较长时，可通过 maxWidth 自动换行并保持舒适行高。" maxWidth={200} side="top">
          <IconButton icon="info" label="多行说明" variant="outline" />
        </Tooltip>
      </div>
    </DemoSection>
  );
}

export function CollapsibleDemo() {
  const [open, setOpen] = useState(true);
  return (
    <DemoSection title="平滑高度折叠">
      <Button size="sm" variant="secondary" iconRight="chevronDown" onClick={() => setOpen((v) => !v)}>
        {open ? "收起内容" : "展开内容"}
      </Button>
      <Collapsible open={open} className="mt-3 rounded-[10px] border border-line bg-well/45 p-4 text-[13px] text-ink2">
        基于真实 DOM 高度执行平滑展开与收起动画，适合高级选项、FAQ 与详情摘要。
      </Collapsible>
    </DemoSection>
  );
}

export function CalloutDemo() {
  const [show, setShow] = useState(true);
  return (
    <DemoSection title="6 种语义色、紧凑尺寸与可关闭">
      <div className="space-y-2.5">
        <Callout tone="info" size="sm" title="紧凑提示 (sm)" description="适合表单或卡片内部说明。" />
        <Callout tone="good" title="操作成功" description="所有配置已通过校验并生效。" />
        <Callout
          tone="warn"
          title="可关闭警告"
          description="点击右侧 × 平滑收起。"
          open={show}
          onDismiss={() => setShow(false)}
          action={<Button size="xs" variant="secondary">查看详情</Button>}
        />
        {!show ? (
          <Button size="xs" variant="ghost" onClick={() => setShow(true)}>重新显示警告</Button>
        ) : null}
        <Callout tone="bad" title="异常告警" description="连接超时，请检查网络或配置。" />
      </div>
    </DemoSection>
  );
}

export function ToastDemo() {
  return (
    <DemoSection title="5 种语义与带操作通知">
      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => toast.info("信息提示", "已加入后台队列")}>info</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.success("保存成功", "配置已同步")}>success</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.warning("注意", "接近配额上限")}>warning</Button>
        <Button size="sm" variant="secondary" onClick={() => toast.error("操作失败", "请稍后重试")}>error</Button>
        <Button
          size="sm"
          variant="soft"
          onClick={() =>
            toast({
              title: "已移动至归档",
              description: "可点击撤销恢复",
              tone: "accent",
              action: { label: "撤销", onClick: () => toast.success("已恢复") },
            })
          }
        >
          带操作按钮
        </Button>
      </div>
    </DemoSection>
  );
}

export function LoadingDemo() {
  return (
    <DemoSection title="Spinner 与 ThinkingIndicator">
      <div className="flex flex-wrap items-center gap-5">
        <Spinner size={14} className="text-ink2" />
        <Spinner size={20} className="text-accent" />
        <ThinkingIndicator variant="orbital" label="orbital 处理中…" meta="1.2s" />
        <ThinkingIndicator variant="wave" label="wave 处理中…" />
        <ThinkingIndicator variant="shimmer" label="shimmer 扫描中…" />
      </div>
    </DemoSection>
  );
}

export function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const items = [
    { id: "new", group: "常用操作", title: "新建页面", subtitle: "从空白模板开始", icon: "plus" as const, shortcut: ["⌘", "N"], onSelect: () => toast.success("已触发：新建页面") },
    { id: "search", group: "常用操作", title: "全局搜索", subtitle: "查找组件、文档或令牌", icon: "search" as const, shortcut: ["⌘", "K"], onSelect: () => toast.info("已触发：全局搜索") },
    { id: "locked", group: "状态示例", title: "禁用项（键盘上下会自动跳过）", icon: "shield" as const, disabled: true, onSelect: () => {} },
    { id: "theme", group: "外观", title: "切换主题配色", subtitle: "7 套 WCAG 校准预设", icon: "palette" as const, onSelect: () => toast.info("已触发：切换主题配色") },
  ];

  return (
    <DemoSection title="分组命令面板" description="支持键盘 ↑/↓ 跳过禁用项、回车执行并自动关闭、IME 安全 Escape 关闭。">
      <Button size="sm" variant="primary" icon="search" onClick={() => setOpen(true)}>
        打开命令面板
      </Button>
      <CommandPalette
        open={open}
        onClose={() => setOpen(false)}
        items={items}
        placeholder="输入关键词过滤命令…"
      />
    </DemoSection>
  );
}
