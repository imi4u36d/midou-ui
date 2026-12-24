// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";

import {
  Button,
  Checkbox,
  Collapsible,
  CopyButton,
  Empty,
  Field,
  Icon,
  IconButton,
  Input,
  MenuItem,
  MenuDivider,
  MenuLabel,
  MarqueeText,
  Metric,
  Modal,
  Pill,
  Popover,
  Progress,
  PulseDot,
  Row,
  SearchInput,
  SectionHeader,
  Segmented,
  Select,
  Slider,
  Spinner,
  Switch,
  SwitcherList,
  Tag,
  Textarea,
  type IconName,
  type SwitcherGroup,
} from "../src";

const ICON_NAMES: IconName[] = [
  "overview", "chat", "models", "engines", "logs", "settings", "search",
  "plus", "close", "chevronDown", "chevronRight", "chevronLeft", "arrowUp",
  "arrowDown", "arrowLeft", "play", "speaker", "stop", "power", "refresh",
  "copy", "check", "warning", "info", "trash", "pin", "download", "pause",
  "folder", "external", "more", "send", "image", "clock", "bolt", "shield",
  "tool", "eye", "link", "spark", "compose", "film", "chip", "globe",
  "terminal", "book", "sliders", "restore", "thermometer", "transfer",
  "pulse", "circleDashed", "dots", "filter", "slash", "heart",
];

