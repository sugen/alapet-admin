"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Plus, Save, Trash2 } from "lucide-react";
import { AdminToast } from "@/components/admin-toast";
import { useAdminAccess } from "@/components/admin-access-context";
import { Button } from "@/components/ui/button";
import { apiFailureMessage, getSystemSetting, submitEntity, type HomePageLink, type HomePageSectionCopy, type HomePageSettings } from "@/lib/api";

const sectionCards = [
  { key: "indices", label: "行业指数" },
  { key: "insights", label: "最新洞察" },
  { key: "events", label: "近期活动" },
  { key: "reports", label: "重点报告" },
  { key: "organizations", label: "推荐行业号" }
] as const;

type SectionKey = (typeof sectionCards)[number]["key"];

const emptySection = (): HomePageSectionCopy => ({ eyebrow: "", title: "", href: "", view_all_label: "" });

const emptySettings = (): HomePageSettings => ({
  seo_page_title: "",
  seo_description: "",
  hero_video_url: "",
  hero_title_lines: ["", "", "", ""],
  intro_headline: "",
  intro_nav_label: "",
  intro_links: [],
  sections: {
    indices: emptySection(),
    insights: emptySection(),
    events: emptySection(),
    reports: emptySection(),
    organizations: emptySection()
  },
  apply: {
    eyebrow: "",
    title: "",
    description: "",
    button_label: "",
    button_href: ""
  }
});

