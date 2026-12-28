// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";
import { AnimatePresence, motion } from "motion/react";

import { Icon, type IconName } from "../../core/icon";
import { useClickOutside, useOverlayEscape } from "../../core/hooks";
import { springs } from "../../core/motion";
import { cx } from "../../core/utils";
import { Popover } from "../overlays/overlays";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className, error, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={error || rest["aria-invalid"]}
      className={cx(
        "h-[34px] w-full rounded-[9px] border bg-well px-3 text-[13px] text-ink shadow-[var(--shadow-inset)] transition-[border-color,background-color] duration-150 dark:bg-black/30",
        "placeholder:text-ink3 focus:bg-surface focus:outline-none dark:focus:bg-raised/70",
        error
          ? "border-bad/60 focus:border-bad"
          : "border-line-strong/75 hover:border-line-strong focus:border-accent-fill",
        className,
      )}
      {...rest}
    />
  );
});

export const SearchInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> & {
    value: string;
    onChange: (value: string) => void;
    size?: "sm" | "md";
    containerClassName?: string;
    clearLabel?: string;
  }
>(function SearchInput(
  {
    value,
    onChange,
    size = "md",
    containerClassName,
    className,
    placeholder,
    clearLabel = "Clear search",
    ...rest
  },
  ref,
) {
  return (
    <div className={cx("group/search relative", containerClassName)}>
      <Icon
        name="search"
        size={size === "sm" ? 13 : 14}
        className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-ink3 transition-colors duration-150 group-focus-within/search:text-accent"
      />
      <Input
        ref={ref}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder ?? "Search…"}
        className={cx(
          // Input 基类写死 h-[34px]/rounded-[9px]，没有 tailwind-merge 时 sm 档需 important。
          size === "sm" ? "!h-[30px] !rounded-[8px] pl-8 text-[12px]" : "h-[34px] pl-8.5",
          value ? "pr-7" : "pr-3",
          className,
        )}
        {...rest}
      />
      <AnimatePresence initial={false}>
        {value ? (
          <motion.button
            key="clear"
            type="button"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.65 }}
            whileTap={{ scale: 0.85 }}
            transition={springs.snappy}
            onClick={() => onChange("")}
            aria-label={clearLabel}
            className="absolute right-1.5 top-1/2 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors hover:bg-well hover:text-ink"
          >
            <Icon name="close" size={11} />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export function Textarea({ className, error, ...rest }: TextareaProps) {
  return (
    <textarea
      aria-invalid={error || rest["aria-invalid"]}
      className={cx(
        "w-full resize-none rounded-[10px] border bg-well px-3 py-2.5 text-[13px] leading-5 text-ink shadow-[var(--shadow-inset)] transition-[border-color,background-color] duration-150 dark:bg-black/30",
        "placeholder:text-ink3 focus:bg-surface focus:outline-none dark:focus:bg-raised/70",
        error
          ? "border-bad/60 focus:border-bad"
          : "border-line-strong/75 hover:border-line-strong focus:border-accent-fill",
        className,
      )}
      {...rest}
    />
  );
}

export interface SelectOption<T extends string = string> {
  value: T;
  label: ReactNode;
  /** 选项行右侧的辅助信息（如量化规格），仅出现在弹层选项行，不进入触发器。 */
  meta?: ReactNode;
  disabled?: boolean;
}

export interface SelectGroup<T extends string = string> {
  key: string;
  label?: ReactNode;
  options: SelectOption<T>[];
}

export function Select<T extends string>({
  value,
  options,
  groups,
  onChange,
  icon,
  placeholder,
  size = "md",
  direction = "down",
  align = "left",
  className,
  menuWidth,
  ghost = false,
  hideMenuScrollbar = false,
}: {
  value: T;
  /** 扁平选项列表；传入 `groups` 时以 `groups` 为准。 */
  options?: SelectOption<T>[];
  /** 分组选项：弹层渲染组头，键盘导航跨组连续流动。 */
  groups?: SelectGroup<T>[];
  onChange: (value: T) => void;
  icon?: IconName;
  placeholder?: string;
  /** xs=28px / sm=30px / md=34px（默认）；xs、sm 与 Composer 工具栏 sm/md 档严格等高。 */
  size?: "xs" | "sm" | "md";
  /** 弹层垂直方向：控件贴近视口底部（如 Composer）时用 "up"。 */
  direction?: "down" | "up";
  /** 弹层水平对齐：控件贴近容器右缘时用 "right"，避免溢出。 */
  align?: "left" | "right";
  className?: string;
  menuWidth?: number | string;
  /** Ghost-first 无边框触发器：透明描边与底、悬停浮现轻中性底、展开克制着墨，
   *  与 Composer 工具栏 Ghost 原子（AttachButton / ComposerToggle）同构；
   *  工具栏内与 Ghost 原子同排的辅助下拉用 true。默认 false（带描边表面）。 */
  ghost?: boolean;
  /** 隐藏弹层列表的可见滚动条；overflow-y 保留，滚轮 / 触控板仍可滚动。
   *  WKWebView 下内容未溢出也会因入场动画的尺寸重算画出滚动条，用 true 压掉。 */
  hideMenuScrollbar?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const listId = useId();
  const close = useCallback(() => {
    setOpen(false);
    setHoveredIdx(null);
  }, []);
  const ref = useClickOutside<HTMLDivElement>(close);
  useOverlayEscape(open, close);

  const flatOptions = groups ? groups.flatMap((group) => group.options) : options ?? [];
  const selectedIndex = flatOptions.findIndex((item) => item.value === value);
  const selected = selectedIndex >= 0 ? flatOptions[selectedIndex] : undefined;

  useEffect(() => {
    if (open) {
      setHoveredIdx(selectedIndex >= 0 ? selectedIndex : null);
    }
  }, [open, selectedIndex]);

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (flatOptions.length === 0) return;
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const dir = event.key === "ArrowDown" ? 1 : -1;
      let next = hoveredIdx ?? selectedIndex;
      for (let i = 0; i < flatOptions.length; i += 1) {
        next = (next + dir + flatOptions.length) % flatOptions.length;
        if (!flatOptions[next].disabled) {
          setHoveredIdx(next);
          break;
        }
      }
    } else if (event.key === "Enter" || event.key === " ") {
      if (hoveredIdx !== null && flatOptions[hoveredIdx] && !flatOptions[hoveredIdx].disabled) {
        event.preventDefault();
        onChange(flatOptions[hoveredIdx].value);
        close();
      }
    }
  };

  // 分组模式按组渲染 section；选项高亮索引跨组连续，与键盘导航同一口径。
  let sectionOffset = 0;
  const sections = groups
    ? groups.map((group) => {
        const section = {
          key: group.key,
          label: group.label,
          options: group.options,
          start: sectionOffset,
        };
        sectionOffset += group.options.length;
        return section;
      })
    : [{ key: "__flat__", label: undefined, options: flatOptions, start: 0 }];

  const renderOption = (option: SelectOption<T>, idx: number) => {
    const active = option.value === value;
    const highlighted = hoveredIdx === idx && !option.disabled;
    return (
      <button
        key={option.value}
        type="button"
        role="option"
        aria-selected={active}
        disabled={option.disabled}
        onMouseEnter={() => !option.disabled && setHoveredIdx(idx)}
        onClick={() => {
          onChange(option.value);
          close();
        }}
        className={cx(
          "relative flex h-[30px] w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 text-left text-[12px] transition-colors duration-100",
          option.disabled
            ? "cursor-not-allowed text-ink3/45"
            : active
              ? "font-medium text-ink"
              : "text-ink2 hover:text-ink",
        )}
      >
        {highlighted ? (
          <motion.span
            layoutId={`${listId}-highlight`}
            transition={springs.smooth}
            aria-hidden="true"
            className={cx(
              "pointer-events-none absolute inset-0 rounded-[7px]",
              active
                ? "bg-accent-soft"
                : "bg-[color-mix(in_oklab,var(--ink)_6.5%,transparent)]",
            )}
          />
        ) : active ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[7px] bg-accent-soft"
          />
        ) : null}
        <span className="relative z-10 min-w-0 flex-1 truncate">{option.label}</span>
        {option.meta != null ? (
          <span className="relative z-10 shrink-0 font-mono text-[10px] text-ink3">
            {option.meta}
          </span>
        ) : null}
        {active ? (
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={springs.bouncy}
            className="relative z-10 inline-flex shrink-0 text-accent"
          >
            <Icon name="check" size={12} strokeWidth={2.2} />
          </motion.span>
        ) : null}
      </button>
    );
  };

  return (
    <div className={cx("relative inline-block", className)} ref={ref}>
      <motion.button
        type="button"
        whileTap={{ scale: 0.985 }}
        transition={springs.tactile}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={cx(
          "inline-flex w-full cursor-pointer items-center justify-between gap-2 border text-left transition-[border-color,background-color] duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring",
          size === "xs"
            ? "h-[28px] rounded-[8px] px-2 text-[11.5px]"
            : size === "sm"
              ? "h-[30px] rounded-[8px] px-2.5 text-[12px]"
              : "h-[34px] rounded-[9px] px-3 text-[13px]",
          // ghost 与 Composer 工具栏 Ghost 原子（AttachButton / ComposerToggle）同构：
          // 透明描边与底、悬停浮现轻中性底，展开时克制着墨（极淡 accent 底）。
          ghost
            ? open
              ? "border-transparent bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--accent-fill)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--accent-fill)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--accent-fill)_23%,transparent)]"
              : "border-transparent bg-transparent text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink dark:hover:bg-white/[0.07]"
            : cx(
                "bg-surface text-ink shadow-[var(--shadow-control)] hover:border-line-strong hover:bg-well/40 dark:bg-white/[0.04] dark:hover:bg-white/[0.07]",
                open ? "border-accent-line" : "border-line-strong/75",
              ),
        )}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          {icon ? (
            <Icon
              name={icon}
              size={size === "xs" ? 12 : size === "sm" ? 12.5 : 13.5}
              className={cx("shrink-0 transition-colors", open ? "text-accent" : "text-ink3")}
            />
          ) : null}
          <span
            className={cx(
              "truncate",
              // ghost 时选中值继承按钮色（闭合态 ink2 / 悬停与展开态 ink），
              // 避免 text-ink 覆盖使按钮上的 text-ink2 hover:text-ink 成为死类
              selected ? (ghost ? undefined : "text-ink") : "text-ink3",
            )}
          >
            {selected ? selected.label : placeholder ?? "Select…"}
          </span>
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={springs.snappy}
          className="inline-flex shrink-0 text-ink3"
        >
          <Icon name="chevronDown" size={11} />
        </motion.span>
      </motion.button>
      <Popover
        open={open}
        direction={direction}
        className={cx(
          "absolute z-40 min-w-full",
          align === "right" ? "right-0" : "left-0",
          direction === "up" ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]",
        )}
      >
        <div
          role="listbox"
          className={cx(
            "max-h-[240px] overflow-y-auto",
            // WKWebView 下内容未溢出也会因入场动画的尺寸重算画出滚动条；
            // hideMenuScrollbar 压掉可见滚动条，overflow-y-auto 保留（滚轮 / 触控板仍可滚）。
            hideMenuScrollbar && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          )}
          style={menuWidth ? { width: menuWidth } : undefined}
          onMouseLeave={() => setHoveredIdx(selectedIndex >= 0 ? selectedIndex : null)}
        >
          {sections.map((section, sectionIdx) => (
            <div key={section.key}>
              {section.label != null ? (
                <div
                  aria-hidden="true"
                  className={cx(
                    "px-2.5 pb-1 text-[10.5px] font-semibold tracking-[0.06em] text-ink3",
                    sectionIdx === 0 ? "pt-1" : "pt-2.5",
                  )}
                >
                  {section.label}
                </div>
              ) : null}
              {section.options.map((option, idx) => renderOption(option, section.start + idx))}
            </div>
          ))}
        </div>
      </Popover>
    </div>
  );
}