export default function App() {
  const [dark, setDark] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [switchOn, setSwitchOn] = useState(true);
  const [checked, setChecked] = useState(true);
  const [seg, setSeg] = useState<"day" | "week">("day");
  const [segAccent, setSegAccent] = useState<"a" | "b" | "c">("b");
  const [selectValue, setSelectValue] = useState<"qwen" | "deepseek">("qwen");
  const [sliderValue, setSliderValue] = useState(0.62);
  const [search, setSearch] = useState("midou");
  const [collapsibleOpen, setCollapsibleOpen] = useState(false);
  const [model, setModel] = useState("qwen3");

  const toggleDark = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
  };

  const groups: SwitcherGroup[] = [
    {
      key: "local",
      name: "本地模型",
      icon: <Icon name="chip" size={12} />,
      rows: [
        {
          key: "qwen3",
          label: "Qwen3 32B",
          meta: <Tag>4-bit</Tag>,
          selected: model === "qwen3",
          onSelect: () => setModel("qwen3"),
        },
        {
          key: "deepseek",
          label: "DeepSeek V3",
          meta: <Tag>8-bit</Tag>,
          selected: model === "deepseek",
          onSelect: () => setModel("deepseek"),
        },
      ],
    },
    {
      key: "remote",
      name: "远程端点",
      rows: [
        {
          key: "gateway",
          label: "Gateway",
          selected: model === "gateway",
          onSelect: () => setModel("gateway"),
        },
        {
          key: "offline",
          label: "离线模型（暂不可用）",
          disabled: true,
          onSelect: () => {},
        },
      ],
    },
  ];

  return (
    <>
      <header className="demo-header">
        <div>
          <h1 className="demo-title">midou</h1>
          <p className="demo-sub">
            从 mimi 沉淀的 React + Tailwind v4 UI 库 · 组件预览
          </p>
        </div>
        <div className="demo-grid">
          <Pill tone="accent" dot>
            v0.1.0
          </Pill>
          <Button size="sm" icon={dark ? "spark" : "circleDashed"} onClick={toggleDark}>
            {dark ? "日间模式" : "夜间模式"}
          </Button>
        </div>
      </header>

      <section className="demo-section">
        <SectionHeader
          title="Button"
          detail="五种 variant、七档 size，支持图标、加载态与胶囊形。"
          actions={<CopyButton text={'<Button variant="primary">发送</Button>'} size="sm" label="复制示例" />}
        />
        <div className="demo-card demo-grid">
          <Button variant="primary" icon="send">发送</Button>
          <Button>次要按钮</Button>
          <Button variant="ghost" icon="sliders">调整</Button>
          <Button variant="soft" icon="spark">推荐</Button>
          <Button variant="danger" icon="trash">删除</Button>
          <Button size="xs" variant="primary">XS</Button>
          <Button size="sm" variant="primary">SM</Button>
          <Button size="md" variant="primary">MD</Button>
          <Button pill variant="primary" icon="heart">胶囊</Button>
          <Button loading>加载中</Button>
          <Button disabled>禁用</Button>
        </div>
        <div className="demo-card demo-grid" style={{ marginTop: 10 }}>
          <IconButton icon="close" label="关闭" />
          <IconButton icon="more" label="更多" variant="soft" size="iconMd" />
          <IconButton icon="pin" label="置顶" size="icon" />
          <IconButton icon="trash" label="删除" size="iconXs" variant="danger" />
          <Spinner size={18} />
          <PulseDot />
          <PulseDot color="var(--warn)" active={false} />
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title="Pill / Tag" detail="状态药丸与等宽小标签。" />
        <div className="demo-card demo-grid">
          <Pill>中性</Pill>
          <Pill tone="accent" dot>强调</Pill>
          <Pill tone="good" dot>运行中</Pill>
          <Pill tone="bad" dot>失败</Pill>
          <Pill tone="warn" dot>等待</Pill>
          <Pill tone="info">信息</Pill>
          <Tag>qwen4-35b-a3b</Tag>
          <Tag>4-bit</Tag>
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title="表单" detail="输入、选择、开关、滑杆与分段控件。" />
        <div className="demo-card">
          <div className="demo-grid" style={{ alignItems: "flex-start" }}>
            <div className="demo-col">
              <Field label="服务地址" hint="http://127.0.0.1:8080">
                <Input placeholder="填入端点地址" defaultValue="http://127.0.0.1:8080" />
              </Field>
              <Field label="搜索">
                <SearchInput value={search} onChange={setSearch} />
              </Field>
              <Field label="紧凑搜索">
                <SearchInput size="sm" value="" onChange={() => {}} placeholder="搜索模型…" />
              </Field>
            </div>
            <div className="demo-col">
              <Field label="模型家族">
                <Select
                  value={selectValue}
                  onChange={setSelectValue}
                  icon="models"
                  menuWidth={220}
                  options={[
                    { value: "qwen", label: "Qwen 系列" },
                    { value: "deepseek", label: "DeepSeek 系列" },
                  ]}
                />
              </Field>
              <Field label={`温度 ${sliderValue.toFixed(2)}`}>
                <Slider value={sliderValue} min={0} max={2} onChange={setSliderValue} label="温度" />
              </Field>
              <div className="demo-grid">
                <Switch checked={switchOn} onChange={setSwitchOn} label="流式输出" />
                <Checkbox checked={checked} onChange={setChecked} label="记住上次会话" />
              </div>
            </div>
            <div className="demo-col">
              <div>
                <div className="demo-label">Segmented · surface</div>
                <Segmented
                  value={seg}
                  onChange={setSeg}
                  options={[
                    { value: "day", label: "今日" },
                    { value: "week", label: "本周" },
                  ]}
                />
              </div>
              <div>
                <div className="demo-label">Segmented · accent / sm</div>
                <Segmented
                  size="sm"
                  variant="accent"
                  value={segAccent}
                  onChange={setSegAccent}
                  options={[
                    { value: "a", label: "A" },
                    { value: "b", label: "B" },
                    { value: "c", label: "C", disabled: true },
                  ]}
                />
              </div>
              <Field label="备注">
                <Textarea rows={3} placeholder="写点什么……" />
              </Field>
            </div>
          </div>
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title="数据展示" detail="指标、进度与设置行。" />
        <div className="demo-card demo-grid" style={{ gap: 28 }}>
          <Metric label="解码速度" value="42.6" unit="tok/s" />
          <Metric label="上下文" value="131K" unit="tokens" />
          <Metric label="内存" value="—" />
        </div>
        <div className="demo-card" style={{ marginTop: 10, display: "grid", gap: 14 }}>
          <div>
            <div className="demo-label">Progress 62%</div>
            <Progress value={0.62} />
          </div>
          <div>
            <div className="demo-label">Progress 完成</div>
            <Progress value={1} tone="good" animated={false} />
          </div>
        </div>
        <div className="demo-settings-card" style={{ marginTop: 10 }}>
          <Row title="开机自启" detail="登录后自动启动引擎服务">
            <Switch checked={switchOn} onChange={setSwitchOn} label="开机自启" />
          </Row>
          <Row title="日志级别" detail="控制网关与引擎的日志输出">
            <Select
              size="sm"
              value={selectValue === "qwen" ? "info" : "debug"}
              onChange={() => {}}
              options={[
                { value: "info", label: "info" },
                { value: "debug", label: "debug" },
              ]}
            />
          </Row>
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title="浮层" detail="Popover 菜单、模态框、折叠区与空态。" />
        <div className="demo-card demo-grid" style={{ alignItems: "flex-start" }}>
          <div style={{ position: "relative" }}>
            <Button size="sm" icon="more" onClick={() => setMenuOpen((prev) => !prev)}>
              操作菜单
            </Button>
            <Popover open={menuOpen} className="absolute left-0 top-[calc(100%+6px)] z-40 w-[220px]">
              <MenuLabel>模型</MenuLabel>
              <MenuItem icon="refresh" label="重新加载" shortcut="⌘R" onClick={() => setMenuOpen(false)} />
              <MenuItem icon="copy" label="复制名称" onClick={() => setMenuOpen(false)} />
              <MenuDivider />
              <MenuItem icon="trash" label="移除" danger onClick={() => setMenuOpen(false)} />
            </Popover>
          </div>
          <Button size="sm" variant="primary" icon="plus" onClick={() => setModalOpen(true)}>
            打开模态框
          </Button>
          <Button
            size="sm"
            onClick={() => setCollapsibleOpen((prev) => !prev)}
            icon="chevronDown"
          >
            {collapsibleOpen ? "收起高级选项" : "展开高级选项"}
          </Button>
        </div>
        <Collapsible open={collapsibleOpen} className="demo-card" >
          <div style={{ paddingTop: 4 }}>
            <Field label="最大 token">
              <Input type="number" defaultValue={4096} />
            </Field>
          </div>
        </Collapsible>
        <div className="demo-card" style={{ marginTop: 10 }}>
          <Empty
            icon="folder"
            title="暂无模型"
            detail="导入一个 GGUF 模型，或连接远程端点后即可开始对话。"
            action={<Button variant="primary" size="sm" icon="download">导入模型</Button>}
          />
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title="SwitcherList / MarqueeText" detail="分组切换列表与悬浮滚动长文本。" />
        <div className="demo-card demo-grid" style={{ alignItems: "flex-start" }}>
          <div style={{ width: 300 }}>
            <SwitcherList label="切换模型" groups={groups} />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div className="demo-label">悬浮查看全名（溢出时往返滚动）</div>
            <MarqueeText
              text="Qwen4-35B-A3B-GSQ-RCO-GGUF--Qwen4-35B-A3B-GSQ-RCO-Q3_K_XL"
              className="block"
            />
          </div>
        </div>
      </section>

      <section className="demo-section">
        <SectionHeader title={`Icon · ${ICON_NAMES.length} 枚`} detail="内联 SVG，stroke 跟随 currentColor。" />
        <div className="demo-icon-grid">
          {ICON_NAMES.map((name) => (
            <div className="demo-icon-cell" key={name}>
              <Icon name={name} size={18} />
              <span>{name}</span>
            </div>
          ))}
        </div>
      </section>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="确认移除模型"
        closeLabel="关闭"
        footer={
          <>
            <Button size="sm" onClick={() => setModalOpen(false)}>取消</Button>
            <Button size="sm" variant="danger" icon="trash" onClick={() => setModalOpen(false)}>
              移除
            </Button>
          </>
        }
      >
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "var(--ink2)" }}>
          移除后磁盘文件不会被删除，只是从模型列表中隐藏。焦点被限制在对话框内，
          Escape 只关闭最上层浮层。
        </p>
      </Modal>
    </>
  );
}