export function HomePageSettingsEditor() {
  const { can } = useAdminAccess();
  const canView = can("system_settings:view");
  const canUpdate = can("system_settings:update");
  const [form, setForm] = useState<HomePageSettings>(emptySettings);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  async function loadData() {
    if (!canView) {
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    try {
      const item = await getSystemSetting<HomePageSettings>("homepage");
      setForm(normalizeSettings(item.value));
      setFeedback(null);
    } catch (error) {
      setFeedback({ tone: "error", text: apiFailureMessage(error, "加载首页配置失败") });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, [canView]);

  function updateField<Key extends keyof HomePageSettings>(key: Key, value: HomePageSettings[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateHeroLine(index: number, value: string) {
    setForm((current) => ({
      ...current,
      hero_title_lines: current.hero_title_lines.map((line, currentIndex) => currentIndex === index ? value : line)
    }));
  }

  function updateIntroLink(index: number, field: keyof HomePageLink, value: string) {
    setForm((current) => ({
      ...current,
      intro_links: current.intro_links.map((link, currentIndex) => currentIndex === index ? { ...link, [field]: value } : link)
    }));
  }

  function addIntroLink() {
    setForm((current) => ({ ...current, intro_links: [...current.intro_links, { label: "", anchor: "", href: "" }] }));
  }

  function removeIntroLink(index: number) {
    setForm((current) => ({ ...current, intro_links: current.intro_links.filter((_, currentIndex) => currentIndex !== index) }));
  }

  function updateSection(section: SectionKey, field: keyof HomePageSectionCopy, value: string) {
    setForm((current) => ({
      ...current,
      sections: {
        ...current.sections,
        [section]: {
          ...current.sections[section],
          [field]: value
        }
      }
    }));
  }

  async function handleSave() {
    if (!canUpdate) {
      return;
    }
    setIsSaving(true);
    try {
      await submitEntity("system-settings", { settingName: "首页配置", status: "active", value: serializeSettings(form) }, "homepage");
      setFeedback({ tone: "success", text: "首页配置已保存" });
      await loadData();
    } catch (error) {
      setFeedback({ tone: "error", text: apiFailureMessage(error, "保存首页配置失败") });
    } finally {
      setIsSaving(false);
    }
  }

  if (!canView) {
    return (
      <section className="rounded-md border border-line bg-white p-6 shadow-soft">
        <h1 className="text-xl font-semibold text-ink">首页配置</h1>
        <p className="mt-3 text-sm leading-7 text-ink/65">当前账号没有查看系统设置的权限。</p>
      </section>
    );
  }

  return (
    <section className="grid gap-6">
      <div className="rounded-md border border-line bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <h1 className="text-2xl font-semibold text-ink">首页配置</h1>
            <p className="max-w-3xl text-sm leading-7 text-ink/65">首页 Hero 视频、导语、导航锚点、栏目标题和底部申请区都从这里维护。保存后，前台首页会直接读取后台配置，不再依赖 web 端硬编码。</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => void loadData()} disabled={isLoading || isSaving}>
              <RefreshCw className="h-4 w-4" />刷新
            </Button>
            <Button type="button" onClick={() => void handleSave()} disabled={isLoading || isSaving || !canUpdate}>
              <Save className="h-4 w-4" />{isSaving ? "保存中..." : "保存配置"}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(340px,0.9fr)]">
        <div className="grid gap-6 content-start">
          <section className="rounded-md border border-line bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">SEO 与 Hero 视频</h2>
            <div className="mt-5 grid gap-4">
              <FormField label="页面标题" description="用于首页浏览器标题。">
                <input value={form.seo_page_title} onChange={(event) => updateField("seo_page_title", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="页面描述" description="用于首页 SEO 描述。">
                <textarea value={form.seo_description} onChange={(event) => updateField("seo_description", event.target.value)} className="min-h-[96px] rounded-md border border-line px-3 py-3 text-sm leading-6 text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="Hero 视频地址" description="填写可直接访问的 MP4 CDN 地址。">
                <input value={form.hero_video_url} onChange={(event) => updateField("hero_video_url", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">Hero 标题与导语</h2>
            <div className="mt-5 grid gap-5">
              <div className="grid gap-4 md:grid-cols-2">
                {form.hero_title_lines.map((line, index) => (
                  <FormField key={index} label={`Hero 标题第 ${index + 1} 行`}>
                    <input value={line} onChange={(event) => updateHeroLine(index, event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                  </FormField>
                ))}
              </div>
              <FormField label="导语正文" description="显示在 Hero 下方的首页说明文案。">
                <textarea value={form.intro_headline} onChange={(event) => updateField("intro_headline", event.target.value)} className="min-h-[120px] rounded-md border border-line px-3 py-3 text-sm leading-6 text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="导语导航标题" description="例如“本页内容:”。">
                <input value={form.intro_nav_label} onChange={(event) => updateField("intro_nav_label", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-6 shadow-soft">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold text-ink">导语导航锚点</h2>
                <p className="mt-2 text-sm leading-6 text-ink/65">可填写锚点或站内链接。锚点优先，例如 indices、events。</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addIntroLink} disabled={isLoading || isSaving}>
                <Plus className="h-4 w-4" />新增链接
              </Button>
            </div>
            <div className="mt-5 grid gap-4">
              {form.intro_links.length === 0 ? <p className="rounded-md border border-dashed border-line px-4 py-6 text-sm text-ink/55">暂时没有导航链接，点击“新增链接”添加。</p> : null}
              {form.intro_links.map((link, index) => (
                <div key={index} className="grid gap-3 rounded-md border border-line/80 p-4 lg:grid-cols-[1.2fr_1fr_1.2fr_auto] lg:items-end">
                  <FormField label="显示文案">
                    <input value={link.label} onChange={(event) => updateIntroLink(index, "label", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                  </FormField>
                  <FormField label="锚点">
                    <input value={link.anchor ?? ""} onChange={(event) => updateIntroLink(index, "anchor", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" placeholder="indices" disabled={isLoading || isSaving} />
                  </FormField>
                  <FormField label="链接地址">
                    <input value={link.href ?? ""} onChange={(event) => updateIntroLink(index, "href", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" placeholder="/reports" disabled={isLoading || isSaving} />
                  </FormField>
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeIntroLink(index)} disabled={isLoading || isSaving} aria-label={`删除第 ${index + 1} 个导航链接`}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="grid gap-6 content-start">
          <section className="rounded-md border border-line bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">栏目标题</h2>
            <div className="mt-5 grid gap-4">
              {sectionCards.map((section) => (
                <div key={section.key} className="rounded-md border border-line/80 p-4">
                  <p className="text-sm font-semibold text-ink">{section.label}</p>
                  <div className="mt-4 grid gap-3">
                    <FormField label="上方英文/短标签">
                      <input value={form.sections[section.key].eyebrow} onChange={(event) => updateSection(section.key, "eyebrow", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                    </FormField>
                    <FormField label="标题">
                      <input value={form.sections[section.key].title} onChange={(event) => updateSection(section.key, "title", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                    </FormField>
                    <FormField label="查看更多链接">
                      <input value={form.sections[section.key].href} onChange={(event) => updateSection(section.key, "href", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                    </FormField>
                    <FormField label="查看更多文案">
                      <input value={form.sections[section.key].view_all_label} onChange={(event) => updateSection(section.key, "view_all_label", event.target.value)} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
                    </FormField>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-line bg-white p-6 shadow-soft">
            <h2 className="text-lg font-semibold text-ink">底部申请区</h2>
            <div className="mt-5 grid gap-4">
              <FormField label="上方标签">
                <input value={form.apply.eyebrow} onChange={(event) => setForm((current) => ({ ...current, apply: { ...current.apply, eyebrow: event.target.value } }))} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="主标题">
                <input value={form.apply.title} onChange={(event) => setForm((current) => ({ ...current, apply: { ...current.apply, title: event.target.value } }))} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="说明文案">
                <textarea value={form.apply.description} onChange={(event) => setForm((current) => ({ ...current, apply: { ...current.apply, description: event.target.value } }))} className="min-h-[120px] rounded-md border border-line px-3 py-3 text-sm leading-6 text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="按钮文案">
                <input value={form.apply.button_label} onChange={(event) => setForm((current) => ({ ...current, apply: { ...current.apply, button_label: event.target.value } }))} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
              <FormField label="按钮链接">
                <input value={form.apply.button_href} onChange={(event) => setForm((current) => ({ ...current, apply: { ...current.apply, button_href: event.target.value } }))} className="h-11 rounded-md border border-line px-3 text-sm text-ink outline-none focus:border-gold" disabled={isLoading || isSaving} />
              </FormField>
            </div>
          </section>
        </div>
      </div>

      {feedback ? <AdminToast tone={feedback.tone} text={feedback.text} onDismiss={() => setFeedback(null)} /> : null}
    </section>
  );
}

function FormField({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2 text-sm font-medium text-ink">
      <span>{label}</span>
      {description ? <span className="text-xs font-normal leading-5 text-ink/55">{description}</span> : null}
      {children}
    </label>
  );
}

function normalizeSettings(value: HomePageSettings | undefined): HomePageSettings {
  const next = value ?? emptySettings();
  const heroLines = [...(next.hero_title_lines ?? []).slice(0, 4)];
  while (heroLines.length < 4) {
    heroLines.push("");
  }
  return {
    seo_page_title: next.seo_page_title ?? "",
    seo_description: next.seo_description ?? "",
    hero_video_url: next.hero_video_url ?? "",
    hero_title_lines: heroLines,
    intro_headline: next.intro_headline ?? "",
    intro_nav_label: next.intro_nav_label ?? "",
    intro_links: Array.isArray(next.intro_links) ? next.intro_links.map((link) => ({ label: link.label ?? "", anchor: link.anchor ?? "", href: link.href ?? "" })) : [],
    sections: {
      indices: normalizeSection(next.sections?.indices),
      insights: normalizeSection(next.sections?.insights),
      events: normalizeSection(next.sections?.events),
      reports: normalizeSection(next.sections?.reports),
      organizations: normalizeSection(next.sections?.organizations)
    },
    apply: {
      eyebrow: next.apply?.eyebrow ?? "",
      title: next.apply?.title ?? "",
      description: next.apply?.description ?? "",
      button_label: next.apply?.button_label ?? "",
      button_href: next.apply?.button_href ?? ""
    }
  };
}

function normalizeSection(section: HomePageSectionCopy | undefined): HomePageSectionCopy {
  return {
    eyebrow: section?.eyebrow ?? "",
    title: section?.title ?? "",
    href: section?.href ?? "",
    view_all_label: section?.view_all_label ?? ""
  };
}

function serializeSettings(form: HomePageSettings): HomePageSettings {
  return {
    seo_page_title: form.seo_page_title.trim(),
    seo_description: form.seo_description.trim(),
    hero_video_url: form.hero_video_url.trim(),
    hero_title_lines: form.hero_title_lines.map((line) => line.trim()).filter(Boolean),
    intro_headline: form.intro_headline.trim(),
    intro_nav_label: form.intro_nav_label.trim(),
    intro_links: form.intro_links
      .map((link) => ({ label: link.label.trim(), anchor: (link.anchor ?? "").trim(), href: (link.href ?? "").trim() }))
      .filter((link) => link.label),
    sections: {
      indices: serializeSection(form.sections.indices),
      insights: serializeSection(form.sections.insights),
      events: serializeSection(form.sections.events),
      reports: serializeSection(form.sections.reports),
      organizations: serializeSection(form.sections.organizations)
    },
    apply: {
      eyebrow: form.apply.eyebrow.trim(),
      title: form.apply.title.trim(),
      description: form.apply.description.trim(),
      button_label: form.apply.button_label.trim(),
      button_href: form.apply.button_href.trim()
    }
  };
}

function serializeSection(section: HomePageSectionCopy): HomePageSectionCopy {
  return {
    eyebrow: section.eyebrow.trim(),
    title: section.title.trim(),
    href: section.href.trim(),
    view_all_label: section.view_all_label.trim()
  };
}