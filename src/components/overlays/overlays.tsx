// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  forwardRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type AriaRole,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";

import { IconButton } from "../primitives/Button";
import { Icon, type IconName } from "../../core/icon";
import { useOverlayEscape } from "../../core/hooks";
import { easings, springs } from "../../core/motion";
import { cx, focusableElements } from "../../core/utils";

export function Collapsible({
  open,
  children,
  className,
}: {
  open: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="content"
          initial={{ height: 0, opacity: 0, y: -4 }}
          animate={{ height: "auto", opacity: 1, y: 0 }}
          exit={{ height: 0, opacity: 0, y: -4 }}
          transition={{
            height: { duration: 0.28, ease: easings.smooth },
            opacity: { duration: 0.2, ease: easings.smooth },
            y: { duration: 0.22, ease: easings.out },
          }}
          className="overflow-hidden"
        >
          <div className={className}>{children}</div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export const Popover = forwardRef<
  HTMLDivElement,
  {
    open: boolean;
    direction?: "down" | "up";
    className?: string;
    children: ReactNode;
  }
>(function Popover({ open, direction = "down", className, children }, ref) {
  const offsetY = direction === "up" ? 6 : -6;
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          ref={ref}
          data-native-overlay=""
          initial={{ opacity: 0, scale: 0.95, y: offsetY }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: offsetY * 0.5 }}
          transition={springs.popover}
          style={{
            transformOrigin: direction === "up" ? "bottom center" : "top center",
          }}
          className={cx("glass-panel overflow-hidden rounded-[12px] p-1", className)}
        >
          {children}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
});

export function MenuItem({
  icon,
  iconRight,
  label,
  description,
  badge,
  onClick,
  active,
  danger,
  disabled,
  shortcut,
  role,
  className,
}: {
  icon?: IconName;
  iconRight?: IconName;
  label: ReactNode;
  description?: ReactNode;
  badge?: ReactNode;
  onClick: () => void;
  active?: boolean;
  danger?: boolean;
  disabled?: boolean;
  shortcut?: string;
  /** 置于 role="menu" 容器时传 "menuitem"，补齐菜单 ARIA 结构。 */
  role?: AriaRole;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      role={role}
      disabled={disabled}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={springs.tactile}
      onClick={onClick}
      className={cx(
        "flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 text-left text-[12px] transition-colors duration-100 outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
        description ? "min-h-[38px] py-1.5" : "h-[31px]",
        disabled
          ? "cursor-not-allowed text-ink3/45"
          : danger
            ? "text-bad hover:bg-[color-mix(in_oklab,var(--bad)_10%,transparent)]"
            : active
              ? "bg-accent-soft font-medium text-ink"
              : "text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_6.5%,transparent)] hover:text-ink",
        className,
      )}
    >
      {icon ? (
        <Icon
          name={icon}
          size={13.5}
          className={cx(
            "shrink-0",
            danger ? "text-bad" : active ? "text-accent" : "text-ink3",
          )}
        />
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate">{label}</span>
        {description ? (
          <span className="mt-0.5 block truncate text-[10.5px] font-normal leading-tight text-ink3">
            {description}
          </span>
        ) : null}
      </span>
      {badge !== undefined ? (
        <span className="num shrink-0 rounded-full bg-well px-1.5 py-px text-[10px] font-medium text-ink3">
          {badge}
        </span>
      ) : null}
      {active ? (
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={springs.bouncy}
          className="inline-flex shrink-0 text-accent"
        >
          <Icon name="check" size={12} strokeWidth={2.2} />
        </motion.span>
      ) : null}
      {shortcut ? (
        <kbd className="kbd-cap shrink-0 rounded-[5px] px-1.5 py-[1px] font-mono text-[10px] leading-none text-ink3">
          {shortcut}
        </kbd>
      ) : null}
      {iconRight ? (
        <Icon name={iconRight} size={12} className="shrink-0 text-ink3" />
      ) : null}
    </motion.button>
  );
}

export function MenuDivider({ className }: { className?: string }) {
  return <div className={cx("mx-1.5 my-1 h-px bg-line", className)} />;
}

export function MenuLabel({
  icon,
  action,
  className,
  children,
}: {
  icon?: IconName;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cx(
        "flex items-center justify-between gap-2 px-2.5 py-1 text-[10.5px] font-medium tracking-[0.03em] text-ink3",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-1.5">
        {icon ? <Icon name={icon} size={12} className="shrink-0 text-ink3" /> : null}
        <span className="truncate">{children}</span>
      </span>
      {action ? <span className="shrink-0">{action}</span> : null}
    </div>
  );
}

export type ModalSize = "sm" | "md" | "lg" | "xl";

const modalSizeWidths: Record<ModalSize, number> = {
  sm: 400,
  md: 560,
  lg: 720,
  xl: 880,
};

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  width,
  size = "md",
  footer,
  hideCloseButton = false,
  closeOnOverlayClick = true,
  closeLabel = "Close",
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  width?: number;
  size?: ModalSize;
  footer?: ReactNode;
  hideCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeLabel?: string;
  className?: string;
}) {
  const resolvedWidth = width ?? modalSizeWidths[size];
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isTop = useOverlayEscape(open, onClose);

  // 记录触发打开模态框的元素，关闭时将焦点归还。
  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    previousFocusRef.current =
      active instanceof HTMLElement && !dialogRef.current?.contains(active)
        ? active
        : null;
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = previousFocusRef.current;
    if (!dialog.contains(document.activeElement)) {
      dialog.focus({ preventScroll: true });
    }
    return () => {
      const active = document.activeElement;
      if (
        previous?.isConnected &&
        (!active || active === document.body || dialog.contains(active))
      ) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);

  // 键盘焦点陷阱：阻止焦点逃逸到最上层模态框之外。
  useEffect(() => {
    if (!open) return;
    const onFocusIn = (event: FocusEvent) => {
      if (!isTop()) return;
      const dialog = dialogRef.current;
      const target = event.target;
      if (!dialog || !(target instanceof Node) || dialog.contains(target)) return;
      dialog.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [open, isTop]);

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || event.nativeEvent.isComposing) return;
    const dialog = dialogRef.current;
    const target = event.target;
    if (!dialog || !(target instanceof HTMLElement)) return;
    if (target.closest('[role="dialog"]') !== dialog) return;
    const items = focusableElements(dialog);
    if (items.length === 0) {
      event.preventDefault();
      dialog.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === dialog || active === first || !dialog.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !dialog.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="glass-scrim absolute inset-0"
            onClick={closeOnOverlayClick ? onClose : undefined}
          />
          <motion.div
            key="dialog"
            ref={dialogRef}
            tabIndex={-1}
            onKeyDown={trapTab}
            initial={{ opacity: 0, scale: 0.94, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={springs.gentle}
            className={cx(
              "relative flex max-h-[82vh] w-full flex-col overflow-hidden rounded-[18px] border border-line bg-surface shadow-[var(--shadow-float)] outline-none",
              className,
            )}
            style={{ maxWidth: resolvedWidth }}
            role="dialog"
            aria-modal="true"
          >
            {title || description ? (
              <div
                className={cx(
                  "flex shrink-0 justify-between gap-3 border-b border-line px-5",
                  description ? "items-start py-3.5" : "h-[54px] items-center",
                )}
              >
                <div className="min-w-0">
                  {title ? (
                    <div className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
                      {title}
                    </div>
                  ) : null}
                  {description ? (
                    <div className="mt-0.5 text-[12px] leading-[1.45] text-ink3">
                      {description}
                    </div>
                  ) : null}
                </div>
                {!hideCloseButton ? (
                  <IconButton icon="close" label={closeLabel} onClick={onClose} />
                ) : null}
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-auto p-5">{children}</div>
            {footer ? (
              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-well/55 px-5 py-3.5">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}

export type TooltipSide = "top" | "bottom" | "left" | "right";

/** 浮层与触发元素的间距（px）与视口边缘留白（px）。 */
const TOOLTIP_GAP = 7;
const TOOLTIP_VIEWPORT_PAD = 8;

/** 各方向的入场偏移（px），沿用弹簧入场的轻微位移。 */
const tooltipOffset: Record<TooltipSide, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
  right: { x: -4, y: 0 },
};

/**
 * 轻量悬浮提示：支持上下左右四方向与可选快捷键徽标，带弹簧入场。
 * 浮层经 portal 挂到 body 并按触发元素的视口坐标 fixed 定位，避免被
 * overflow 容器裁切；靠近视口边缘时收进视口内。
 */
export function Tooltip({
  content,
  shortcut,
  side = "top",
  delay = 180,
  disabled,
  maxWidth,
  className,
  children,
}: {
  content: ReactNode;
  shortcut?: string;
  side?: TooltipSide;
  delay?: number;
  disabled?: boolean;
  maxWidth?: number;
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number } | null>(null);
  const timerRef = useRef<number | null>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);

  const show = () => {
    if (disabled) return;
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setOpen(true), delay);
  };

  const hide = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  // 挂载后（绘制前）量取浮层尺寸，按 side 与视口边界算 fixed 坐标；窗口或
  // 任意滚动容器变化时重算，防止浮层与触发元素脱节。
  useLayoutEffect(() => {
    if (!open || disabled || typeof window === "undefined") return;
    const place = () => {
      const anchor = anchorRef.current;
      const tip = tipRef.current;
      if (!anchor || !tip) return;
      const a = anchor.getBoundingClientRect();
      // offsetWidth/Height 取布局尺寸，不受入场 scale 变换影响；视口取
      // documentElement 客户区，不含经典滚动条宽度。
      const width = tip.offsetWidth;
      const height = tip.offsetHeight;
      const viewportW = document.documentElement.clientWidth;
      const viewportH = document.documentElement.clientHeight;
      const centeredLeft = a.left + a.width / 2 - width / 2;
      const centeredTop = a.top + a.height / 2 - height / 2;
      const left =
        side === "left"
          ? a.left - TOOLTIP_GAP - width
          : side === "right"
            ? a.right + TOOLTIP_GAP
            : centeredLeft;
      const top =
        side === "top"
          ? a.top - TOOLTIP_GAP - height
          : side === "bottom"
            ? a.bottom + TOOLTIP_GAP
            : centeredTop;
      setCoords({
        left: Math.max(
          TOOLTIP_VIEWPORT_PAD,
          Math.min(left, viewportW - width - TOOLTIP_VIEWPORT_PAD),
        ),
        top: Math.max(
          TOOLTIP_VIEWPORT_PAD,
          Math.min(top, viewportH - height - TOOLTIP_VIEWPORT_PAD),
        ),
      });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(place);
      if (anchorRef.current) observer.observe(anchorRef.current);
      if (tipRef.current) observer.observe(tipRef.current);
    }
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      observer?.disconnect();
    };
  }, [open, disabled, side]);

  const offset = tooltipOffset[side];
  // 局部主题域（MidouProvider applyToDocument={false}）把 .dark / data-accent
  // 挂在包裹 div 上：浮层挂进最近的 [data-accent] 容器继承主题，否则挂 body。
  const themeRoot =
    typeof document !== "undefined" ? anchorRef.current?.closest("[data-accent]") : null;
  const portalTarget =
    typeof document !== "undefined"
      ? themeRoot instanceof HTMLElement
        ? themeRoot
        : document.body
      : null;

  return (
    <span
      ref={anchorRef}
      className={cx("relative inline-flex", className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {portalTarget
        ? createPortal(
            <AnimatePresence>
              {open && !disabled ? (
                <motion.span
                  ref={tipRef}
                  role="tooltip"
                  initial={{ opacity: 0, scale: 0.92, x: offset.x, y: offset.y }}
                  animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, x: offset.x * 0.6, y: offset.y * 0.6 }}
                  transition={springs.popover}
                  style={{
                    position: "fixed",
                    left: coords?.left ?? 0,
                    top: coords?.top ?? 0,
                    visibility: coords ? undefined : "hidden",
                    ...(maxWidth ? { maxWidth, width: "max-content" } : null),
                  }}
                  className={cx(
                    "glass-panel pointer-events-none z-50 inline-flex items-center gap-1.5 rounded-[8px] px-2.5 py-1 text-[11.5px] font-medium text-ink",
                    maxWidth ? "leading-[1.45] whitespace-normal" : "whitespace-nowrap",
                  )}
                >
                  <span>{content}</span>
                  {shortcut ? (
                    <kbd className="kbd-cap rounded-[4px] px-1 py-[1px] font-mono text-[9.5px] leading-none text-ink3">
                      {shortcut}
                    </kbd>
                  ) : null}
                </motion.span>
              ) : null}
            </AnimatePresence>,
            portalTarget,
          )
        : null}
    </span>
  );
}

export function Empty({
  icon = "spark",
  title,
  detail,
  action,
  size = "md",
  className,
}: {
  icon?: IconName;
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
  size?: "sm" | "md";
  className?: string;
}) {
  const isSm = size === "sm";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={springs.gentle}
      className={cx(
        "flex flex-col items-center justify-center px-6 text-center",
        isSm ? "py-8" : "py-16",
        className,
      )}
    >
      <div
        className={cx(
          "flex items-center justify-center border border-line bg-well/80 text-accent shadow-[var(--shadow-inset)]",
          isSm ? "mb-3 h-10 w-10 rounded-[12px]" : "mb-4 h-12 w-12 rounded-[14px]",
        )}
      >
        <div
          className={cx(
            "flex items-center justify-center bg-surface shadow-[var(--shadow-control)]",
            isSm ? "h-7 w-7 rounded-[8px]" : "h-9 w-9 rounded-[10px]",
          )}
        >
          <Icon name={icon} size={isSm ? 15 : 18} />
        </div>
      </div>
      <div className={cx("font-semibold tracking-[-0.01em] text-ink", isSm ? "text-[13px]" : "text-[14px]")}>
        {title}
      </div>
      {detail ? (
        <div className={cx("mt-1.5 max-w-[380px] leading-5 text-ink3", isSm ? "text-[12px]" : "text-[12.5px]")}>
          {detail}
        </div>
      ) : null}
      {action ? <div className={isSm ? "mt-3.5" : "mt-5"}>{action}</div> : null}
    </motion.div>
  );
}

export type DrawerSide = "right" | "left" | "bottom";
export type DrawerSize = "sm" | "md" | "lg" | number;

function resolveDrawerSize(side: DrawerSide, size: DrawerSize): number {
  if (typeof size === "number") return size;
  if (side === "bottom") {
    return size === "sm" ? 260 : size === "lg" ? 480 : 360;
  }
  return size === "sm" ? 320 : size === "lg" ? 560 : 420;
}

/**
 * 侧边 / 底部抽屉浮层：复用 glass-scrim、Escape 层级栈与焦点陷阱，
 * 适合参数检查器、日志详情、模型配置等大信息密度面板。
 */
export function Drawer({
  open,
  onClose,
  side = "right",
  size = "md",
  title,
  description,
  children,
  footer,
  hideCloseButton = false,
  closeOnOverlayClick = true,
  closeLabel = "Close",
  className,
}: {
  open: boolean;
  onClose: () => void;
  side?: DrawerSide;
  size?: DrawerSize;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  hideCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
  closeLabel?: string;
  className?: string;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isTop = useOverlayEscape(open, onClose);
  const pxSize = resolveDrawerSize(side, size);

  useLayoutEffect(() => {
    if (!open) return;
    const active = document.activeElement;
    previousFocusRef.current =
      active instanceof HTMLElement && !panelRef.current?.contains(active)
        ? active
        : null;
  }, [open]);

  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel) return;
    const previous = previousFocusRef.current;
    if (!panel.contains(document.activeElement)) {
      panel.focus({ preventScroll: true });
    }
    return () => {
      const active = document.activeElement;
      if (
        previous?.isConnected &&
        (!active || active === document.body || panel.contains(active))
      ) {
        previous.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onFocusIn = (event: FocusEvent) => {
      if (!isTop()) return;
      const panel = panelRef.current;
      const target = event.target;
      if (!panel || !(target instanceof Node) || panel.contains(target)) return;
      panel.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, [open, isTop]);

  const trapTab = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || event.nativeEvent.isComposing) return;
    const panel = panelRef.current;
    const target = event.target;
    if (!panel || !(target instanceof HTMLElement)) return;
    if (target.closest('[role="dialog"]') !== panel) return;
    const items = focusableElements(panel);
    if (items.length === 0) {
      event.preventDefault();
      panel.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === panel || active === first || !panel.contains(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last || !panel.contains(active)) {
      event.preventDefault();
      first.focus();
    }
  };

  const motionOffset =
    side === "right"
      ? { x: "100%", y: 0 }
      : side === "left"
        ? { x: "-100%", y: 0 }
        : { x: 0, y: "100%" };

  const layoutClass =
    side === "right"
      ? "inset-y-0 right-0 h-full max-w-[92vw] border-l"
      : side === "left"
        ? "inset-y-0 left-0 h-full max-w-[92vw] border-r"
        : "inset-x-0 bottom-0 w-full max-h-[85vh] border-t rounded-t-[18px]";

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-50">
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="glass-scrim absolute inset-0"
            onClick={closeOnOverlayClick ? onClose : undefined}
          />
          <motion.div
            key="drawer"
            ref={panelRef}
            tabIndex={-1}
            onKeyDown={trapTab}
            role="dialog"
            aria-modal="true"
            initial={motionOffset}
            animate={{ x: 0, y: 0 }}
            exit={motionOffset}
            transition={springs.gentle}
            style={side === "bottom" ? { height: pxSize } : { width: pxSize }}
            className={cx(
              "fixed flex flex-col overflow-hidden border-line bg-surface shadow-[var(--shadow-float)] outline-none",
              layoutClass,
              className,
            )}
          >
            {title || description ? (
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-line px-5 py-4">
                <div className="min-w-0">
                  {title ? (
                    <div className="text-[14.5px] font-semibold tracking-[-0.015em] text-ink">
                      {title}
                    </div>
                  ) : null}
                  {description ? (
                    <div className="mt-0.5 text-[12px] leading-[1.45] text-ink3">
                      {description}
                    </div>
                  ) : null}
                </div>
                {!hideCloseButton ? (
                  <IconButton icon="close" label={closeLabel} onClick={onClose} />
                ) : null}
              </div>
            ) : null}
            <div className="min-h-0 flex-1 overflow-auto p-5">{children}</div>
            {footer ? (
              <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-well/55 px-5 py-3.5">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
