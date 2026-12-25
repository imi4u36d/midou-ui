// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type FocusEvent as ReactFocusEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
  type SetStateAction,
} from "react";
import { AnimatePresence, motion } from "motion/react";

import { Icon, type IconName } from "../../core/icon";
import { useClickOutside, useOverlayEscape } from "../../core/hooks";
import { easings, springs } from "../../core/motion";
import { cx } from "../../core/utils";
import { Spinner } from "../primitives/Button";
import { MarqueeText } from "../data-display/display";
import { GlowFrame } from "../motion/Motion";
import { Popover, Tooltip } from "../overlays/overlays";

/* ——— 内部共享工具栏样式（Ghost-first + 克制着墨 + 同心圆角） ——— */

const TOOLBAR_GHOST =
  "border border-transparent bg-transparent text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink dark:hover:bg-white/[0.07]";

const TOOLBAR_ACTIVE =
  "border border-transparent bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--accent-fill)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--accent-fill)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--accent-fill)_23%,transparent)]";

const TOOLBAR_ACTIVE_ICON =
  "border border-transparent bg-[color-mix(in_oklab,var(--accent-fill)_12%,transparent)] text-accent";

const TOOLBAR_FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-accent-ring/65";

/* ——— 1. SendButton：MIMI / MINA 多态发送与停止按钮 ——— */

export type SendButtonState = "idle" | "ready" | "streaming" | "loading";
export type SendButtonSize = "sm" | "md" | "lg";

const sendHeights: Record<SendButtonSize, string> = {
  sm: "h-[28px]",
  md: "h-[30px]",
  lg: "h-[34px]",
};

const sendWidths: Record<SendButtonSize, string> = {
  sm: "w-[28px]",
  md: "w-[30px]",
  lg: "w-[34px]",
};

const sendIconPx: Record<SendButtonSize, number> = {
  sm: 13.5,
  md: 15,
  lg: 16.5,
};

