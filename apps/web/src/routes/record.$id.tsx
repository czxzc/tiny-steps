import { Link, useParams } from "react-router";
import type { Route } from "./+types/record.$id";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "成长日记详情 - 宝宝记" },
    { name: "description", content: "查看宝宝成长记录详情" },
  ];
}

const photos = [
  "https://lh3.googleusercontent.com/aida-public/AB6AXuBURj9TA6mr0zeD16m2mFkCytaxHOZ-NyrR12u6UsNbBvq4FK_FNp81qX7KkQaW8MYwOwQBAtuxw_pAkYf_d3zFoLu80NaT1QPPU5OOAszL8JTPnHr4Mi2nlKqwqpyEX_HhBoJOq_tGdJIZ9vKcTVv4ZLRbrUiQbJCxhN1rMuoYYxtr_pcQNvcwRK7_arfvSZO2trw-a6t3woFSI_Bv03cyYFE2nOBiuQsNAu169Ext9i_Z9hGMZyTb",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuD17pd6GaOP57go8qRBKkuoCyAg7oGsb0ZCXsCgxF1C0BZCb1dRGqA0wswpe1R9au0BYiFr-cIVv-gOp_XnWxX2asfmXvWJ9LEEPIj5-N7QWSnX1QiRvUc9KkDzYoeZJdGQTLShT_2MLjPcHfPnJsThztwBUw451Eq25GOHgGOGXNnahCS8Jw4iXABA1wH2VEWSOhYn47ywnbDmjo4xiSKnX33TNtM6Q03pv1q7x4rhBEEjbuhJeIFG",
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB5DNQkwiQt0zaxwLQ9gKTZiK-c9CJJky6BLTKHzhFyzwGbIFvg1gYBtBILVr7Yd_PnQWd-mRtbnXfTeS9tfLVCS4qy85qgp-fMDoWMgf4BD1t1tz2rz921wHTvtPySpOgWxzWmm0aiFO0viyj98DYirAsYT48DScCfoeoV83CEeKzbizvGJ66CD7G2ozXfO9I98knjCYVN8WxLCLz2CoXHEC_7nqGXc_iixx-cujpsRD5Hl3ddUfvb",
];

const tags = [
  { icon: "restaurant", label: "添加辅食", bg: "bg-primary-fixed", textColor: "text-on-primary-fixed-variant" },
  { icon: "star", label: "第一次", bg: "bg-butter-glow", textColor: "text-on-tertiary-fixed-variant", filled: true },
  { icon: "favorite", label: "温馨时刻", bg: "bg-surface-container-high", textColor: "text-on-surface-variant", filled: true },
];

export default function RecordDetail() {
  const { id } = useParams();

  return (
    <div className="bg-background text-on-surface font-body-md min-h-screen flex flex-col items-center overflow-x-hidden">
      {/* Top AppBar */}
      <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-[20px] h-14 bg-transparent">
        <Link
          to="/timeline"
          className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 backdrop-blur-md text-on-surface-variant active:scale-95 transition-transform"
          aria-label="返回"
        >
          <span className="material-symbols-outlined">arrow_back</span>
        </Link>
        <div className="flex gap-2">
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 backdrop-blur-md text-on-surface-variant active:scale-95 transition-transform" aria-label="编辑">
            <span className="material-symbols-outlined">edit</span>
          </button>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-white/40 backdrop-blur-md text-coral-warm active:scale-95 transition-transform" aria-label="删除">
            <span className="material-symbols-outlined">delete</span>
          </button>
        </div>
      </header>

      <main className="w-full max-w-md flex flex-col">
        {/* Photo Grid */}
        <section className="px-[20px] pt-20 pb-6">
          <div className="grid grid-cols-3 gap-2">
            {photos.map((src, i) => (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-surface-container active:scale-95 transition-transform cursor-pointer">
                {i === 1 ? (
                  <>
                    <div className="w-full h-full bg-cover bg-center opacity-80" style={{ backgroundImage: `url('${src}')` }} />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white/40 backdrop-blur-md text-white">
                        <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${src}')` }} />
                )}
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center justify-center gap-1 text-text-soft text-[12px] leading-4 font-semibold tracking-[0.05em]">
            <span className="material-symbols-outlined text-[14px]">info</span>
            <span>点击缩略图查看全图</span>
          </div>
        </section>

        {/* Record Info */}
        <div className="px-[20px] relative z-20">
          <div className="bg-surface-container-lowest rounded-3xl p-6 shadow-[0_8px_24px_rgba(152,180,166,0.12)] border border-white/50">
            {/* Header */}
            <div className="flex items-end justify-between mb-2">
              <div className="flex flex-col">
                <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-primary tracking-wider mb-1 uppercase">Record Date</span>
                <h1 className="text-[18px] leading-6 font-semibold font-headline-md text-on-surface">2026.07.10</h1>
              </div>
              <div className="text-right">
                <span className="text-[12px] leading-4 font-semibold tracking-[0.05em] text-secondary tracking-wider mb-1 block uppercase">Age</span>
                <div className="text-[28px] leading-9 font-bold font-age-display-mobile text-sage-deep">6个月12天</div>
              </div>
            </div>

            <div className="w-full h-px bg-surface-container my-4" />

            {/* Journal Content */}
            <article className="mt-6">
              <p className="text-[16px] leading-6 text-on-surface-variant leading-relaxed">
                今天宝宝第一次尝试了苹果泥！刚开始她的小表情特别丰富，眉头皱成一团，好像在研究这是什么奇怪的味道。但是在咽下第二口后，她突然咧开嘴笑了，两只小手兴奋地挥动着，看来是非常喜欢这个新口味。
                <br /><br />
                看着她一天天长大，从只会睡觉的小婴儿到现在开始探索世界的味道，这种感觉真的很奇妙。虽然每天都很累，但看到她的笑容，所有的疲惫都烟消云散了。我们要记录下每一个这样的瞬间，这就是我们的"宝藏盒"。
              </p>
            </article>

            {/* Tags */}
            <div className="mt-8 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <div
                  key={tag.label}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 ${tag.bg} ${tag.textColor} rounded-full text-[12px] leading-4 font-semibold tracking-[0.05em]`}
                >
                  <span
                    className="material-symbols-outlined text-[16px]"
                    style={tag.filled ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  >
                    {tag.icon}
                  </span>
                  {tag.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Spacer */}
        <div className="h-24" />
      </main>
    </div>
  );
}
