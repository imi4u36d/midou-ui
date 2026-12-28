// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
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
import { Spinner } from "../primitives/Button";
import { Kbd } from "../primitives/Kbd";

export type InputVisualSize = "xs" | "sm" | "md" | "lg";

const inputSizeClasses: Record<InputVisualSize, string> = {
  xs: "h-[28px] rounded-[8px] text-[12px]",
  sm: "h-[30px] rounded-[8px] text-[12px]",
  md: "h-[34px] rounded-[9px] text-[13px]",
  lg: "h-[40px] rounded-[10px] text-[14px]",
};

const inputPaddingX: Record<InputVisualSize, string> = {
  xs: "px-2.5",
  sm: "px-2.5",
  md: "px-3",
  lg: "px-3.5",
};

const inputIconPx: Record<InputVisualSize, number> = {
  xs: 12.5,
  sm: 13,
  md: 14,
  lg: 15.5,
};

function assignMergedRef<T>(
  ref: React.ForwardedRef<T>,
  localRef: React.MutableRefObject<T | null>,
) {
  return (node: T | null) => {
    localRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  };
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  error?: boolean;
  /** 字符串为组件视觉高度档位；数字则透传为原生 HTML input size 属性。 */
  size?: InputVisualSize | number;
  icon?: IconName;
  leading?: ReactNode;
  trailing?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  variant?: "default" | "ghost";
  containerClassName?: string;
  inputClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    containerClassName,
    inputClassName,
    error,
    size = "md",
    icon,
    leading,
    trailing,
    clearable = false,
    onClear,
    variant = "default",
    value,
    defaultValue,
    disabled,
    readOnly,
    onChange,
    ...rest
  },
  ref,
) {
  const localRef = useRef<HTMLInputElement | null>(null);
  const mergedRef = assignMergedRef(ref, localRef);
  const isNativeSize = typeof size === "number";
  const visualSize: InputVisualSize = isNativeSize ? "md" : size;
  const [innerHasValue, setInnerHasValue] = useState(() =>
    defaultValue !== undefined ? String(defaultValue).length > 0 : false,
  );
  const isControlled = value !== undefined;
  const hasValue = isControlled ? String(value).length > 0 : innerHasValue;
  const showClear = clearable && hasValue && !disabled && !readOnly;
  const needsWrapper = Boolean(icon || leading || trailing || clearable);

  const surfaceCls =
    variant === "ghost"
      ? cx(
          "border border-transparent bg-transparent text-ink transition-[border-color,background-color] duration-150",
          error
            ? "border-bad/60 focus-within:border-bad focus:border-bad"
            : "hover:bg-[color-mix(in_oklab,var(--ink)_5%,transparent)] focus-within:border-line-strong focus-within:bg-well/55 focus:border-line-strong focus:bg-well/55",
        )
      : cx(
          "border bg-well text-ink shadow-[var(--shadow-inset)] transition-[border-color,background-color] duration-150 dark:bg-black/30",
          error
            ? "border-bad/60 focus-within:border-bad focus:border-bad"
            : "border-line-strong/75 hover:border-line-strong focus-within:border-accent-fill focus-within:bg-surface focus:border-accent-fill focus:bg-surface dark:focus-within:bg-raised/70 dark:focus:bg-raised/70",
        );

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (!isControlled) {
      setInnerHasValue(event.target.value.length > 0);
    }
    onChange?.(event);
  };

  const handleClear = () => {
    const el = localRef.current;
    if (!isControlled) {
      setInnerHasValue(false);
    }
    if (el && (!isControlled || (!onClear && onChange))) {
      const setter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      )?.set;
      setter?.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    onClear?.();
    el?.focus();
  };

  if (!needsWrapper) {
    return (
      <input
        ref={mergedRef}
        size={isNativeSize ? size : undefined}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        onChange={onChange}
        aria-invalid={error || rest["aria-invalid"]}
        className={cx(
          "w-full placeholder:text-ink3 focus:outline-none disabled:cursor-not-allowed disabled:opacity-45",
          inputSizeClasses[visualSize],
          inputPaddingX[visualSize],
          surfaceCls,
          className,
          inputClassName,
        )}
        {...rest}
      />
    );
  }

  return (
    <div
      className={cx(
        "group/input flex w-full items-center gap-2",
        inputSizeClasses[visualSize],
        visualSize === "lg" ? "px-3" : "px-2.5",
        surfaceCls,
        disabled && "cursor-not-allowed opacity-45",
        className,
        containerClassName,
      )}
    >
      {leading ? (
        <span className="inline-flex shrink-0 items-center text-ink3">{leading}</span>
      ) : icon ? (
        <Icon
          name={icon}
          size={inputIconPx[visualSize]}
          className="shrink-0 text-ink3 transition-colors duration-150 group-focus-within/input:text-accent"
        />
      ) : null}
      <input
        ref={mergedRef}
        size={isNativeSize ? size : undefined}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        readOnly={readOnly}
        onChange={handleChange}
        aria-invalid={error || rest["aria-invalid"]}
        className={cx(
          "h-full min-w-0 flex-1 bg-transparent text-inherit placeholder:text-ink3 focus:outline-none disabled:cursor-not-allowed",
          inputClassName,
        )}
        {...rest}
      />
      <AnimatePresence initial={false}>
        {showClear ? (
          <motion.button
            key="clear"
            type="button"
            initial={{ opacity: 0, scale: 0.65 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.65 }}
            whileTap={{ scale: 0.85 }}
            transition={springs.snappy}
            onClick={handleClear}
            aria-label="Clear input"
            className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors hover:bg-[color-mix(in_oklab,var(--ink)_8%,transparent)] hover:text-ink"
          >
            <Icon name="close" size={11} />
          </motion.button>
        ) : null}
      </AnimatePresence>
      {trailing ? (
        <span className="inline-flex shrink-0 items-center text-ink3">{trailing}</span>
      ) : null}
    </div>
  );
});

