// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  Card,
  Empty,
  Grid,
  Modal,
  Pill,
  Progress,
  SearchInput,
  Segmented,
  Tag,
  toast,
} from "../../src";
import type { RoutePage } from "../router";
import type { LocalModelItem } from "./studioData";
import { XRayTag } from "./XRayTag";

export function ModelsView({
  models,
  onModelsChange,
  onLoadModel,
  xray,
  onNavigate,
}: {
  models: LocalModelItem[];
  onModelsChange: (updater: (prev: LocalModelItem[]) => LocalModelItem[]) => void;
  onLoadModel: (name: string) => void;
  xray: boolean;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "installed" | "available">("all");
  const [downloading, setDownloading] = useState<Record<string, number>>({});
  const [confirmUnload, setConfirmUnload] = useState<LocalModelItem | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return models.filter((m) => {
      if (filter === "installed" && m.status === "available") return false;
      if (filter === "available" && m.status !== "available") return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.family.toLowerCase().includes(q) ||
        m.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [models, query, filter]);

  const startDownload = (model: LocalModelItem) => {
    if (downloading[model.id] !== undefined) return;
    setDownloading((prev) => ({ ...prev, [model.id]: 12 }));
    toast.info(`开始拉取 ${model.name}`, `${model.sizeGb} GB · ${model.quant}`);

    const interval = window.setInterval(() => {
      setDownloading((prev) => {
        const next = (prev[model.id] ?? 0) + 18;
        if (next >= 100) {
          window.clearInterval(interval);
          onModelsChange((list) =>
            list.map((x) => (x.id === model.id ? { ...x, status: "installed" } : x)),
          );
          toast.success(`${model.name} 下载完成`, "点击「加载到显存」即可开始对话");
          const copy = { ...prev };
          delete copy[model.id];
          return copy;
        }
        return { ...prev, [model.id]: next };
      });
    }, 320);
  };

  const handleLoad = (model: LocalModelItem) => {
    onModelsChange((list) =>
      list.map((x) => ({
        ...x,
        status: x.id === model.id ? "loaded" : x.status === "loaded" ? "installed" : x.status,
      })),
    );
    onLoadModel(model.name);
    toast.success(`已加载 ${model.name}`, `占用 ${model.sizeGb} GB · ${model.tps} tok/s`);
  };

  const handleConfirmUnload = () => {
    if (!confirmUnload) return;
    onModelsChange((list) =>
      list.map((x) => (x.id === confirmUnload.id ? { ...x, status: "installed" } : x)),
    );
    toast.info(`已卸载 ${confirmUnload.name}`, `释放 ${confirmUnload.sizeGb} GB 统一内存`);
    setConfirmUnload(null);
  };

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="xray-target flex flex-wrap items-center justify-between gap-3">
        <XRayTag
          enabled={xray}
          label="SearchInput + Segmented"
          docId="selection-controls"
          aiPrompt="使用 midou-ui 的 SearchInput 与 Segmented 实现实时筛选工具条。"
          onNavigate={onNavigate}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          size="sm"
          placeholder="搜索模型、量化或标签…"
          containerClassName="w-full sm:w-[260px]"
        />
        <Segmented
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: `全部 (${models.length})` },
            { value: "installed", label: "本地" },
            { value: "available", label: "可下载" },
          ]}
        />
      </div>

      {filtered.length === 0 ? (
        <Empty
          icon="models"
          title="没有匹配的模型"
          detail="尝试清空搜索词或切换筛选条件"
          action={<Button size="sm" onClick={() => { setQuery(""); setFilter("all"); }}>重置筛选</Button>}
        />
      ) : (
        <div className="xray-target">
          <XRayTag
            enabled={xray}
            label="Grid + Card + Progress + Modal"
            docId="card-system"
            aiPrompt="使用 midou-ui 的 Grid + Card(selected) + Pill + Progress 展示模型列表，卸载操作使用 Modal 二次确认。"
            onNavigate={onNavigate}
          />
          <Grid cols={2} gap="md">
            {filtered.map((model) => {
              const dl = downloading[model.id];
              const isLoaded = model.status === "loaded";
              return (
                <Card
                  key={model.id}
                  selected={isLoaded}
                  className="flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-[14.5px] font-semibold text-ink">{model.name}</h3>
                        <p className="mt-0.5 font-mono text-[11px] text-ink3">
                          {model.family} · {model.params} · {model.quant} · {model.ctx}
                        </p>
                      </div>
                      <Pill
                        tone={isLoaded ? "good" : model.status === "installed" ? "info" : "neutral"}
                        dot={isLoaded}
                        pulse={isLoaded}
                      >
                        {isLoaded ? "已驻留" : model.status === "installed" ? "本地" : "云端"}
                      </Pill>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {model.tags.map((t) => (
                        <Tag key={t}>{t}</Tag>
                      ))}
                    </div>

                    {dl !== undefined ? (
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[11px] text-ink2">
                          <span>正在下载权重…</span>
                          <span className="font-mono text-accent">{dl}%</span>
                        </div>
                        <Progress value={dl} />
                      </div>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between border-t border-line/70 pt-3">
                    <span className="font-mono text-[11.5px] text-ink2">
                      {model.sizeGb} GB · {model.tps} t/s
                    </span>
                    <div className="flex gap-1.5">
                      {isLoaded ? (
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => setConfirmUnload(model)}
                        >
                          卸载
                        </Button>
                      ) : model.status === "installed" ? (
                        <Button
                          size="xs"
                          variant="primary"
                          icon="bolt"
                          onClick={() => handleLoad(model)}
                        >
                          加载
                        </Button>
                      ) : (
                        <Button
                          size="xs"
                          variant="soft"
                          icon="download"
                          loading={dl !== undefined}
                          onClick={() => startDownload(model)}
                        >
                          {dl !== undefined ? `${dl}%` : "下载"}
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </Grid>
        </div>
      )}

      <Modal
        open={Boolean(confirmUnload)}
        onClose={() => setConfirmUnload(null)}
        title={`卸载 ${confirmUnload?.name ?? ""}？`}
        footer={
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setConfirmUnload(null)}>
              取消
            </Button>
            <Button size="sm" variant="danger" onClick={handleConfirmUnload}>
              确认卸载
            </Button>
          </div>
        }
      >
        <p className="text-[13px] text-ink2">
          将释放 {confirmUnload?.sizeGb ?? 0} GB 统一内存，正在进行的会话会被中断。卸载仅从显存移除权重缓存，不会删除本地磁盘文件，后续可随时秒级重新加载。
        </p>
      </Modal>
    </div>
  );
}
