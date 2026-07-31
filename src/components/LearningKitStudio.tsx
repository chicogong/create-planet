"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Home,
  Printer,
  RotateCcw,
  Sparkles,
  Star,
} from "lucide-react";
import {
  AGE_GROUPS,
  INTERESTS,
  SKILLS,
  type AgeGroup,
  type Interest,
  type LearningKit,
  type Skill,
} from "@/lib/learning-kit";

type StudioMode = "create" | "preview" | "play" | "result";

const STORAGE_KEY = "aimake_learning_sessions_v1";

const INTEREST_ICONS: Record<Interest, string> = {
  恐龙: "🦕",
  太空: "🚀",
  动物: "🐼",
  汽车: "🏎️",
  童话: "🏰",
};

function ChoiceGroup<T extends string>({
  label,
  values,
  value,
  onChange,
  getIcon,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  getIcon?: (value: T) => string;
}) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-bold text-[#536078]">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {values.map((item) => {
          const selected = item === value;
          return (
            <button
              key={item}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(item)}
              className={`min-h-12 rounded-2xl border px-2 py-2.5 text-sm font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffcb66]/60 ${
                selected
                  ? "border-[#172133] bg-[#172133] text-white shadow-[0_5px_0_#ffcb66]"
                  : "border-[#dbe4ee] bg-white text-[#334058] hover:border-[#8ba4be] hover:bg-[#f8fbff]"
              }`}
            >
              {getIcon ? <span className="mr-1" aria-hidden>{getIcon(item)}</span> : null}
              {item}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export default function LearningKitStudio() {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("6-7 岁");
  const [skill, setSkill] = useState<Skill>("逻辑力");
  const [interest, setInterest] = useState<Interest>("恐龙");
  const [kit, setKit] = useState<LearningKit | null>(null);
  const [mode, setMode] = useState<StudioMode>("create");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  const score = useMemo(() => {
    if (!kit) return 0;
    return answers.reduce(
      (total, answer, index) => total + (answer === kit.cards[index]?.answer ? 1 : 0),
      0,
    );
  }, [answers, kit]);

  async function generateKit() {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch("/api/generate-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ageGroup, skill, interest }),
      });
      const data = (await response.json()) as LearningKit & { error?: string };
      if (!response.ok) throw new Error(data.error || "学习任务没有生成成功。");

      setKit(data);
      setAnswers([]);
      setCardIndex(0);
      setMode("preview");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "学习任务没有生成成功。");
    } finally {
      setIsGenerating(false);
    }
  }

  function startChallenge() {
    setAnswers([]);
    setCardIndex(0);
    setMode("play");
  }

  function chooseAnswer(answer: number) {
    setAnswers((current) => {
      const next = current.slice();
      next[cardIndex] = answer;
      return next;
    });
  }

  function finishChallenge() {
    if (!kit) return;
    const session = {
      kitTitle: kit.title,
      skill: kit.skill,
      interest: kit.interest,
      score,
      total: kit.cards.length,
      completedAt: Date.now(),
    };

    try {
      const current = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as unknown[];
      localStorage.setItem(STORAGE_KEY, JSON.stringify([session, ...current].slice(0, 20)));
    } catch {
      // The result still works when private browsing blocks storage.
    }
    setMode("result");
  }

  const activeCard = kit?.cards[cardIndex];
  const selectedAnswer = answers[cardIndex];

  return (
    <main className="min-h-screen bg-[#eef6ff] text-[#172133] print:bg-white">
      <header className="border-b border-[#cbdcec] bg-[#eef6ff]/95 print:hidden">
        <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-5 py-3 sm:px-8">
          <a href="https://aimake.cc" className="flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffcb66]/70">
            <span className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#172133] text-xl text-white shadow-[0_4px_0_#ffcb66]">✦</span>
            <span>
              <span className="block text-base font-black tracking-tight">爱创工坊</span>
              <span className="block text-[10px] font-bold uppercase tracking-[0.22em] text-[#68768d]">Aimake studio</span>
            </span>
          </a>
          <div className="flex items-center gap-2 text-xs font-bold text-[#59677f]">
            <span className="hidden rounded-full border border-[#cbdcec] bg-white px-3 py-2 sm:inline">无需登录</span>
            <span className="rounded-full border border-[#cbdcec] bg-white px-3 py-2">数据留在本机</span>
          </div>
        </div>
      </header>

      {mode === "create" ? (
        <section className="mx-auto grid max-w-7xl gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:py-14">
          <div className="max-w-xl">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#dceeff] px-3 py-1.5 text-xs font-black text-[#32688e]">
              <Sparkles size={14} /> 今天陪孩子玩什么？
            </p>
            <h1 className="text-balance text-4xl font-black leading-[1.08] tracking-[-0.04em] sm:text-6xl">
              把孩子喜欢的世界，<span className="relative inline-block text-[#e85f49] after:absolute after:-bottom-1 after:left-0 after:h-2 after:w-full after:rounded-full after:bg-[#ffcb66]/70 after:content-['']">变成一次探索</span>。
            </h1>
            <p className="mt-6 max-w-lg text-lg font-medium leading-8 text-[#526179]">
              选择年龄、要练习的能力和孩子最近喜欢的主题。1 分钟生成一套能打印、也能马上玩的亲子学习任务。
            </p>
            <div className="mt-7 flex flex-wrap gap-4 text-sm font-bold text-[#48566d]">
              <span className="flex items-center gap-2"><Clock3 size={17} className="text-[#e85f49]" /> 约 8 分钟</span>
              <span className="flex items-center gap-2"><Printer size={17} className="text-[#e85f49]" /> A4 可打印</span>
              <span className="flex items-center gap-2"><Star size={17} className="text-[#e85f49]" /> 完成有记录</span>
            </div>
          </div>

          <div className="relative rounded-[32px] border-2 border-[#172133] bg-[#fffdf7] p-5 shadow-[10px_12px_0_#b8d9ee] sm:p-8">
            <div className="absolute -right-3 -top-4 rotate-6 rounded-xl border-2 border-[#172133] bg-[#ffcb66] px-4 py-2 text-sm font-black">今日任务单</div>
            <div className="mb-7">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#738197]">Make a learning kit</p>
              <h2 className="mt-2 text-2xl font-black">为孩子定制一套</h2>
            </div>
            <div className="space-y-6">
              <ChoiceGroup label="1. 孩子多大？" values={AGE_GROUPS} value={ageGroup} onChange={setAgeGroup} />
              <ChoiceGroup label="2. 今天练什么？" values={SKILLS} value={skill} onChange={setSkill} />
              <ChoiceGroup label="3. 最近喜欢什么？" values={INTERESTS} value={interest} onChange={setInterest} getIcon={(value) => INTEREST_ICONS[value]} />
            </div>
            {error ? <p role="alert" className="mt-5 rounded-xl bg-[#ffe5df] px-4 py-3 text-sm font-bold text-[#a33a2c]">{error}</p> : null}
            <button
              type="button"
              onClick={generateKit}
              disabled={isGenerating}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#e85f49] px-5 py-4 text-lg font-black text-white shadow-[0_6px_0_#9e392d] transition hover:-translate-y-0.5 hover:bg-[#dc523e] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffcb66] disabled:translate-y-1 disabled:cursor-wait disabled:opacity-70 disabled:shadow-none"
            >
              {isGenerating ? "正在准备探索任务…" : "生成我的学习任务"}
              {isGenerating ? null : <ArrowRight size={20} />}
            </button>
            <p className="mt-4 text-center text-xs font-medium text-[#7a879a]">没有配置 AI 时会使用经过设计的示例任务，产品仍可完整体验。</p>
          </div>
        </section>
      ) : null}

      {mode === "preview" && kit ? (
        <section className="mx-auto max-w-7xl px-5 py-7 sm:px-8 print:p-0">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
            <button type="button" onClick={() => setMode("create")} className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-bold text-[#536078] hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffcb66]/70">
              <ArrowLeft size={18} /> 重新定制
            </button>
            <div className="flex gap-3">
              <button type="button" onClick={() => window.print()} className="flex items-center gap-2 rounded-2xl border-2 border-[#172133] bg-white px-4 py-3 text-sm font-black shadow-[0_4px_0_#b8d9ee] hover:-translate-y-0.5">
                <Printer size={18} /> 打印任务卡
              </button>
              <button type="button" onClick={startChallenge} className="flex items-center gap-2 rounded-2xl bg-[#e85f49] px-5 py-3 text-sm font-black text-white shadow-[0_4px_0_#9e392d] hover:-translate-y-0.5">
                孩子马上玩 <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <article className="mx-auto max-w-5xl rounded-[28px] border-2 border-[#172133] bg-[#fffdf7] p-5 shadow-[8px_9px_0_#b8d9ee] sm:p-9 print:max-w-none print:rounded-none print:border-0 print:p-5 print:shadow-none">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-dashed border-[#b9c5d1] pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e85f49]">Aimake · 今日探索</p>
                  {kit.source === "sample" ? (
                    <span className="rounded-full bg-[#fff4cf] px-2.5 py-1 text-[11px] font-black text-[#705918]">AI 忙碌，已切换精选任务</span>
                  ) : null}
                </div>
                <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{kit.title}</h1>
                <p className="mt-2 font-bold text-[#5c6a7e]">{kit.subtitle}</p>
              </div>
              <div className="rounded-2xl bg-[#e6f3df] px-4 py-3 text-sm font-black text-[#347252]">{kit.durationMinutes} 分钟 · 4 个任务</div>
            </header>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 print:grid-cols-2">
              {kit.cards.map((card, index) => (
                <section key={card.id} className="break-inside-avoid rounded-[24px] border-2 border-[#d4dee8] bg-white p-5">
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-4xl" aria-hidden>{card.icon}</span>
                    <span className="rounded-full bg-[#eef6ff] px-3 py-1 text-xs font-black text-[#597089]">任务 {index + 1}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-black">{card.title}</h2>
                  <p className="mt-2 min-h-12 font-bold leading-6 text-[#4d5a70]">{card.prompt}</p>
                  <div className="mt-4 grid gap-2">
                    {card.choices.map((choice, choiceIndex) => (
                      <div key={choice} className="flex items-center gap-3 rounded-xl border border-[#dbe4ec] px-3 py-2 text-sm font-bold text-[#58667b]">
                        <span className="grid h-6 w-6 place-items-center rounded-full border border-[#9eb0c1] text-xs">{String.fromCharCode(65 + choiceIndex)}</span>{choice}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 rounded-xl bg-[#fff4cf] px-3 py-2 text-xs font-bold leading-5 text-[#6d5b29]">陪伴提示：{card.parentTip}</p>
                </section>
              ))}
            </div>
            <footer className="mt-6 flex items-center justify-between border-t-2 border-dashed border-[#b9c5d1] pt-4 text-xs font-bold text-[#6e7a8d]">
              <span>完成日期：____________</span><span>今天获得：☆ ☆ ☆ ☆</span>
            </footer>
          </article>
        </section>
      ) : null}

      {mode === "play" && kit && activeCard ? (
        <section className="mx-auto flex min-h-[calc(100vh-65px)] max-w-3xl flex-col justify-center px-5 py-8 sm:px-8">
          <div className="mb-5 flex items-center justify-between">
            <button type="button" onClick={() => setMode("preview")} className="rounded-xl p-2 hover:bg-white" aria-label="返回任务预览"><ArrowLeft /></button>
            <p className="text-sm font-black text-[#647187]">第 {cardIndex + 1} 题 / {kit.cards.length}</p>
            <div className="flex gap-1" aria-label={`已完成 ${cardIndex} 题`}>
              {kit.cards.map((card, index) => <span key={card.id} className={`h-2.5 w-8 rounded-full ${index <= cardIndex ? "bg-[#e85f49]" : "bg-[#cbdcec]"}`} />)}
            </div>
          </div>
          <div className="rounded-[34px] border-2 border-[#172133] bg-[#fffdf7] p-6 text-center shadow-[10px_12px_0_#b8d9ee] sm:p-10">
            <span className="text-7xl" aria-hidden>{activeCard.icon}</span>
            <p className="mt-5 text-sm font-black uppercase tracking-[0.18em] text-[#e85f49]">{activeCard.title}</p>
            <h1 className="mx-auto mt-3 max-w-xl text-2xl font-black leading-tight sm:text-4xl">{activeCard.prompt}</h1>
            <div className="mx-auto mt-8 grid max-w-xl gap-3">
              {activeCard.choices.map((choice, index) => {
                const selected = selectedAnswer === index;
                const answered = selectedAnswer !== undefined;
                const correct = index === activeCard.answer;
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={answered}
                    onClick={() => chooseAnswer(index)}
                    className={`rounded-2xl border-2 px-5 py-4 text-left text-lg font-black transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffcb66] ${
                      answered && correct ? "border-[#43a67b] bg-[#e2f5e9] text-[#246645]" : selected ? "border-[#e85f49] bg-[#ffe5df]" : "border-[#d3dee8] bg-white hover:-translate-y-0.5 hover:border-[#7594ad]"
                    } disabled:cursor-default`}
                  >
                    <span className="mr-3 text-[#7b8899]">{String.fromCharCode(65 + index)}</span>{choice}
                  </button>
                );
              })}
            </div>
            {selectedAnswer !== undefined ? (
              <div className={`mx-auto mt-6 max-w-xl rounded-2xl px-5 py-4 text-left font-bold ${selectedAnswer === activeCard.answer ? "bg-[#e2f5e9] text-[#246645]" : "bg-[#fff0cb] text-[#705918]"}`}>
                <p>{selectedAnswer === activeCard.answer ? "答对了，发现得很仔细！" : "没关系，我们已经找到正确线索了。"}</p>
                <p className="mt-1 text-sm opacity-80">一起聊聊：{activeCard.parentTip}</p>
              </div>
            ) : null}
            {selectedAnswer !== undefined ? (
              <button
                type="button"
                onClick={() => cardIndex === kit.cards.length - 1 ? finishChallenge() : setCardIndex((index) => index + 1)}
                className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-[#172133] px-6 py-3 font-black text-white shadow-[0_4px_0_#ffcb66]"
              >
                {cardIndex === kit.cards.length - 1 ? "看看今天的成果" : "下一个任务"}<ArrowRight size={18} />
              </button>
            ) : null}
          </div>
        </section>
      ) : null}

      {mode === "result" && kit ? (
        <section className="mx-auto flex min-h-[calc(100vh-65px)] max-w-2xl flex-col justify-center px-5 py-10 text-center">
          <div className="rounded-[36px] border-2 border-[#172133] bg-[#fffdf7] p-8 shadow-[10px_12px_0_#ffcb66] sm:p-12">
            <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#ffcb66] text-5xl">🌟</div>
            <p className="mt-6 text-sm font-black uppercase tracking-[0.2em] text-[#e85f49]">今日探索完成</p>
            <h1 className="mt-3 text-4xl font-black">找到 {score} / {kit.cards.length} 条线索</h1>
            <p className="mx-auto mt-4 max-w-md font-medium leading-7 text-[#59677b]">最重要的不是全部答对，而是孩子愿意观察、思考，并把自己的理由说出来。</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <button type="button" onClick={startChallenge} className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#172133] bg-white px-4 py-3 font-black"><RotateCcw size={18} /> 再玩一次</button>
              <button type="button" onClick={() => setMode("create")} className="flex items-center justify-center gap-2 rounded-2xl bg-[#172133] px-4 py-3 font-black text-white"><Home size={18} /> 制作新任务</button>
            </div>
            <button type="button" onClick={() => setMode("preview")} className="mt-5 inline-flex items-center gap-2 text-sm font-black text-[#58677c] hover:text-[#e85f49]"><Check size={17} /> 返回打印任务卡</button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