export interface SearchInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "size"> {
  value: string;
  onChange: (value: string) => void;
  size?: InputVisualSize;
  shortcut?: string[];
  loading?: boolean;
  containerClassName?: string;
  clearLabel?: string;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  function SearchInput(
    {
      value,
      onChange,
      size = "md",
      shortcut,
      loading = false,
      containerClassName,
      className,
      placeholder,
      clearLabel = "Clear search",
      disabled,
      ...rest
    },
    ref,
  ) {
    const iconPx = inputIconPx[size];
    return (
      <div className={cx("group/search relative", containerClassName)}>
        <span className="pointer-events-none absolute left-2.5 top-1/2 z-10 inline-flex -translate-y-1/2 text-ink3 transition-colors duration-150 group-focus-within/search:text-accent">
          {loading ? (
            <Spinner size={iconPx} className="text-accent" />
          ) : (
            <Icon name="search" size={iconPx} />
          )}
        </span>
        <Input
          ref={ref}
          value={value}
          size={size}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder ?? "Search…"}
          className={cx(
            size === "lg" ? "pl-9" : "pl-8",
            value ? "pr-7" : shortcut?.length ? "pr-14" : "pr-3",
            className,
          )}
          {...rest}
        />
        <AnimatePresence initial={false}>
          {value && !disabled ? (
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
          ) : !value && shortcut && shortcut.length > 0 ? (
            <span className="pointer-events-none absolute right-2 top-1/2 inline-flex -translate-y-1/2">
              <Kbd keys={shortcut} size="xs" />
            </span>
          ) : null}
        </AnimatePresence>
      </div>
    );
  },
);

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
  autoResize?: boolean;
  maxRows?: number;
  showCount?: boolean;
  resizable?: boolean;
  containerClassName?: string;
  textareaClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    className,
    containerClassName,
    textareaClassName,
    error,
    autoResize = false,
    maxRows,
    showCount = false,
    resizable = false,
    value,
    defaultValue,
    maxLength,
    onChange,
    rows,
    ...rest
  },
  ref,
) {
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const mergedRef = assignMergedRef(ref, localRef);
  const [innerLength, setInnerLength] = useState(() =>
    defaultValue !== undefined ? String(defaultValue).length : 0,
  );
  const isControlled = value !== undefined;
  const charCount = isControlled ? String(value).length : innerLength;

  const syncHeight = useCallback(() => {
    const el = localRef.current;
    if (!autoResize || !el) return;
    el.style.height = "auto";
    const styles = window.getComputedStyle(el);
    const lineHeight = parseFloat(styles.lineHeight) || 20;
    const paddingY = (parseFloat(styles.paddingTop) || 0) + (parseFloat(styles.paddingBottom) || 0);
    const maxHeight = maxRows ? lineHeight * maxRows + paddingY : Infinity;
    const nextHeight = Math.min(el.scrollHeight, maxHeight);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > maxHeight ? "auto" : "hidden";
  }, [autoResize, maxRows]);

  useEffect(() => {
    syncHeight();
  }, [value, syncHeight]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (!isControlled) setInnerLength(event.target.value.length);
    if (autoResize) syncHeight();
    onChange?.(event);
  };

  const node = (
    <textarea
      ref={mergedRef}
      rows={rows}
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      onChange={handleChange}
      aria-invalid={error || rest["aria-invalid"]}
      className={cx(
        "w-full rounded-[10px] border bg-well px-3 py-2.5 text-[13px] leading-5 text-ink shadow-[var(--shadow-inset)] transition-[border-color,background-color] duration-150 dark:bg-black/30",
        resizable ? "resize-y" : "resize-none",
        "placeholder:text-ink3 focus:bg-surface focus:outline-none disabled:cursor-not-allowed disabled:opacity-45 dark:focus:bg-raised/70",
        error
          ? "border-bad/60 focus:border-bad"
          : "border-line-strong/75 hover:border-line-strong focus:border-accent-fill",
        showCount ? "block h-full pb-6" : className,
        textareaClassName,
      )}
      {...rest}
    />
  );

  if (!showCount) return node;

  return (
    <div className={cx("relative w-full", className, containerClassName)}>
      {node}
      <span className="num pointer-events-none absolute bottom-2 right-2.5 font-mono text-[10.5px] text-ink3">
        {maxLength !== undefined ? `${charCount}/${maxLength}` : charCount}
      </span>
    </div>
  );
});

