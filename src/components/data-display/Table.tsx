// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import {
  createContext,
  useContext,
  useMemo,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type TdHTMLAttributes,
  type ThHTMLAttributes,
} from "react";

import type { IconName } from "../../core/icon";
import { cx, isNestedInteractive } from "../../core/utils";
import { Empty } from "../overlays/overlays";

export type TableSize = "sm" | "md";
export type TableAlign = "left" | "center" | "right";

interface TableContextValue {
  size: TableSize;
  striped: boolean;
  stickyHeader: boolean;
}

const TableContext = createContext<TableContextValue>({
  size: "md",
  striped: false,
  stickyHeader: false,
});

const alignClass: Record<TableAlign, string> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export interface TableProps extends HTMLAttributes<HTMLDivElement> {
  size?: TableSize;
  bordered?: boolean;
  striped?: boolean;
  stickyHeader?: boolean;
  maxHeight?: number | string;
  caption?: ReactNode;
}

/**
 * 通用数据表格容器：支持紧凑/常规密度、斑马纹、吸顶表头、横向滚动与无外框嵌入 Card。
 */
export function Table({
  size = "md",
  bordered = true,
  striped = false,
  stickyHeader = false,
  maxHeight,
  caption,
  className,
  style,
  children,
  ...rest
}: TableProps) {
  const ctx = useMemo<TableContextValue>(
    () => ({ size, striped, stickyHeader }),
    [size, striped, stickyHeader],
  );

  const tableNode = (
    <table className="w-full border-collapse text-left">
      {caption ? (
        <caption className="caption-bottom border-t border-line px-4 py-2 text-left text-[11.5px] text-ink3">
          {caption}
        </caption>
      ) : null}
      {children}
    </table>
  );

  return (
    <TableContext.Provider value={ctx}>
      <div
        className={cx(
          "w-full",
          bordered &&
            "overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface",
          className,
        )}
        style={style}
        {...rest}
      >
        <div
          className={cx(
            "code-scroll w-full",
            maxHeight !== undefined ? "overflow-auto" : "overflow-x-auto",
          )}
          style={maxHeight !== undefined ? { maxHeight } : undefined}
        >
          {tableNode}
        </div>
      </div>
    </TableContext.Provider>
  );
}

export type TableHeaderProps = HTMLAttributes<HTMLTableSectionElement>;

export function TableHeader({ className, children, ...rest }: TableHeaderProps) {
  return (
    <thead
      className={cx("border-b border-line bg-well/35", className)}
      {...rest}
    >
      {children}
    </thead>
  );
}

export type TableBodyProps = HTMLAttributes<HTMLTableSectionElement>;

export function TableBody({ className, children, ...rest }: TableBodyProps) {
  const { striped } = useContext(TableContext);
  return (
    <tbody
      className={cx(
        "[&>tr:last-child]:border-b-0",
        striped && "[&>tr:nth-child(even)]:bg-well/28",
        className,
      )}
      {...rest}
    >
      {children}
    </tbody>
  );
}

export interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  interactive?: boolean;
  selected?: boolean;
}

export function TableRow({
  interactive,
  selected,
  onClick,
  onKeyDown,
  tabIndex,
  className,
  children,
  ...rest
}: TableRowProps) {
  const clickable = Boolean(onClick);
  const hoverable = Boolean(interactive || clickable);

  const handleClick = clickable
    ? (event: MouseEvent<HTMLTableRowElement>) => {
        if (isNestedInteractive(event.target, event.currentTarget)) return;
        onClick?.(event);
      }
    : undefined;

  const handleKeyDown = (event: KeyboardEvent<HTMLTableRowElement>) => {
    onKeyDown?.(event);
    if (!clickable || event.defaultPrevented || event.target !== event.currentTarget) {
      return;
    }
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.currentTarget.click();
    }
  };

  return (
    <tr
      tabIndex={clickable ? (tabIndex ?? 0) : tabIndex}
      aria-selected={selected || undefined}
      onClick={handleClick}
      onKeyDown={clickable || onKeyDown ? handleKeyDown : undefined}
      className={cx(
        "border-b border-line/65 transition-colors duration-150",
        hoverable && "hover:bg-well/50",
        clickable &&
          "cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-ring",
        selected && "bg-accent-soft/60 hover:bg-accent-soft/80",
        className,
      )}
      {...rest}
    >
      {children}
    </tr>
  );
}

export interface TableHeadProps
  extends Omit<ThHTMLAttributes<HTMLTableCellElement>, "align" | "width"> {
  align?: TableAlign;
  width?: number | string;
  mono?: boolean;
  nowrap?: boolean;
  muted?: boolean;
}

export function TableHead({
  align = "left",
  width,
  mono,
  nowrap = true,
  muted,
  className,
  style,
  children,
  ...rest
}: TableHeadProps) {
  const { size, stickyHeader } = useContext(TableContext);
  return (
    <th
      scope="col"
      className={cx(
        "font-medium",
        size === "sm" ? "px-3 py-2 text-[10.5px]" : "px-4 py-2.5 text-[11px]",
        muted ? "text-ink3/80" : "text-ink3",
        alignClass[align],
        mono && "font-mono",
        nowrap && "whitespace-nowrap",
        stickyHeader && "sticky top-0 z-10 border-b border-line bg-well/95 backdrop-blur-sm",
        className,
      )}
      style={width !== undefined ? { width, ...style } : style}
      {...rest}
    >
      {children}
    </th>
  );
}

export interface TableCellProps
  extends Omit<TdHTMLAttributes<HTMLTableCellElement>, "align" | "width"> {
  align?: TableAlign;
  width?: number | string;
  mono?: boolean;
  nowrap?: boolean;
  muted?: boolean;
}

export function TableCell({
  align = "left",
  width,
  mono,
  nowrap,
  muted,
  className,
  style,
  children,
  ...rest
}: TableCellProps) {
  const { size } = useContext(TableContext);
  return (
    <td
      className={cx(
        "align-middle",
        size === "sm" ? "px-3 py-2 text-[12px]" : "px-4 py-2.5 text-[12.5px]",
        muted ? "text-ink3" : "text-ink2",
        alignClass[align],
        mono && "font-mono",
        nowrap && "whitespace-nowrap",
        className,
      )}
      style={width !== undefined ? { width, ...style } : style}
      {...rest}
    >
      {children}
    </td>
  );
}

export interface TableEmptyProps {
  colSpan: number;
  icon?: IconName;
  title: ReactNode;
  detail?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function TableEmpty({
  colSpan,
  icon = "search",
  title,
  detail,
  action,
  className,
}: TableEmptyProps) {
  return (
    <tr>
      <td colSpan={colSpan} className={cx("p-0", className)}>
        <Empty size="sm" icon={icon} title={title} detail={detail} action={action} />
      </td>
    </tr>
  );
}
