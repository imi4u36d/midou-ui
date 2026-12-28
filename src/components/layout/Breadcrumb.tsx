// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { Fragment, type ReactNode } from "react";

import { Icon, type IconName } from "../../core/icon";
import { cx } from "../../core/utils";

export interface BreadcrumbItem {
  label: ReactNode;
  icon?: IconName;
  onClick?: () => void;
  href?: string;
  active?: boolean;
}

export interface BreadcrumbProps {
  items: readonly BreadcrumbItem[];
  separator?: ReactNode;
  size?: "sm" | "md";
  ariaLabel?: string;
  className?: string;
}

/**
 * 语义化面包屑导航：使用 <nav><ol><li>，末项或 active 项自动标注 aria-current="page"。
 */
export function Breadcrumb({
  items,
  separator = "/",
  size = "md",
  ariaLabel = "Breadcrumb",
  className,
}: BreadcrumbProps) {
  const isSm = size === "sm";
  const iconSize = isSm ? 12 : 13;

  return (
    <nav aria-label={ariaLabel} className={cx("min-w-0", className)}>
      <ol
        className={cx(
          "m-0 flex list-none flex-wrap items-center p-0 text-ink3",
          isSm ? "gap-1.5 text-[11.5px]" : "gap-2 text-[12.5px]",
        )}
      >
        {items.map((item, idx) => {
          const isCurrent = item.active ?? idx === items.length - 1;
          const content = (
            <span className="inline-flex min-w-0 items-center gap-1">
              {item.icon ? (
                <Icon name={item.icon} size={iconSize} weight="regular" className="shrink-0" />
              ) : null}
              <span className="truncate">{item.label}</span>
            </span>
          );

          return (
            <Fragment key={idx}>
              <li className="inline-flex min-w-0 items-center">
                {isCurrent ? (
                  <span
                    aria-current="page"
                    className="inline-flex min-w-0 items-center font-medium text-ink"
                  >
                    {content}
                  </span>
                ) : item.href ? (
                  <a
                    href={item.href}
                    onClick={item.onClick}
                    className="inline-flex min-w-0 items-center rounded-[4px] text-ink3 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-ring"
                  >
                    {content}
                  </a>
                ) : item.onClick ? (
                  <button
                    type="button"
                    onClick={item.onClick}
                    className="inline-flex min-w-0 cursor-pointer items-center rounded-[4px] text-ink3 transition-colors outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-accent-ring"
                  >
                    {content}
                  </button>
                ) : (
                  <span className="inline-flex min-w-0 items-center">{content}</span>
                )}
              </li>
              {idx < items.length - 1 ? (
                <li aria-hidden="true" className="inline-flex shrink-0 select-none items-center text-ink3/65">
                  {separator}
                </li>
              ) : null}
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