export interface SendButtonProps {
  state?: SendButtonState;
  size?: SendButtonSize;
  shape?: "circle" | "pill";
  label?: string;
  stopLabel?: string;
  tooltip?: string;
  shortcut?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function SendButton({
  state = "ready",
  size = "md",
  shape = "circle",
  label = "发送",
  stopLabel = "停止生成",
  tooltip,
  shortcut,
  disabled,
  onClick,
  className,
}: SendButtonProps) {
  const isIdle = state === "idle";
  const isReady = state === "ready";
  const isStreaming = state === "streaming";
  const isLoading = state === "loading";
  const isDisabled = Boolean(disabled || isIdle || isLoading);
  const isPill = shape === "pill";
  const iconSize = sendIconPx[size];

  const ariaLabel = isStreaming ? stopLabel : label;

  const button = (
    <motion.button
      type="button"
      disabled={isDisabled}
      aria-label={ariaLabel}
      onClick={onClick}
      whileHover={isDisabled ? undefined : { scale: 1.045 }}
      whileTap={isDisabled ? undefined : { scale: 0.92 }}
      transition={springs.tactile}
      className={cx(
        "group/send relative inline-flex shrink-0 items-center justify-center rounded-full font-medium transition-[background-color,border-color,color,box-shadow,opacity] duration-150",
        TOOLBAR_FOCUS,
        sendHeights[size],
        isPill ? "gap-1.5 px-3 text-[12px]" : sendWidths[size],
        isIdle &&
          "cursor-not-allowed border border-transparent bg-[color-mix(in_oklab,var(--ink)_6.5%,transparent)] text-ink3/55 dark:bg-white/[0.07] dark:text-ink3/50",
        isReady && "btn-primary cursor-pointer border border-transparent text-on-accent",
        isStreaming &&
          "cursor-pointer border border-transparent bg-ink text-canvas shadow-[0_2px_8px_rgba(0,0,0,0.2)] hover:opacity-90 dark:bg-ink dark:text-canvas",
        isLoading &&
          cx("cursor-wait", TOOLBAR_ACTIVE_ICON),
        className,
      )}
    >
      {isStreaming && !isPill ? (
        <span
          aria-hidden="true"
          className="working-orbit pointer-events-none absolute -inset-[2.5px] rounded-full border-[1.5px] border-accent-fill/25 border-t-accent-fill"
        />
      ) : null}

      <AnimatePresence mode="popLayout" initial={false}>
        {isLoading ? (
          <motion.span
            key="loading"
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={springs.snappy}
            className="inline-flex items-center justify-center"
          >
            <Spinner size={iconSize} />
          </motion.span>
        ) : isStreaming ? (
          <motion.span
            key="stop"
            initial={{ opacity: 0, scale: 0.5, rotate: -15 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.5, rotate: 15 }}
            transition={springs.snappy}
            className="inline-flex items-center justify-center"
          >
            <span
              className="block rounded-[2px] bg-current"
              style={{
                width: Math.max(8, iconSize - 5.5),
                height: Math.max(8, iconSize - 5.5),
              }}
            />
          </motion.span>
        ) : (
          <motion.span
            key="arrow"
            initial={{ opacity: 0, y: 4, scale: 0.7 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.7 }}
            transition={springs.snappy}
            className={cx(
              "inline-flex items-center justify-center transition-transform duration-150",
              isReady && "group-hover/send:-translate-y-[1px]",
            )}
          >
            <Icon name="arrowUp" size={iconSize} weight="bold" />
          </motion.span>
        )}
      </AnimatePresence>

      {isPill ? (
        <span className="whitespace-nowrap">{isStreaming ? stopLabel : label}</span>
      ) : null}
    </motion.button>
  );

  if (tooltip && !isDisabled) {
    return (
      <Tooltip content={tooltip} shortcut={shortcut} side="top">
        {button}
      </Tooltip>
    );
  }
  return button;
}

/* ——— 2. AttachButton：附件按钮（打开时 + 旋转 45° + 数量徽标） ——— */

export interface AttachButtonProps {
  open?: boolean;
  count?: number;
  size?: "sm" | "md";
  icon?: "plus" | "paperclip";
  label?: string;
  tooltip?: string;
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
}

export function AttachButton({
  open = false,
  count = 0,
  size = "md",
  icon = "plus",
  label = "添加附件",
  tooltip,
  disabled,
  onClick,
  className,
}: AttachButtonProps) {
  const dim =
    size === "sm"
      ? "h-[28px] w-[28px] rounded-[8px]"
      : "h-[30px] w-[30px] rounded-[9px]";
  const iconPx = size === "sm" ? 15 : 16;

  const button = (
    <motion.button
      type="button"
      disabled={disabled}
      aria-label={label}
      aria-expanded={open}
      onClick={onClick}
      whileHover={disabled ? undefined : { scale: 1.04 }}
      whileTap={disabled ? undefined : { scale: 0.92 }}
      transition={springs.tactile}
      className={cx(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        TOOLBAR_FOCUS,
        dim,
        open ? TOOLBAR_ACTIVE_ICON : TOOLBAR_GHOST,
        className,
      )}
    >
      <motion.span
        animate={{ rotate: icon === "plus" && open ? 45 : 0 }}
        transition={springs.bouncy}
        className="inline-flex items-center justify-center"
      >
        <Icon name={icon} size={iconPx} weight="regular" />
      </motion.span>
      <AnimatePresence>
        {count > 0 ? (
          <motion.span
            key="count"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={springs.bouncy}
            className="num pointer-events-none absolute -right-0.5 -top-0.5 flex h-[15px] min-w-[15px] items-center justify-center rounded-full bg-accent px-1 text-[9.5px] font-bold leading-none text-on-accent ring-[1.5px] ring-surface shadow-[0_1px_3px_rgba(0,0,0,0.18)]"
          >
            {count > 9 ? "9+" : count}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </motion.button>
  );

  if (tooltip) {
    return (
      <Tooltip content={tooltip} side="top" disabled={disabled || open}>
        {button}
      </Tooltip>
    );
  }
  return button;
}

/* ——— 3. VoiceButton：语音输入按钮（聆听时展开为实时波形胶囊） ——— */

export type VoiceButtonState = "idle" | "listening" | "processing";

export function VoiceButton({
  state = "idle",
  duration,
  size = "md",
  label = "语音输入",
  stopLabel = "结束录音",
  onClick,
  disabled,
  className,
}: {
  state?: VoiceButtonState;
  duration?: string;
  size?: "sm" | "md";
  label?: string;
  stopLabel?: string;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  const isListening = state === "listening";
  const isProcessing = state === "processing";
  const heightCls =
    size === "sm" ? "h-[28px] rounded-[8px]" : "h-[30px] rounded-[9px]";
  const idleWidthCls = size === "sm" ? "w-[28px]" : "w-[30px]";

  return (
    <motion.button
      layout
      type="button"
      disabled={disabled || isProcessing}
      aria-label={isListening ? stopLabel : label}
      onClick={onClick}
      whileTap={disabled || isProcessing ? undefined : { scale: 0.94 }}
      transition={springs.smooth}
      className={cx(
        "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 overflow-hidden transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        TOOLBAR_FOCUS,
        heightCls,
        isListening
          ? cx(TOOLBAR_ACTIVE_ICON, "px-2.5")
          : isProcessing
            ? cx(
                idleWidthCls,
                "border border-transparent bg-[color-mix(in_oklab,var(--ink)_6%,transparent)] text-ink2",
              )
            : cx(idleWidthCls, TOOLBAR_GHOST),
        className,
      )}
    >
      {isProcessing ? (
        <Spinner size={14} />
      ) : isListening ? (
        <>
          <span className="flex h-3.5 items-center gap-[2px]" aria-hidden="true">
            {[0, 0.14, 0.28, 0.4].map((delay, idx) => (
              <span
                key={idx}
                className="block h-3 w-[2px] rounded-full bg-accent-fill"
                style={{
                  animation: "wave-bar 0.88s ease-in-out infinite",
                  animationDelay: `${delay}s`,
                }}
              />
            ))}
          </span>
          {duration ? (
            <span className="num font-mono text-[11px] font-medium">{duration}</span>
          ) : null}
        </>
      ) : (
        <Icon name="microphone" size={size === "sm" ? 15 : 16} weight="regular" />
      )}
    </motion.button>
  );
}

/* ——— 4. ComposerToggle：输入框能力开关胶囊（联网 / MCP / 视觉 / 深度思考） ——— */

export function ComposerToggle({
  icon,
  label,
  active,
  onChange,
  badge,
  size = "md",
  disabled,
  className,
}: {
  icon?: IconName;
  label: ReactNode;
  active: boolean;
  onChange: (next: boolean) => void;
  badge?: ReactNode;
  /** sm=28px / md=30px（默认），与同档位 AttachButton / VoiceButton / ComposerAction / SendButton 严格等高。 */
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={() => onChange(!active)}
      whileTap={disabled ? undefined : { scale: 0.95 }}
      transition={springs.tactile}
      className={cx(
        "group/toggle inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        TOOLBAR_FOCUS,
        size === "sm"
          ? "h-[28px] rounded-[8px] px-2 text-[11.5px]"
          : "h-[30px] rounded-[9px] px-2.5 text-[12px]",
        active ? TOOLBAR_ACTIVE : TOOLBAR_GHOST,
        className,
      )}
    >
      {icon ? (
        <Icon
          name={icon}
          size={14.5}
          weight={active ? "duotone" : "regular"}
          className={cx(
            "shrink-0 transition-colors",
            active ? "text-accent" : "text-ink2 group-hover/toggle:text-ink",
          )}
        />
      ) : null}
      <span>{label}</span>
      {badge !== undefined ? (
        <span
          className={cx(
            "num rounded-full px-1.5 py-px text-[10px] leading-none font-medium",
            active
              ? "bg-[color-mix(in_oklab,var(--accent-fill)_16%,transparent)] text-accent"
              : "bg-[color-mix(in_oklab,var(--ink)_7%,transparent)] text-ink3",
          )}
        >
          {badge}
        </span>
      ) : null}
    </motion.button>
  );
}

/* ——— 4.5. ComposerAction：统一工具栏图标按钮 / 上下文下拉触发器（权限、目录、角色等） ——— */

export interface ComposerActionProps {
  icon?: IconName;
  /** 自定义前置节点（如角色头像、色点），优先于 icon 渲染。 */
  leading?: ReactNode;
  label?: ReactNode;
  /** 显示右侧微下拉箭头，常用于目录/角色/权限等选择器触发器。 */
  chevron?: boolean;
  /** chevron=true 时受控弹层的角色，默认 "listbox"；按实际弹层类型传 "menu" / "dialog" 等。 */
  hasPopup?: "listbox" | "menu" | "dialog" | boolean;
  open?: boolean;
  active?: boolean;
  badge?: ReactNode;
  size?: "sm" | "md";
  tooltip?: string;
  disabled?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
  className?: string;
}

export function ComposerAction({
  icon,
  leading,
  label,
  chevron = false,
  hasPopup = "listbox",
  open = false,
  active = false,
  badge,
  size = "md",
  tooltip,
  disabled,
  ariaLabel,
  onClick,
  className,
}: ComposerActionProps) {
  const highlighted = active || open;
  const isIconOnly = !label && !chevron;

  const button = (
    <motion.button
      type="button"
      disabled={disabled}
      aria-label={ariaLabel ?? (isIconOnly ? tooltip : undefined)}
      aria-haspopup={chevron ? hasPopup : undefined}
      aria-expanded={chevron || open ? open : undefined}
      aria-pressed={!chevron && active ? true : undefined}
      onClick={onClick}
      whileHover={disabled ? undefined : isIconOnly ? { scale: 1.04 } : undefined}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={springs.tactile}
      className={cx(
        "group/action inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        TOOLBAR_FOCUS,
        isIconOnly
          ? size === "sm"
            ? "h-[28px] w-[28px] rounded-[8px]"
            : "h-[30px] w-[30px] rounded-[9px]"
          : size === "sm"
            ? "h-[28px] gap-1.5 rounded-[8px] px-2 text-[11.5px]"
            : "h-[30px] gap-1.5 rounded-[9px] px-2.5 text-[12px]",
        highlighted ? TOOLBAR_ACTIVE : TOOLBAR_GHOST,
        className,
      )}
    >
      {leading ? (
        <span className="inline-flex shrink-0 items-center justify-center">
          {leading}
        </span>
      ) : icon ? (
        <Icon
          name={icon}
          size={isIconOnly ? (size === "sm" ? 15 : 16) : 14.5}
          weight={highlighted ? "duotone" : "regular"}
          className={cx(
            "shrink-0 transition-colors",
            highlighted
              ? "text-accent"
              : "text-ink2 group-hover/action:text-ink",
          )}
        />
      ) : null}
      {label ? <span>{label}</span> : null}
      {badge !== undefined ? (
        <span
          className={cx(
            "num rounded-full px-1.5 py-px text-[10px] leading-none font-medium",
            highlighted
              ? "bg-[color-mix(in_oklab,var(--accent-fill)_16%,transparent)] text-accent"
              : "bg-[color-mix(in_oklab,var(--ink)_7%,transparent)] text-ink3",
          )}
        >
          {badge}
        </span>
      ) : null}
      {chevron ? (
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={springs.snappy}
          className="inline-flex shrink-0 text-ink3"
        >
          <Icon name="chevronDown" size={11} weight="regular" />
        </motion.span>
      ) : null}
    </motion.button>
  );

  if (tooltip) {
    return (
      <Tooltip content={tooltip} side="top" disabled={disabled || open}>
        {button}
      </Tooltip>
    );
  }
  return button;
}

/* ——— 4.6. PermissionPicker：会话权限级别选择器（只读规划 / 默认确认 / 自动编辑 / 完全放行） ——— */

export type PermissionTone =
  | "neutral"
  | "info"
  | "good"
  | "accent"
  | "warn"
  | "bad";

export interface PermissionOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  /** 选项图标（默认 "shield"；如只读可用 "eye"/"lock"，高权限可用 "bolt"/"warning"）。 */
  icon?: IconName;
  /** 语义风险色：neutral / info / good / accent / warn / bad。 */
  tone?: PermissionTone;
  /** 可选短徽标（如 "只读" / "默认" / "高危"）。 */
  badge?: ReactNode;
}

export interface PermissionPickerProps<T extends string> {
  value: T;
  options: Array<PermissionOption<T>>;
  onChange: (value: T) => void;
  /** 默认 false（紧凑图标按钮，对齐工具栏盾牌形态）；设为 true 时并排显示当前权限文案。 */
  showLabel?: boolean;
  /** showLabel 为 true 时是否展示右侧小下拉箭头，默认 false。 */
  chevron?: boolean;
  /** 弹层顶部可选标题（不传则不渲染，保持组件不绑定 i18n）。 */
  title?: ReactNode;
  /** 悬浮提示；默认在图标模式自动展示当前权限 label，传 false 关闭。 */
  tooltip?: ReactNode | false;
  ariaLabel?: string;
  direction?: "up" | "down";
  /** 弹层水平对齐方向：默认 "left"（适配放在 Composer.left 的高频布局）。 */
  align?: "left" | "right";
  /** sm=28px / md=30px（默认），与同档位工具栏按钮严格等高。 */
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}

const permissionButtonTone: Record<PermissionTone, string> = {
  neutral: TOOLBAR_GHOST,
  accent: TOOLBAR_ACTIVE,
  info: "border border-transparent bg-[color-mix(in_oklab,var(--info)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--info)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--info)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--info)_23%,transparent)]",
  good: "border border-transparent bg-[color-mix(in_oklab,var(--good)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--good)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--good)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--good)_23%,transparent)]",
  warn: "border border-transparent bg-[color-mix(in_oklab,var(--warn)_13%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--warn)_20%,transparent)] dark:bg-[color-mix(in_oklab,var(--warn)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--warn)_23%,transparent)]",
  bad: "border border-transparent bg-[color-mix(in_oklab,var(--bad)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--bad)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--bad)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--bad)_23%,transparent)]",
};

const permissionIconTone: Record<PermissionTone, string> = {
  neutral: "text-ink2",
  accent: "text-accent",
  info: "text-info",
  good: "text-good",
  warn: "text-warn",
  bad: "text-bad",
};

const permissionOptionActiveBg: Record<PermissionTone, string> = {
  neutral: "bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink",
  accent: "bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink",
  info: "bg-[color-mix(in_oklab,var(--info)_11%,transparent)] text-ink",
  good: "bg-[color-mix(in_oklab,var(--good)_11%,transparent)] text-ink",
  warn: "bg-[color-mix(in_oklab,var(--warn)_13%,transparent)] text-ink",
  bad: "bg-[color-mix(in_oklab,var(--bad)_11%,transparent)] text-ink",
};

const permissionBadgeTone: Record<PermissionTone, string> = {
  neutral: "bg-[color-mix(in_oklab,var(--ink)_7%,transparent)] text-ink3",
  accent: "bg-[color-mix(in_oklab,var(--accent-fill)_15%,transparent)] text-accent",
  info: "bg-[color-mix(in_oklab,var(--info)_14%,transparent)] text-info",
  good: "bg-[color-mix(in_oklab,var(--good)_14%,transparent)] text-good",
  warn: "bg-[color-mix(in_oklab,var(--warn)_16%,transparent)] text-warn",
  bad: "bg-[color-mix(in_oklab,var(--bad)_14%,transparent)] text-bad",
};

/* ——— 内部共享：listbox 弹层键盘与焦点模型（PermissionPicker / ReasoningPicker 共用） ———
 * 打开时聚焦选中项；↑/↓/Home/End 循环漫游焦点；Enter/Space 由原生 button 点击选中；
 * Escape 或选中关闭后焦点还焦触发器；焦点移出整个弹层区域（如 Tab）时直接关闭；
 * 点击外部直接关闭（焦点归属被点击目标）。 */
function useListboxPopup(
  open: boolean,
  setOpen: Dispatch<SetStateAction<boolean>>,
  triggerRef: RefObject<HTMLButtonElement | null>,
) {
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const restoreFocusRef = useRef(false);

  const close = useCallback(() => setOpen(false), [setOpen]);
  const closeAndRestoreFocus = useCallback(() => {
    restoreFocusRef.current = true;
    setOpen(false);
  }, [setOpen]);

  const scopeRef = useClickOutside<HTMLDivElement>(close);
  useOverlayEscape(open, closeAndRestoreFocus);

  useEffect(() => {
    if (open) {
      const activeEl = scopeRef.current?.querySelector<HTMLButtonElement>(
        '[aria-selected="true"]',
      );
      (activeEl ?? optionRefs.current[0])?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [open, scopeRef, triggerRef]);

  const onListboxKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      const items = optionRefs.current.filter(
        (el): el is HTMLButtonElement => el !== null,
      );
      if (items.length === 0) return;
      const current = items.indexOf(
        document.activeElement as HTMLButtonElement,
      );
      let next = -1;
      if (event.key === "ArrowDown") {
        next = current < 0 ? 0 : (current + 1) % items.length;
      } else if (event.key === "ArrowUp") {
        next =
          current < 0
            ? items.length - 1
            : (current - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        next = 0;
      } else if (event.key === "End") {
        next = items.length - 1;
      } else {
        return;
      }
      event.preventDefault();
      items[next]?.focus();
    },
    [],
  );

  const onScopeBlur = useCallback(
    (event: ReactFocusEvent<HTMLDivElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node)) close();
    },
    [close],
  );

  return {
    scopeRef,
    optionRefs,
    closeAndRestoreFocus,
    onListboxKeyDown,
    onScopeBlur,
  };
}

export function PermissionPicker<T extends string>({
  value,
  options,
  onChange,
  showLabel = false,
  chevron = false,
  title,
  tooltip,
  ariaLabel,
  direction = "up",
  align = "left",
  size = "md",
  disabled,
  className,
}: PermissionPickerProps<T>) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { scopeRef, optionRefs, closeAndRestoreFocus, onListboxKeyDown, onScopeBlur } =
    useListboxPopup(open, setOpen, triggerRef);

  const selected = options.find((opt) => opt.value === value) ?? options[0];
  const tone: PermissionTone = selected?.tone ?? "neutral";
  const isNeutral = tone === "neutral";
  const iconName: IconName = selected?.icon ?? "shield";
  const iconSize = showLabel ? 14.5 : size === "sm" ? 15 : 16;

  const selectedLabel = selected?.label;
  const computedAriaLabel =
    ariaLabel ??
    (typeof selectedLabel === "string" && selectedLabel
      ? selectedLabel
      : undefined);
  // 无可见文本且无 aria-label 时，以屏幕阅读器专用文本提供可访问名
  const showSrOnlyLabel =
    !showLabel && computedAriaLabel === undefined && selectedLabel !== undefined;
  const tooltipContent =
    tooltip === false
      ? undefined
      : (tooltip ?? (!showLabel ? selectedLabel : undefined));

  const triggerBtn = (
    <motion.button
      ref={triggerRef}
      type="button"
      disabled={disabled}
      aria-label={computedAriaLabel}
      aria-haspopup="listbox"
      aria-expanded={open}
      whileHover={disabled ? undefined : !showLabel ? { scale: 1.04 } : undefined}
      whileTap={disabled ? undefined : { scale: 0.94 }}
      transition={springs.tactile}
      onClick={() => setOpen((prev) => !prev)}
      className={cx(
        "group/perm inline-flex shrink-0 cursor-pointer items-center justify-center font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-150 disabled:cursor-not-allowed disabled:opacity-45",
        TOOLBAR_FOCUS,
        !showLabel
          ? size === "sm"
            ? "h-[28px] w-[28px] rounded-[8px]"
            : "h-[30px] w-[30px] rounded-[9px]"
          : size === "sm"
            ? "h-[28px] gap-1.5 rounded-[8px] px-2 text-[11.5px]"
            : "h-[30px] gap-1.5 rounded-[9px] px-2.5 text-[12px]",
        isNeutral && open ? TOOLBAR_ACTIVE : permissionButtonTone[tone],
      )}
    >
      <Icon
        name={iconName}
        size={iconSize}
        weight={isNeutral && !open ? "regular" : "duotone"}
        className={cx(
          "shrink-0 transition-colors",
          isNeutral
            ? open
              ? "text-accent"
              : "text-ink2 group-hover/perm:text-ink"
            : permissionIconTone[tone],
        )}
      />
      {showSrOnlyLabel ? <span className="sr-only">{selectedLabel}</span> : null}
      {showLabel ? <span>{selected?.label}</span> : null}
      {showLabel && chevron ? (
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={springs.snappy}
          className="inline-flex shrink-0 text-ink3"
        >
          <Icon name="chevronDown" size={11} weight="regular" />
        </motion.span>
      ) : null}
    </motion.button>
  );

  return (
    <div
      ref={scopeRef}
      onBlur={onScopeBlur}
      className={cx("relative inline-flex", className)}
    >
      {tooltipContent ? (
        <Tooltip content={tooltipContent} side="top" disabled={disabled || open}>
          {triggerBtn}
        </Tooltip>
      ) : (
        triggerBtn
      )}

      <Popover
        open={open}
        direction={direction}
        className={cx(
          "absolute z-50 w-[244px]",
          align === "left" ? "left-0" : "right-0",
          direction === "up" ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]",
        )}
      >
        {title ? (
          <div className="px-2.5 pb-1 pt-1.5 text-[10.5px] font-medium text-ink3">
            {title}
          </div>
        ) : null}
        <div
          role="listbox"
          onKeyDown={onListboxKeyDown}
          className="flex flex-col gap-0.5 p-0.5"
        >
          {options.map((opt, optIndex) => {
            const active = opt.value === value;
            const optTone: PermissionTone = opt.tone ?? "neutral";
            const optAccentCls =
              optTone === "neutral" ? "text-accent" : permissionIconTone[optTone];
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[optIndex] = el;
                }}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  closeAndRestoreFocus();
                }}
                className={cx(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-100",
                  active
                    ? permissionOptionActiveBg[optTone]
                    : "text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink",
                )}
              >
                <span
                  className={cx(
                    "shrink-0",
                    active ? optAccentCls : "text-ink3",
                  )}
                >
                  <Icon
                    name={opt.icon ?? "shield"}
                    size={15}
                    weight={active ? "duotone" : "regular"}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="text-[12px] font-medium leading-tight text-ink">
                      {opt.label}
                    </span>
                    {opt.badge !== undefined ? (
                      <span
                        className={cx(
                          "rounded-full px-1.5 py-px text-[9.5px] leading-none font-medium",
                          permissionBadgeTone[optTone],
                        )}
                      >
                        {opt.badge}
                      </span>
                    ) : null}
                  </span>
                  {opt.description ? (
                    <span className="mt-0.5 block text-[10.5px] leading-tight text-ink3">
                      {opt.description}
                    </span>
                  ) : null}
                </span>
                {active ? (
                  <Icon
                    name="check"
                    size={12}
                    weight="bold"
                    className={cx("shrink-0", optAccentCls)}
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </Popover>
    </div>
  );
}

/* ——— 5. ReasoningPicker：推理强度选择器（极高 / 高 / 中 / 低 / 关闭） ——— */

export interface ReasoningOption<T extends string> {
  value: T;
  label: ReactNode;
  description?: ReactNode;
  /** 0-4，控制思考图标点亮状态与极高档位微星装饰。 */
  level?: 0 | 1 | 2 | 3 | 4;
}

function ReasoningGlyph({
  icon = "spark",
  level = 2,
  size = 15,
}: {
  icon?: IconName;
  level?: 0 | 1 | 2 | 3 | 4;
  size?: number;
}) {
  const isSparkMode = icon === "spark";
  const resolvedIcon: IconName =
    isSparkMode && level === 4 ? "sparkles" : icon;
  const weight = isSparkMode
    ? level >= 3
      ? "fill"
      : level === 2
        ? "duotone"
        : "regular"
    : level >= 2
      ? "duotone"
      : "regular";
  const showMiniSpark =
    !isSparkMode && icon !== "sparkles" && level === 4;

  return (
    <span className="relative inline-flex shrink-0 items-center justify-center">
      <Icon
        name={resolvedIcon}
        size={size}
        weight={weight}
        className={level === 0 ? "opacity-60" : undefined}
      />
      {showMiniSpark ? (
        <svg
          width="5.5"
          height="5.5"
          viewBox="0 0 12 12"
          fill="currentColor"
          aria-hidden="true"
          className="pointer-events-none absolute -right-[2.5px] -top-[2px]"
        >
          <path d="M6 0L7.6 4.4L12 6L7.6 7.6L6 12L4.4 7.6L0 6L4.4 4.4Z" />
        </svg>
      ) : null}
    </span>
  );
}

export function ReasoningPicker<T extends string>({
  value,
  options,
  onChange,
  icon = "spark",
  direction = "up",
  align = "right",
  size = "md",
  className,
}: {
  value: T;
  options: Array<ReasoningOption<T>>;
  onChange: (value: T) => void;
  /** 思考图标名称，默认 "spark"（极高档位自动切为 "sparkles"）。 */
  icon?: IconName;
  direction?: "up" | "down";
  /** 弹层水平对齐方向：放在 Composer.left 时用 "left"，放在 right 时用 "right"。 */
  align?: "left" | "right";
  /** sm=28px / md=30px（默认），与同档位 AttachButton / ComposerAction / SendButton 严格等高。 */
  size?: "sm" | "md";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { scopeRef, optionRefs, closeAndRestoreFocus, onListboxKeyDown, onScopeBlur } =
    useListboxPopup(open, setOpen, triggerRef);

  const selected = options.find((opt) => opt.value === value) ?? options[0];
  const level = selected?.level ?? 0;

  return (
    <div
      ref={scopeRef}
      onBlur={onScopeBlur}
      className={cx("relative inline-flex", className)}
    >
      <motion.button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        whileTap={{ scale: 0.95 }}
        transition={springs.tactile}
        onClick={() => setOpen((prev) => !prev)}
        className={cx(
          "inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium whitespace-nowrap transition-[background-color,border-color,color] duration-150",
          TOOLBAR_FOCUS,
          size === "sm"
            ? "h-[28px] rounded-[8px] px-2 text-[11.5px]"
            : "h-[30px] rounded-[9px] px-2.5 text-[12px]",
          level >= 3 || open
            ? TOOLBAR_ACTIVE
            : level === 2
              ? cx(TOOLBAR_GHOST, "text-ink")
              : level === 1
                ? cx(TOOLBAR_GHOST, "text-ink2")
                : cx(TOOLBAR_GHOST, "text-ink3 hover:text-ink2"),
        )}
      >
        <span
          className={cx(
            "inline-flex shrink-0 items-center",
            level >= 3 || open
              ? "text-accent"
              : level === 2
                ? "text-accent/85"
                : level === 1
                  ? "text-ink2"
                  : "text-ink3",
          )}
        >
          <ReasoningGlyph icon={icon} level={level} size={size === "sm" ? 14.5 : 15} />
        </span>
        <span>{selected?.label}</span>
      </motion.button>

      <Popover
        open={open}
        direction={direction}
        className={cx(
          "absolute z-50 w-[216px]",
          align === "left" ? "left-0" : "right-0",
          direction === "up" ? "bottom-[calc(100%+8px)]" : "top-[calc(100%+8px)]",
        )}
      >
        <div
          role="listbox"
          onKeyDown={onListboxKeyDown}
          className="flex flex-col gap-0.5 p-0.5"
        >
          {options.map((opt, optIndex) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[optIndex] = el;
                }}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value);
                  closeAndRestoreFocus();
                }}
                className={cx(
                  "flex w-full cursor-pointer items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-left transition-colors duration-100",
                  active
                    ? "bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink"
                    : "text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink",
                )}
              >
                <span className={cx("shrink-0", active ? "text-accent" : "text-ink3")}>
                  <ReasoningGlyph icon={icon} level={opt.level ?? 0} size={15} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[12px] font-medium leading-tight">
                    {opt.label}
                  </span>
                  {opt.description ? (
                    <span className="mt-0.5 block text-[10.5px] leading-tight text-ink3">
                      {opt.description}
                    </span>
                  ) : null}
                </span>
                {active ? (
                  <Icon name="check" size={12} weight="bold" className="shrink-0 text-accent" />
                ) : null}
              </button>
            );
          })}
        </div>
      </Popover>
    </div>
  );
}