export function Slider({
  value,
  min,
  max,
  step = 0.01,
  onChange,
  label,
  className,
  showValue,
  formatValue,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  className?: string;
  /** 拖动或悬停时在滑块上方浮现当前读数胶囊。 */
  showValue?: boolean;
  formatValue?: (value: number) => string;
}) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const span = max - min || 1;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  const formatted = formatValue ? formatValue(value) : value.toFixed(step >= 1 ? 0 : 2);

  return (
    <div
      className={cx("group relative flex h-6 w-full items-center", className)}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {showValue && (dragging || hovered) ? (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.9 }}
            transition={springs.snappy}
            className="num pointer-events-none absolute -top-7 z-20 -translate-x-1/2 rounded-[6px] border border-line-strong bg-raised px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-ink shadow-[var(--shadow-control)]"
            style={{ left: `clamp(14px, ${pct}%, calc(100% - 14px))` }}
          >
            {formatted}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <div className="relative h-[5px] w-full overflow-hidden rounded-full bg-well shadow-[var(--shadow-inset)]">
        <div
          className="h-full rounded-full bg-accent-fill transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>
      <motion.div
        aria-hidden="true"
        animate={{
          scale: dragging ? 1.24 : hovered ? 1.12 : 1,
          boxShadow: dragging
            ? "0 0 0 5px var(--accent-soft), 0 2px 6px rgba(0,0,0,0.22)"
            : hovered
              ? "0 0 0 3px var(--accent-soft), 0 1px 4px rgba(0,0,0,0.2)"
              : "0 1px 3px rgba(0,0,0,0.22)",
        }}
        transition={springs.snappy}
        className="pointer-events-none absolute top-1/2 h-[15px] w-[15px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white dark:border-white/20"
        style={{ left: `clamp(7.5px, ${pct}%, calc(100% - 7.5px))` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-label={label}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(event) => onChange(Number(event.target.value))}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      />
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onPointerDown={() => !disabled && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative flex h-[22px] w-[40px] shrink-0 cursor-pointer items-center rounded-full border p-[2px] transition-[background-color,border-color,box-shadow] duration-200 outline-none",
        "focus-visible:ring-[3px] focus-visible:ring-accent-ring disabled:cursor-not-allowed disabled:opacity-40",
        checked
          ? "justify-end border-transparent bg-accent-fill shadow-[0_0_0_2px_var(--accent-soft),inset_0_1px_1px_rgba(255,255,255,0.25)]"
          : "justify-start border-line-strong/80 bg-[color-mix(in_oklab,var(--ink3)_28%,transparent)] shadow-[var(--shadow-inset)]",
      )}
    >
      <motion.span
        layout
        transition={springs.snappy}
        animate={{
          width: pressed ? 20 : 16,
        }}
        className="block h-[16px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.24),0_0_0_0.5px_rgba(0,0,0,0.06)]"
      />
    </button>
  );
}

