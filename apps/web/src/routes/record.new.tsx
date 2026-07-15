import { useState } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/record.new";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "记录成长 - 宝宝记" },
    { name: "description", content: "记录宝宝今天的趣事和成长瞬间" },
  ];
}

const TAG_LIST = [
  { label: "第一次", icon: "star" },
  { label: "日常", icon: null },
  { label: "睡眠", icon: null },
  { label: "辅食", icon: null },
  { label: "外出", icon: null },
  { label: "生日", icon: null },
];

export default function RecordNew() {
  const [content, setContent] = useState("");
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set(["第一次"]));

  const toggleTag = (label: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      next.has(label) ? next.delete(label) : next.add(label);
      return next;
    });
  };

  return (
    <div className="bg-surface font-body-md text-on-surface">
      {/* Background Atmospheric Effect */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-primary-container/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-32 w-80 h-80 bg-butter-glow/20 rounded-full blur-3xl" />
      </div>

      {/* Top AppBar */}
      <header className="bg-surface flex items-center justify-between px-container-padding w-full h-14 fixed top-0 z-50">
        <Link to="/" className="w-10 flex items-center justify-start squishy-active text-primary dark:text-primary-fixed" aria-label="返回">
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <h1 className="font-headline-md text-headline-md-mobile text-primary dark:text-primary-fixed flex-1 text-center">记录成长</h1>
        <div className="w-10" /> {/* Spacer for centering */}
      </header>

      <main className="pt-20 pb-28 px-container-padding">
        {/* Date Selection */}
        <section className="mb-stack-gap">
          <div className="flex items-center justify-between bg-surface-container-lowest p-4 rounded-xl shadow-[0_4px_12px_rgba(152,180,166,0.06)] border border-surface-container">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary flex-shrink-0">
                <span className="material-symbols-outlined">calendar_today</span>
              </div>
              <div>
                <p className="font-label-caps text-label-caps text-text-soft">记录日期</p>
                <p className="font-headline-md text-headline-md text-on-surface">2024年5月24日</p>
              </div>
            </div>
            <button className="squishy-active p-2 text-primary" aria-label="修改日期">
              <span className="material-symbols-outlined">edit_calendar</span>
            </button>
          </div>
        </section>

        {/* Media Upload Grid */}
        <section className="mb-stack-gap">
          <h3 className="font-label-caps text-label-caps text-text-soft mb-3 ml-1">照片/视频</h3>
          <div className="grid grid-cols-3 gap-2">
            {/* Existing photo */}
            <div className="aspect-square rounded-xl overflow-hidden relative group">
              <img
                className="w-full h-full object-cover"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_seTML0VMgHLI7XmlpJCAZoJC7EFklsxTTExiCZ58BZEp2SbXdMzu7y7U8cv2jcOoLWSYjNplHKUYXJbBdU11fhfMJfbL-LeKj4pcExV9QEtkUIJqJHvsxC4hHT52BsFYQSg-4Chfj3b7chaSjzbUExsKB6pp8bYn6SzMCn-8kFFI5t2zPAWpGs2gLvz-FcSRlPUa75TpCZdziOJHGKs69v2hxqcXCY2mTrqyKw_wzAiuZO-_LHv8"
                alt="已上传照片"
              />
              <button className="absolute top-1 right-1 bg-black/30 backdrop-blur-md rounded-full p-1 text-white scale-75" aria-label="删除照片">
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            {/* Upload trigger */}
            <button className="aspect-square rounded-xl bg-surface-container-high border-2 border-dashed border-outline-variant flex flex-col items-center justify-center gap-1 text-text-soft squishy-active" aria-label="添加媒体">
              <span className="material-symbols-outlined text-sage-deep">add_a_photo</span>
              <span className="text-[10px] font-label-caps">添加媒体</span>
            </button>
            {/* Empty slots */}
            <div className="aspect-square rounded-xl bg-surface-container-low opacity-40" />
          </div>
          <p className="text-[11px] text-text-soft mt-2 text-center">最多可添加 9 张照片或 1 个视频</p>
        </section>

        {/* Journal Text Input */}
        <section className="mb-stack-gap">
          <div className="bg-surface-container-lowest rounded-2xl p-5 shadow-[0_8px_24px_rgba(152,180,166,0.08)]">
            <textarea
              className="w-full bg-transparent border-none focus:outline-none focus:ring-0 p-0 text-on-surface placeholder:text-text-soft font-body-lg resize-none"
              placeholder="记录今天宝宝的趣事..."
              rows={6}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={500}
            />
            <div className="flex justify-end mt-2">
              <span className="text-[12px] text-text-soft">{content.length}/500</span>
            </div>
          </div>
        </section>

        {/* Tag Selection */}
        <section className="mb-section-margin">
          <h3 className="font-label-caps text-label-caps text-text-soft mb-3 ml-1">选择标签</h3>
          <div className="flex flex-wrap gap-2">
            {TAG_LIST.map((tag) => {
              const isActive = activeTags.has(tag.label);
              return (
                <button
                  key={tag.label}
                  className={`px-4 py-2 rounded-full flex items-center gap-1 squishy-active transition-all ${
                    isActive
                      ? "bg-primary text-white font-label-caps text-label-caps shadow-sm"
                      : "bg-surface-container-high text-on-surface-variant font-label-caps text-label-caps hover:bg-primary-container/30"
                  }`}
                  onClick={() => toggleTag(tag.label)}
                >
                  {tag.icon && (
                    <span className="material-symbols-outlined text-[14px]" style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}>
                      {tag.icon}
                    </span>
                  )}
                  {tag.label}
                </button>
              );
            })}
            <button className="w-8 h-8 rounded-full bg-butter-glow text-sage-deep flex items-center justify-center squishy-active" aria-label="添加自定义标签">
              <span className="material-symbols-outlined text-[18px]">add</span>
            </button>
          </div>
        </section>
      </main>

      {/* Bottom Action Area */}
      <div className="fixed bottom-0 left-0 right-0 p-container-padding bg-gradient-to-t from-surface via-surface to-transparent pt-10">
        <button className="w-full bg-primary text-on-primary py-4 rounded-full font-headline-md text-headline-md shadow-[0_8px_24px_rgba(74,100,88,0.3)] squishy-active flex items-center justify-center gap-2">
          <span className="material-symbols-outlined">send</span>
          发布成长记录
        </button>
      </div>
    </div>
  );
}