/* ——— 6. ModelTrigger：紧凑模型切换触发器（带状态点与悬浮滚动全名） ——— */

export function ModelTrigger({
  name,
  badge,
  status = "ready",
  open = false,
  onClick,
  maxWidth = 210,
  size = "md",
  className,
}: {
  name: string;
  badge?: ReactNode;
  status?: "ready" | "loading" | "offline";
  open?: boolean;
  onClick?: () => void;
  maxWidth?: number;
  /** sm=28px / md=30px（默认），与同档位 AttachButton / ComposerAction / SendButton 严格等高。 */
  size?: "sm" | "md";
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      aria-expanded={open}
      aria-haspopup="listbox"
      whileTap={{ scale: 0.97 }}
      transition={springs.tactile}
      onClick={onClick}
      className={cx(
        "inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium transition-[background-color,border-color,color] duration-150",
        TOOLBAR_FOCUS,
        size === "sm"
          ? "h-[28px] rounded-[8px] px-2 text-[11.5px]"
          : "h-[30px] rounded-[9px] px-2 text-[12px]",
        open ? TOOLBAR_ACTIVE : TOOLBAR_GHOST,
        className,
      )}
    >
      {status === "loading" ? (
        <Spinner size={11} className="text-accent" />
      ) : (
        <span
          className={cx(
            "h-[6px] w-[6px] shrink-0 rounded-full",
            status === "ready"
              ? "bg-good shadow-[0_0_0_2px_color-mix(in_oklab,var(--good)_18%,transparent)]"
              : "bg-ink3/50",
          )}
        />
      )}
      <span className="min-w-0" style={{ maxWidth }}>
        <MarqueeText
          text={name}
          className={cx("block", size === "sm" ? "text-[11.5px]" : "text-[12px]")}
        />
      </span>
      {badge ? (
        <span className="shrink-0 rounded-[5px] bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] px-1.5 py-px font-mono text-[10px] leading-tight text-ink3 dark:bg-white/[0.07]">
          {badge}
        </span>
      ) : null}
      <motion.span
        animate={{ rotate: open ? 180 : 0 }}
        transition={springs.snappy}
        className="inline-flex shrink-0 text-ink3"
      >
        <Icon name="chevronDown" size={11} weight="regular" />
      </motion.span>
    </motion.button>
  );
}