export function Checkbox({
  checked,
  onChange,
  label,
  disabled,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cx(
        "inline-flex items-center gap-2 text-[12.5px] text-ink2 transition-colors select-none",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:text-ink",
      )}
    >
      <motion.span
        whileTap={disabled ? undefined : { scale: 0.88 }}
        transition={springs.tactile}
        className={cx(
          "flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-[5.5px] border transition-[background-color,border-color,box-shadow] duration-150",
          checked
            ? "border-transparent bg-accent text-on-accent shadow-[0_1px_2px_rgba(0,0,0,0.14),0_0_0_2px_var(--accent-soft)]"
            : "border-line-strong bg-surface shadow-[var(--shadow-inset)]",
        )}
      >
        <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <motion.path
            d="M2.2 6.3 4.8 8.9 9.8 3.2"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={false}
            animate={{
              pathLength: checked ? 1 : 0,
              opacity: checked ? 1 : 0,
            }}
            transition={{
              pathLength: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
              opacity: { duration: 0.1 },
            }}
          />
        </svg>
      </motion.span>
      <input
        id={id}
        type="checkbox"
        disabled={disabled}
        className="sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
  size = "md",
  variant = "surface",
}: {
  value: T;
  options: Array<{ value: T; label: ReactNode; icon?: IconName; disabled?: boolean }>;
  onChange: (value: T) => void;
  className?: string;
  size?: "sm" | "md";
  variant?: "surface" | "accent";
}) {
  const segId = useId();
  return (
    <div
      role="tablist"
      className={cx(
        "tactile-trough relative inline-flex items-center gap-0.5 rounded-[11px] p-[3px]",
        className,
      )}
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <motion.button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            whileTap={option.disabled ? undefined : { scale: 0.96 }}
            transition={springs.tactile}
            onClick={() => onChange(option.value)}
            disabled={option.disabled}
            className={cx(
              "relative inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
              size === "sm" ? "h-[24px] px-2.5 text-[11.5px]" : "h-[28px] px-3 text-[12.5px]",
              active
                ? variant === "accent"
                  ? "text-on-accent"
                  : "text-ink"
                : "text-ink2 hover:text-ink",
              option.disabled && "cursor-not-allowed opacity-40 hover:text-ink2",
            )}
          >
            {active ? (
              <motion.span
                layoutId={`${segId}-pill`}
                transition={springs.smooth}
                aria-hidden="true"
                className={cx(
                  "pointer-events-none absolute inset-0 rounded-[8px]",
                  variant === "accent" ? "btn-primary" : "tactile-keycap",
                )}
              />
            ) : null}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {option.icon ? <Icon name={option.icon} size={12.5} /> : null}
              {option.label}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-ink2">{label}</span>
        {hint ? <span className="text-[11px] text-ink3">{hint}</span> : null}
      </span>
      {children}
      <AnimatePresence initial={false}>
        {error ? (
          <motion.span
            initial={{ opacity: 0, height: 0, y: -2 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0, y: -2 }}
            transition={springs.snappy}
            className="mt-1 block overflow-hidden text-[11px] font-medium text-bad"
          >
            {error}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </label>
  );
}
