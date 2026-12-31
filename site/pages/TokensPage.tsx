// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";
import { motion } from "motion/react";

import {
  Button,
  Card,
  Grid,
  ICON_NAMES,
  Icon,
  SearchInput,
  Segmented,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  copyText,
  springs,
  toast,
  useTheme,
  type IconWeight,
} from "../../src";
import { ACCENT_PRESET_DOCS, SPRING_DOCS, TOKEN_DOCS } from "../../metadata";
import { SpringCurveSvg } from "../components/SpringCurveSvg";

export function TokensPage() {
  const { accent, setAccent, iconWeight, setIconWeight } = useTheme();
  const [tokenGroup, setTokenGroup] = useState("all");
  const [iconQuery, setIconQuery] = useState("");
  const [fired, setFired] = useState(false);

  const filteredTokens = useMemo(
    () => (tokenGroup === "all" ? TOKEN_DOCS : TOKEN_DOCS.filter((t) => t.group === tokenGroup)),
    [tokenGroup],
  );

  const filteredIcons = useMemo(() => {
    const q = iconQuery.trim().toLowerCase();
    return q ? ICON_NAMES.filter((n) => n.toLowerCase().includes(q)) : ICON_NAMES;
  }, [iconQuery]);

  return (
    <div className="space-y-12">
      <div className="space-y-1.5 border-b border-line pb-5">
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-ink">令牌、弹簧与图标</h1>
        <p className="text-[13.5px] text-ink2">
          7 套强调色预设、语义 CSS 变量、6 条统一阻尼弹簧与 {ICON_NAMES.length} 枚 Phosphor 语义图标。
        </p>
      </div>

      {/* 7 套强调色 */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-ink">强调色预设（data-accent）</h2>
        <Grid cols="auto" minItemWidth={260} gap="sm">
          {ACCENT_PRESET_DOCS.map((preset) => {
            const active = accent === preset.id;
            return (
              <Card
                key={preset.id}
                data-accent={preset.id}
                padding="sm"
                selected={active}
                className="flex items-center justify-between gap-3 rounded-[10px]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                    <span className="h-3 w-3 shrink-0 rounded-full bg-accent-fill" />
                    <span>{preset.label}</span>
                    <span className="font-mono text-[11px] font-normal text-ink3">{preset.id}</span>
                  </div>
                  <p className="mt-1 truncate text-[11.5px] text-ink3">{preset.mood}</p>
                </div>
                <Button
                  size="xs"
                  variant={active ? "primary" : "outline"}
                  onClick={() => {
                    setAccent(preset.id);
                    toast.success(`已切换主题：${preset.label}`);
                  }}
                >
                  {active ? "当前" : "应用"}
                </Button>
              </Card>
            );
          })}
        </Grid>
      </section>

      {/* 语义令牌表 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-ink">语义 Token</h2>
          <Segmented
            size="xs"
            value={tokenGroup}
            onChange={setTokenGroup}
            options={[
              { value: "all", label: "全部" },
              { value: "surface", label: "表面" },
              { value: "ink", label: "文字" },
              { value: "border", label: "边框" },
              { value: "accent", label: "强调" },
              { value: "semantic", label: "状态" },
            ]}
          />
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>变量</TableHead>
              <TableHead>Tailwind 类</TableHead>
              <TableHead>Light</TableHead>
              <TableHead>Dark</TableHead>
              <TableHead>用途</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredTokens.map((t) => (
              <TableRow
                key={t.name}
                interactive
                onClick={() => {
                  const val = t.tailwindClass ?? `var(${t.name})`;
                  void copyText(val);
                  toast.success("已复制令牌", val);
                }}
              >
                <TableCell mono nowrap className="text-[12px] text-ink">
                  <span className="inline-flex items-center gap-2">
                    {t.group !== "shadow" && t.group !== "radius" ? (
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-[4px] border border-line-strong"
                        style={{ background: `var(${t.name})` }}
                      />
                    ) : null}
                    {t.name}
                  </span>
                </TableCell>
                <TableCell mono nowrap className="text-[11.5px] text-accent">
                  {t.tailwindClass ?? "—"}
                </TableCell>
                <TableCell mono nowrap muted className="text-[11px]">
                  {t.lightValue}
                </TableCell>
                <TableCell mono nowrap muted className="text-[11px]">
                  {t.darkValue}
                </TableCell>
                <TableCell>{t.usage}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      {/* 弹簧曲线 */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-ink">物理弹簧预设（springs）</h2>
          <Button size="xs" variant="outline" icon="refresh" onClick={() => setFired((v) => !v)}>
            {fired ? "复位" : "同步发射"}
          </Button>
        </div>

        <Card padding="none" className="divide-y divide-line overflow-hidden">
          {SPRING_DOCS.map((sp) => (
            <div key={sp.name} className="grid grid-cols-1 items-center gap-4 px-4 py-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[12.5px] font-semibold text-accent">
                    springs.{sp.name}
                  </span>
                  <span className="font-mono text-[10.5px] text-ink3">
                    {sp.stiffness}/{sp.damping}/{sp.mass}
                  </span>
                </div>
                <div className="mt-0.5 text-[11.5px] text-ink3">{sp.usage}</div>
              </div>
              <div className="flex justify-center md:col-span-3">
                <SpringCurveSvg
                  stiffness={sp.stiffness}
                  damping={sp.damping}
                  mass={sp.mass}
                  className="h-[34px] w-[120px]"
                />
              </div>
              <div className="md:col-span-5">
                <div className="h-7 w-full overflow-hidden rounded-full border border-line bg-well px-1 py-1">
                  <motion.div
                    animate={{ x: fired ? "calc(100% - 36px)" : "0px" }}
                    transition={springs[sp.name]}
                    className="h-full w-full"
                  >
                    <span className="spring-puck block h-full w-9 rounded-full" />
                  </motion.div>
                </div>
              </div>
            </div>
          ))}
        </Card>
      </section>

      {/* 78 图标 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-ink">
            全部 {ICON_NAMES.length} 枚语义图标
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={iconQuery}
              onChange={setIconQuery}
              size="sm"
              placeholder="搜索图标…"
              containerClassName="w-[180px]"
            />
            <Segmented<IconWeight>
              size="xs"
              value={iconWeight}
              onChange={setIconWeight}
              options={[
                { value: "regular", label: "regular" },
                { value: "duotone", label: "duotone" },
                { value: "bold", label: "bold" },
                { value: "fill", label: "fill" },
              ]}
            />
          </div>
        </div>

        <Grid cols="auto" minItemWidth={92} gap="sm">
          {filteredIcons.map((name) => (
            <Card
              key={name}
              variant="interactive"
              padding="none"
              onClick={() => {
                const jsx = `<Icon name="${name}" />`;
                void copyText(jsx);
                toast.success("已复制 JSX", jsx);
              }}
              className="flex flex-col items-center gap-1.5 rounded-[8px] px-1.5 py-2.5 text-ink2 hover:border-accent-line hover:text-accent"
            >
              <Icon name={name} size={18} />
              <span className="max-w-full truncate font-mono text-[9.5px] text-ink3">{name}</span>
            </Card>
          ))}
        </Grid>
      </section>
    </div>
  );
}