/* ——— 7. AttachmentChip：已添加附件胶囊/缩略卡 ——— */

export type AttachmentKind = "image" | "file" | "code" | "audio";

const attachmentIcon: Record<AttachmentKind, IconName> = {
  image: "image",
  file: "fileText",
  code: "code",
  audio: "waveform",
};

export function AttachmentChip({
  name,
  meta,
  kind = "file",
  thumbnail,
  preview,
  loading,
  onRemove,
  className,
}: {
  name: string;
  meta?: string;
  kind?: AttachmentKind;
  thumbnail?: string;
  preview?: ReactNode;
  loading?: boolean;
  onRemove?: () => void;
  className?: string;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9, y: 4 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.88, y: 2, transition: { duration: 0.14 } }}
      transition={springs.snappy}
      className={cx(
        "group/chip inline-flex max-w-[220px] items-center gap-2 rounded-[10px] border border-line bg-well/75 py-1.5 pl-1.5 pr-2 text-[11.5px] shadow-[var(--shadow-control)]",
        className,
      )}
    >
      {preview ? (
        <span className="shrink-0">{preview}</span>
      ) : thumbnail ? (
        <img
          src={thumbnail}
          alt={name}
          className="h-7 w-7 shrink-0 rounded-[7px] border border-line object-cover"
        />
      ) : (
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[7px] border border-line bg-surface text-accent">
          {loading ? (
            <Spinner size={13} />
          ) : (
            <Icon name={attachmentIcon[kind]} size={15} />
          )}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate font-medium leading-tight text-ink">{name}</div>
        {meta ? (
          <div className="mt-0.5 truncate font-mono text-[10px] leading-tight text-ink3">
            {meta}
          </div>
        ) : null}
      </div>
      {onRemove ? (
        <button
          type="button"
          aria-label={`移除 ${name}`}
          onClick={onRemove}
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors hover:bg-surface hover:text-ink"
        >
          <Icon name="close" size={11} weight="bold" />
        </button>
      ) : null}
    </motion.div>
  );
}