export interface SelectOption<T extends string = string> {
  value: T;
  label: ReactNode;
  icon?: IconName;
  description?: ReactNode;
  /** 搜索过滤附加关键字（不渲染到 UI）。 */
  keywords?: string;
  /** 选项行右侧的辅助信息（如量化规格），仅出现在弹层选项行，不进入触发器。 */
  meta?: ReactNode;
  disabled?: boolean;
}

export interface SelectGroup<T extends string = string> {
  key: string;
  label?: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  options: SelectOption<T>[];
}

export interface SelectProps<T extends string = string> {
  value: T;
  /** 扁平选项列表；传入 `groups` 时以 `groups` 为准。 */
  options?: SelectOption<T>[];
  /** 分组选项：弹层渲染分段组头，键盘导航跨组连续流动。 */
  groups?: SelectGroup<T>[];
  onChange: (value: T) => void;
  icon?: IconName;
  placeholder?: string;
  /** xs=28px / sm=30px / md=34px（默认）。 */
  size?: "xs" | "sm" | "md";
  /** 弹层垂直方向：控件贴近视口底部时用 "up"。 */
  direction?: "down" | "up";
  /** 弹层水平对齐：控件贴近容器右缘时用 "right"，避免溢出。 */
  align?: "left" | "right";
  className?: string;
  menuWidth?: number | string;
  /** Ghost-first 无边框触发器：透明描边与底、悬停浮现轻中性底、展开克制着墨。 */
  ghost?: boolean;
  /** 隐藏弹层列表的可见滚动条；overflow-y 保留，滚轮 / 触控板仍可滚动。 */
  hideMenuScrollbar?: boolean;
  disabled?: boolean;
  error?: boolean;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: ReactNode;
  clearable?: boolean;
  onClear?: () => void;
  fullWidth?: boolean;
  /** 未显式传入 icon 时，是否自动显示选中项自带的 option.icon（默认 true）。 */
  showSelectedIcon?: boolean;
  ariaLabel?: string;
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
  disabled = false,
  error = false,
  searchable = false,
  searchPlaceholder = "Search…",
  emptyText = "No results",
  clearable = false,
  onClear,
  fullWidth = false,
  showSelectedIcon = true,
  ariaLabel,
}: SelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const listId = useId();
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setHoveredIdx(null);
    setSearchQuery("");
  }, []);
  const ref = useClickOutside<HTMLDivElement>(close);
  useOverlayEscape(open, close);

  const allFlatOptions = useMemo(
    () => (groups ? groups.flatMap((group) => group.options) : options ?? []),
    [groups, options],
  );
  const selected = useMemo(
    () => allFlatOptions.find((item) => item.value === value),
    [allFlatOptions, value],
  );

  const normalizedQuery = searchable ? searchQuery.trim().toLowerCase() : "";
  const matchesOption = useCallback(
    (option: SelectOption<T>) => {
      if (!normalizedQuery) return true;
      const haystack = [
        option.value,
        typeof option.label === "string" ? option.label : "",
        option.keywords ?? "",
        typeof option.description === "string" ? option.description : "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    },
    [normalizedQuery],
  );

  const sections = useMemo(() => {
    let offset = 0;
    const rawSections = groups
      ? groups.map((group) => ({
          key: group.key,
          label: group.label,
          icon: group.icon,
          badge: group.badge,
          options: group.options.filter(matchesOption),
        }))
      : [
          {
            key: "__flat__",
            label: undefined,
            icon: undefined,
            badge: undefined,
            options: allFlatOptions.filter(matchesOption),
          },
        ];

    return rawSections
      .filter((section) => section.options.length > 0)
      .map((section) => {
        const result = { ...section, start: offset };
        offset += section.options.length;
        return result;
      });
  }, [groups, allFlatOptions, matchesOption]);

  const flatOptions = useMemo(
    () => sections.flatMap((section) => section.options),
    [sections],
  );
  const selectedIndex = flatOptions.findIndex((item) => item.value === value);

  useEffect(() => {
    if (open) {
      setHoveredIdx(selectedIndex >= 0 ? selectedIndex : flatOptions.length > 0 ? 0 : null);
      if (searchable) {
        window.setTimeout(() => searchInputRef.current?.focus(), 20);
      }
    }
  }, [open, searchable]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open || !searchable) return;
    const firstEnabled = flatOptions.findIndex((opt) => !opt.disabled);
    setHoveredIdx(firstEnabled >= 0 ? firstEnabled : null);
  }, [normalizedQuery]); // eslint-disable-line react-hooks/exhaustive-deps

  const moveHighlight = (dir: 1 | -1) => {
    if (flatOptions.length === 0) return;
    let next = hoveredIdx ?? selectedIndex;
    if (next < 0) next = dir === 1 ? -1 : flatOptions.length;
    for (let i = 0; i < flatOptions.length; i += 1) {
      next = (next + dir + flatOptions.length) % flatOptions.length;
      if (!flatOptions[next].disabled) {
        setHoveredIdx(next);
        break;
      }
    }
  };

  const commitHighlighted = () => {
    if (hoveredIdx !== null && flatOptions[hoveredIdx] && !flatOptions[hoveredIdx].disabled) {
      onChange(flatOptions[hoveredIdx].value);
      close();
    }
  };

  const handleTriggerKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (!open && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    if (!open) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      commitHighlighted();
    }
  };

  const handleSearchKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      moveHighlight(event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      commitHighlighted();
    }
  };

  const showClear = clearable && !disabled && selected !== undefined && value !== "";
  const triggerIcon = icon ?? (showSelectedIcon ? selected?.icon : undefined);
  const triggerIconSize = size === "xs" ? 12 : size === "sm" ? 12.5 : 13.5;

  const renderOption = (option: SelectOption<T>, idx: number) => {
    const active = option.value === value;
    const highlighted = hoveredIdx === idx && !option.disabled;
    const hasDesc = option.description !== undefined && option.description !== null;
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
          "relative flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 text-left text-[12px] transition-colors duration-100",
          hasDesc ? "min-h-[38px] py-1.5" : "h-[30px]",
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
        {option.icon ? (
          <Icon
            name={option.icon}
            size={14}
            className={cx("relative z-10 shrink-0", active ? "text-accent" : "text-ink3")}
          />
        ) : null}
        <span className="relative z-10 min-w-0 flex-1">
          <span className="block truncate leading-tight">{option.label}</span>
          {hasDesc ? (
            <span className="mt-0.5 block truncate text-[10.5px] font-normal leading-tight text-ink3">
              {option.description}
            </span>
          ) : null}
        </span>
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
    <div
      className={cx("relative", fullWidth ? "block w-full" : "inline-block", className)}
      ref={ref}
    >
      <motion.button
        type="button"
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.985 }}
        transition={springs.tactile}
        onClick={() => {
          if (disabled) return;
          if (open) close();
          else setOpen(true);
        }}
        onKeyDown={handleTriggerKeyDown}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-invalid={error || undefined}
        className={cx(
          "inline-flex w-full items-center justify-between gap-2 border text-left transition-[border-color,background-color] duration-150 outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring disabled:cursor-not-allowed disabled:opacity-45",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
          size === "xs"
            ? "h-[28px] rounded-[8px] px-2 text-[11.5px]"
            : size === "sm"
              ? "h-[30px] rounded-[8px] px-2.5 text-[12px]"
              : "h-[34px] rounded-[9px] px-3 text-[13px]",
          ghost
            ? error
              ? "border-bad/60 bg-transparent text-ink"
              : open
                ? "border-transparent bg-[color-mix(in_oklab,var(--accent-fill)_11%,transparent)] text-ink hover:bg-[color-mix(in_oklab,var(--accent-fill)_17%,transparent)] dark:bg-[color-mix(in_oklab,var(--accent-fill)_16%,transparent)] dark:hover:bg-[color-mix(in_oklab,var(--accent-fill)_23%,transparent)]"
                : "border-transparent bg-transparent text-ink2 hover:bg-[color-mix(in_oklab,var(--ink)_5.5%,transparent)] hover:text-ink dark:hover:bg-white/[0.07]"
            : cx(
                "bg-surface text-ink shadow-[var(--shadow-control)] hover:bg-well/40 dark:bg-white/[0.04] dark:hover:bg-white/[0.07]",
                error
                  ? "border-bad/60 hover:border-bad"
                  : open
                    ? "border-accent-line"
                    : "border-line-strong/75 hover:border-line-strong",
              ),
        )}
      >
        <span className={cx("flex min-w-0 items-center gap-1.5", showClear && "pr-5")}>
          {triggerIcon ? (
            <Icon
              name={triggerIcon}
              size={triggerIconSize}
              className={cx("shrink-0 transition-colors", open ? "text-accent" : "text-ink3")}
            />
          ) : null}
          <span
            className={cx(
              "truncate",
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

      {showClear ? (
        <button
          type="button"
          aria-label="Clear selection"
          onClick={(event) => {
            event.stopPropagation();
            if (onClear) onClear();
            else onChange("" as T);
            close();
          }}
          className={cx(
            "absolute top-1/2 flex h-4 w-4 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-ink3 transition-colors hover:bg-well hover:text-ink",
            size === "xs" ? "right-[22px]" : size === "sm" ? "right-[24px]" : "right-[26px]",
          )}
        >
          <Icon name="close" size={10} />
        </button>
      ) : null}

      <Popover
        open={open}
        direction={direction}
        className={cx(
          "absolute z-40 min-w-full",
          align === "right" ? "right-0" : "left-0",
          direction === "up" ? "bottom-[calc(100%+6px)]" : "top-[calc(100%+6px)]",
        )}
      >
        <div style={menuWidth ? { width: menuWidth } : undefined}>
          {searchable ? (
            <div className="mb-1 border-b border-line px-1 pb-1.5 pt-0.5">
              <div className="flex h-[28px] items-center gap-1.5 rounded-[7px] bg-well px-2 text-[12px]">
                <Icon name="search" size={12} className="shrink-0 text-ink3" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  className="h-full min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink3 focus:outline-none"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    aria-label="Clear filter"
                    onClick={() => setSearchQuery("")}
                    className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full text-ink3 hover:text-ink"
                  >
                    <Icon name="close" size={10} />
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}
          <div
            role="listbox"
            className={cx(
              "max-h-[260px] overflow-y-auto",
              hideMenuScrollbar && "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
            )}
            onMouseLeave={() => setHoveredIdx(selectedIndex >= 0 ? selectedIndex : null)}
          >
            {sections.length === 0 ? (
              <div className="px-2.5 py-5 text-center text-[12px] text-ink3">{emptyText}</div>
            ) : (
              sections.map((section, sectionIdx) => (
                <div
                  key={section.key}
                  className={cx(sectionIdx > 0 && "mt-1 border-t border-line/70 pt-1.5")}
                >
                  {section.label != null || section.icon || section.badge != null ? (
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-between gap-2 px-2.5 pb-1 pt-1 text-[10.5px] font-semibold tracking-[0.04em] text-ink3"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {section.icon ? (
                          <Icon name={section.icon} size={11.5} className="shrink-0 text-ink3" />
                        ) : null}
                        <span className="truncate">{section.label}</span>
                      </span>
                      {section.badge != null ? (
                        <span className="num shrink-0 rounded-[5px] bg-well px-1.5 py-px font-mono text-[9.5px] font-medium text-ink3">
                          {section.badge}
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  {section.options.map((option, idx) => renderOption(option, section.start + idx))}
                </div>
              ))
            )}
          </div>
        </div>
      </Popover>
    </div>
  );
}

export interface SliderMark {
  value: number;
  label?: ReactNode;
}

export function Slider({
  value,
  min,
  max,
  step = 0.01,
  onChange,
  label,
  className,
  size = "md",
  disabled = false,
  marks,
  showMinMax = false,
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
  size?: "sm" | "md";
  disabled?: boolean;
  marks?: SliderMark[];
  showMinMax?: boolean;
  /** 拖动或悬停时在滑块上方浮现当前读数胶囊。 */
  showValue?: boolean;
  formatValue?: (value: number) => string;
}) {
  const [dragging, setDragging] = useState(false);
  const [hovered, setHovered] = useState(false);
  const span = max - min || 1;
  const pct = Math.min(100, Math.max(0, ((value - min) / span) * 100));
  const fmt = (v: number) => (formatValue ? formatValue(v) : v.toFixed(step >= 1 ? 0 : 2));
  const isSm = size === "sm";
  const thumbHalf = isSm ? 6 : 7.5;

  const track = (
    <div
      className={cx(
        "group relative flex w-full items-center",
        isSm ? "h-5" : "h-6",
        disabled && "opacity-45",
      )}
      onPointerEnter={() => !disabled && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <AnimatePresence>
        {showValue && !disabled && (dragging || hovered) ? (
          <motion.span
            initial={{ opacity: 0, y: 4, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 3, scale: 0.9 }}
            transition={springs.snappy}
            className="num pointer-events-none absolute -top-7 z-20 -translate-x-1/2 rounded-[6px] border border-line-strong bg-raised px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-ink shadow-[var(--shadow-control)]"
            style={{ left: `clamp(14px, ${pct}%, calc(100% - 14px))` }}
          >
            {fmt(value)}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <div
        className={cx(
          "relative w-full overflow-hidden rounded-full bg-well shadow-[var(--shadow-inset)]",
          isSm ? "h-[4px]" : "h-[5px]",
        )}
      >
        <div
          className="h-full rounded-full bg-accent-fill transition-[width] duration-75"
          style={{ width: `${pct}%` }}
        />
      </div>
      {marks?.length ? (
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2">
          {marks.map((mark) => {
            const markPct = Math.min(100, Math.max(0, ((mark.value - min) / span) * 100));
            const reached = mark.value <= value;
            return (
              <span
                key={mark.value}
                className={cx(
                  "absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors",
                  reached
                    ? "border-accent-fill bg-surface"
                    : "border-line-strong bg-well",
                )}
                style={{ left: `${markPct}%` }}
              />
            );
          })}
        </div>
      ) : null}
      <motion.div
        aria-hidden="true"
        animate={{
          scale: !disabled && dragging ? 1.24 : !disabled && hovered ? 1.12 : 1,
          boxShadow:
            !disabled && dragging
              ? "0 0 0 5px var(--accent-soft), 0 2px 6px rgba(0,0,0,0.22)"
              : !disabled && hovered
                ? "0 0 0 3px var(--accent-soft), 0 1px 4px rgba(0,0,0,0.2)"
                : "0 1px 3px rgba(0,0,0,0.22)",
        }}
        transition={springs.snappy}
        className={cx(
          "pointer-events-none absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/10 bg-white dark:border-white/20",
          isSm ? "h-[12px] w-[12px]" : "h-[15px] w-[15px]",
        )}
        style={{ left: `clamp(${thumbHalf}px, ${pct}%, calc(100% - ${thumbHalf}px))` }}
      />
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        onPointerDown={() => !disabled && setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        onChange={(event) => onChange(Number(event.target.value))}
        className={cx(
          "absolute inset-0 h-full w-full opacity-0",
          disabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      />
    </div>
  );

  if (!marks?.length && !showMinMax) {
    return className ? <div className={className}>{track}</div> : track;
  }

  return (
    <div className={cx("w-full", className)}>
      {track}
      {marks?.some((m) => m.label !== undefined) ? (
        <div className="relative mt-1 h-4 w-full text-[10.5px] text-ink3">
          {marks.map((mark) => {
            if (mark.label === undefined) return null;
            const markPct = Math.min(100, Math.max(0, ((mark.value - min) / span) * 100));
            return (
              <span
                key={mark.value}
                className="num absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${markPct}%` }}
              >
                {mark.label}
              </span>
            );
          })}
        </div>
      ) : showMinMax ? (
        <div className="num mt-0.5 flex items-center justify-between font-mono text-[10.5px] text-ink3">
          <span>{fmt(min)}</span>
          <span>{fmt(max)}</span>
        </div>
      ) : null}
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  disabled,
  loading = false,
  size = "md",
  label,
  text,
  description,
  labelPosition = "right",
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
  loading?: boolean;
  size?: "sm" | "md";
  /** 仅用于 aria-label 无障碍名称。 */
  label?: string;
  /** 可见文字标签。 */
  text?: ReactNode;
  description?: ReactNode;
  labelPosition?: "left" | "right";
  className?: string;
}) {
  const [pressed, setPressed] = useState(false);
  const id = useId();
  const isDisabled = Boolean(disabled || loading);
  const isSm = size === "sm";

  const control = (
    <button
      id={text || description ? id : undefined}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      onPointerDown={() => !isDisabled && setPressed(true)}
      onPointerUp={() => setPressed(false)}
      onPointerLeave={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onClick={() => onChange(!checked)}
      className={cx(
        "relative flex shrink-0 cursor-pointer items-center rounded-full border p-[2px] transition-[background-color,border-color,box-shadow] duration-200 outline-none",
        isSm ? "h-[18px] w-[32px]" : "h-[22px] w-[40px]",
        "focus-visible:ring-[3px] focus-visible:ring-accent-ring disabled:cursor-not-allowed disabled:opacity-40",
        checked
          ? "justify-end border-transparent bg-accent-fill shadow-[0_0_0_2px_var(--accent-soft),inset_0_1px_1px_rgba(255,255,255,0.25)]"
          : "justify-start border-line-strong/80 bg-[color-mix(in_oklab,var(--ink3)_28%,transparent)] shadow-[var(--shadow-inset)]",
        !(text || description) && className,
      )}
    >
      <motion.span
        layout
        transition={springs.snappy}
        animate={{
          width: isSm ? (pressed ? 15 : 12) : pressed ? 20 : 16,
        }}
        className={cx(
          "flex items-center justify-center rounded-full bg-white text-accent shadow-[0_1px_3px_rgba(0,0,0,0.24),0_0_0_0.5px_rgba(0,0,0,0.06)]",
          isSm ? "h-[12px]" : "h-[16px]",
        )}
      >
        {loading ? <Spinner size={isSm ? 8 : 10} className="text-ink2" /> : null}
      </motion.span>
    </button>
  );

  if (!text && !description) return control;

  const textBlock = (
    <span className="min-w-0">
      {text ? (
        <span className={cx("block font-medium text-ink", isSm ? "text-[12px]" : "text-[12.5px]")}>
          {text}
        </span>
      ) : null}
      {description ? (
        <span className="mt-0.5 block text-[11.5px] leading-[1.4] text-ink3">
          {description}
        </span>
      ) : null}
    </span>
  );

  return (
    <label
      htmlFor={id}
      className={cx(
        "inline-flex items-start gap-2.5 select-none",
        isDisabled ? "cursor-not-allowed opacity-55" : "cursor-pointer",
        className,
      )}
    >
      {labelPosition === "left" ? (
        <>
          {textBlock}
          <span className="mt-0.5">{control}</span>
        </>
      ) : (
        <>
          <span className="mt-0.5">{control}</span>
          {textBlock}
        </>
      )}
    </label>
  );
}

export function Checkbox({
  checked,
  indeterminate = false,
  onChange,
  label,
  description,
  size = "md",
  disabled,
  className,
}: {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (next: boolean) => void;
  label?: ReactNode;
  description?: ReactNode;
  size?: "sm" | "md";
  disabled?: boolean;
  className?: string;
}) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const isActive = checked || indeterminate;
  const isSm = size === "sm";

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      htmlFor={id}
      className={cx(
        "inline-flex gap-2 text-ink2 transition-colors select-none",
        description ? "items-start" : "items-center",
        isSm ? "text-[12px]" : "text-[12.5px]",
        disabled ? "cursor-not-allowed opacity-45" : "cursor-pointer hover:text-ink",
        className,
      )}
    >
      <motion.span
        whileTap={disabled ? undefined : { scale: 0.88 }}
        transition={springs.tactile}
        className={cx(
          "flex shrink-0 items-center justify-center rounded-[5.5px] border transition-[background-color,border-color,box-shadow] duration-150",
          Boolean(description) && "mt-0.5",
          isSm ? "h-[15px] w-[15px]" : "h-[17px] w-[17px]",
          isActive
            ? "border-transparent bg-accent text-on-accent shadow-[0_1px_2px_rgba(0,0,0,0.14),0_0_0_2px_var(--accent-soft)]"
            : "border-line-strong bg-surface shadow-[var(--shadow-inset)]",
        )}
      >
        <svg
          width={isSm ? "10" : "11"}
          height={isSm ? "10" : "11"}
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden="true"
        >
          {indeterminate ? (
            <motion.path
              d="M2.5 6h7"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              initial={false}
              animate={{ opacity: 1, pathLength: 1 }}
              transition={{ duration: 0.16 }}
            />
          ) : (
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
          )}
        </svg>
      </motion.span>
      <input
        ref={inputRef}
        id={id}
        type="checkbox"
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : checked}
        className="sr-only"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label || description ? (
        <span className="min-w-0">
          {label ? <span className="block">{label}</span> : null}
          {description ? (
            <span className="mt-0.5 block text-[11.5px] leading-[1.4] text-ink3">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </label>
  );
}

export interface SegmentedOption<T extends string = string> {
  value: T;
  label?: ReactNode;
  icon?: IconName;
  badge?: ReactNode;
  ariaLabel?: string;
  disabled?: boolean;
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  className,
  size = "md",
  variant = "surface",
  fullWidth = false,
  disabled = false,
}: {
  value: T;
  options: Array<SegmentedOption<T>>;
  onChange: (value: T) => void;
  className?: string;
  size?: "xs" | "sm" | "md";
  variant?: "surface" | "accent";
  fullWidth?: boolean;
  disabled?: boolean;
}) {
  const segId = useId();
  return (
    <div
      role="tablist"
      aria-disabled={disabled || undefined}
      className={cx(
        "tactile-trough relative items-center gap-0.5 rounded-[11px] p-[3px]",
        fullWidth ? "flex w-full" : "inline-flex",
        disabled && "opacity-55",
        className,
      )}
    >
      {options.map((option) => {
        const active = value === option.value;
        const optDisabled = Boolean(disabled || option.disabled);
        const isIconOnly =
          option.label === undefined ||
          option.label === null ||
          option.label === "" ||
          option.label === false;
        return (
          <motion.button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            aria-label={option.ariaLabel}
            whileTap={optDisabled ? undefined : { scale: 0.96 }}
            transition={springs.tactile}
            onClick={() => !optDisabled && onChange(option.value)}
            disabled={optDisabled}
            className={cx(
              "relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] font-medium whitespace-nowrap transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-accent-ring",
              fullWidth && "min-w-0 flex-1",
              size === "xs"
                ? isIconOnly
                  ? "h-[22px] w-[26px] px-0 text-[11px]"
                  : "h-[22px] px-2 text-[11px]"
                : size === "sm"
                  ? isIconOnly
                    ? "h-[24px] w-[28px] px-0 text-[11.5px]"
                    : "h-[24px] px-2.5 text-[11.5px]"
                  : isIconOnly
                    ? "h-[28px] w-[32px] px-0 text-[12.5px]"
                    : "h-[28px] px-3 text-[12.5px]",
              active
                ? variant === "accent"
                  ? "text-on-accent"
                  : "text-ink"
                : "text-ink2 hover:text-ink",
              optDisabled && "cursor-not-allowed opacity-40 hover:text-ink2",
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
              {option.icon ? (
                <Icon
                  name={option.icon}
                  size={size === "xs" ? 12 : isIconOnly ? 14 : 12.5}
                />
              ) : null}
              {!isIconOnly ? <span>{option.label}</span> : null}
              {option.badge !== undefined ? (
                <span
                  className={cx(
                    "num rounded-full px-1.5 py-px font-mono text-[9.5px] leading-none font-medium",
                    active
                      ? variant === "accent"
                        ? "bg-white/20 text-on-accent"
                        : "bg-accent-soft text-accent"
                      : "bg-[color-mix(in_oklab,var(--ink)_7%,transparent)] text-ink3",
                  )}
                >
                  {option.badge}
                </span>
              ) : null}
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
  description,
  error,
  required = false,
  layout = "vertical",
  children,
  className,
}: {
  label: ReactNode;
  hint?: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  layout?: "vertical" | "horizontal";
  children: ReactNode;
  className?: string;
}) {
  const feedback = (
    <AnimatePresence initial={false}>
      {error ? (
        <motion.span
          key="err"
          initial={{ opacity: 0, height: 0, y: -2 }}
          animate={{ opacity: 1, height: "auto", y: 0 }}
          exit={{ opacity: 0, height: 0, y: -2 }}
          transition={springs.snappy}
          className="mt-1 block overflow-hidden text-[11px] font-medium text-bad"
        >
          {error}
        </motion.span>
      ) : description ? (
        <span key="desc" className="mt-1 block text-[11px] leading-[1.4] text-ink3">
          {description}
        </span>
      ) : null}
    </AnimatePresence>
  );

  if (layout === "horizontal") {
    return (
      <label className={cx("flex items-start justify-between gap-4", className)}>
        <span className="w-[140px] shrink-0 pt-1.5">
          <span className="block text-[12.5px] font-medium text-ink2">
            {label}
            {required ? <span className="ml-0.5 text-bad">*</span> : null}
          </span>
          {hint ? <span className="mt-0.5 block text-[11px] text-ink3">{hint}</span> : null}
        </span>
        <span className="min-w-0 flex-1">
          {children}
          {feedback}
        </span>
      </label>
    );
  }

  return (
    <label className={cx("block", className)}>
      <span className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[12.5px] font-medium text-ink2">
          {label}
          {required ? <span className="ml-0.5 text-bad">*</span> : null}
        </span>
        {hint ? <span className="text-[11px] text-ink3">{hint}</span> : null}
      </span>
      {children}
      {feedback}
    </label>
  );
}