/* ——— 8. Composer：MIMI / MINA 统一对话输入容器（复用 GlowFrame，无阴影扁平精密风） ——— */

export type ComposerGlowMode = "always" | "active" | "streaming" | "off";

export function Composer({
  attachments,
  left,
  right,
  streaming = false,
  glow = "always",
  dragging = false,
  dropLabel = "松开以添加附件",
  className,
  children,
}: {
  attachments?: ReactNode;
  left?: ReactNode;
  right?: ReactNode;
  streaming?: boolean;
  /** 流光模式：always（常驻）/ active（聚焦或生成时）/ streaming（仅生成时）/ off（关闭）。 */
  glow?: ComposerGlowMode;
  dragging?: boolean;
  dropLabel?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const [focused, setFocused] = useState(false);

  const glowActive =
    glow === "always"
      ? true
      : glow === "active"
        ? focused || streaming
        : glow === "streaming"
          ? streaming
          : false;

  return (
    <div
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      className={cx("w-full", className)}
    >
      <GlowFrame active={glowActive} radius={20} innerClassName="flex flex-col">
        <AnimatePresence initial={false}>
          {attachments ? (
            <motion.div
              key="attachments"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: easings.smooth }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-line/70 px-3 py-2">
                {attachments}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <div className="px-3.5 pb-1.5 pt-3">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-2.5 pb-2.5 pt-1">
          <div className="flex min-w-0 flex-wrap items-center gap-1">{left}</div>
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">{right}</div>
        </div>

        <AnimatePresence>
          {dragging ? (
            <motion.div
              key="drop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center gap-2 rounded-[18.5px] border-2 border-dashed border-accent-line bg-[color-mix(in_oklab,var(--surface)_90%,var(--accent-soft))] text-[13px] font-semibold text-accent"
            >
              <Icon name="download" size={18} />
              <span>{dropLabel}</span>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </GlowFrame>
    </div>
  );
}
