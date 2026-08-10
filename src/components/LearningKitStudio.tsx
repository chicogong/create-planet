"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  Home,
  Printer,
  RotateCcw,
  Save,
  Star,
  Trash2,
} from "lucide-react";
import PrintableKitSheet from "@/components/PrintableKitSheet";
import {
  AGE_GROUPS,
  INTERESTS,
  KIT_FORMATS,
  createCuratedKit,
  type AgeGroup,
  type Interest,
  type KitFormat,
} from "@/lib/learning-kit";
import { saveLearningSession } from "@/lib/learning-sessions";
import {
  deleteRecentKit,
  getRecentKitsSnapshot,
  parseRecentKits,
  saveRecentKit,
  subscribeToRecentKits,
  type SavedKit,
} from "@/lib/recent-kits";

type StudioMode = "studio" | "play" | "result";

const INTEREST_ICONS: Record<Interest, string> = { 恐龙: "🦕", 太空: "🚀", 动物: "🐼" };
const FORMAT_ICONS: Record<KitFormat, string> = {
  "observation-hunt": "🔎",
  "number-route": "🗺️",
  "logic-cards": "✂️",
};

function PillGroup<T extends string>({
  label,
  values,
  value,
  onChange,
  renderLabel,
}: {
  label: string;
  values: readonly T[];
  value: T;
  onChange: (value: T) => void;
  renderLabel?: (value: T) => React.ReactNode;
}) {
  return (
    <fieldset>
      <legend className="mb-3 font-mono text-[11px] font-black uppercase tracking-[0.16em] text-[#183f36]">{label}</legend>
      <div className="grid grid-cols-3 gap-2">
        {values.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={item === value}
            onClick={() => onChange(item)}
            className={`min-h-11 border-2 px-2 py-2 text-sm font-black transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd84d]/70 ${
              item === value
                ? "border-[#183f36] bg-[#ffd84d] text-[#183f36] shadow-[3px_3px_0_#183f36]"
                : "border-[#183f36]/25 bg-[#fffef9] text-[#183f36] hover:border-[#183f36]"
            }`}
          >
            {renderLabel ? renderLabel(item) : item}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function LearningKitStudio() {
  const [ageGroup, setAgeGroup] = useState<AgeGroup>("6-7 岁");
  const [format, setFormat] = useState<KitFormat>("logic-cards");
  const [interest, setInterest] = useState<Interest>("恐龙");
  const [mode, setMode] = useState<StudioMode>("studio");
  const [cardIndex, setCardIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [notice, setNotice] = useState("");

  const kit = useMemo(() => createCuratedKit(ageGroup, format, interest), [ageGroup, format, interest]);
  const recentSnapshot = useSyncExternalStore(subscribeToRecentKits, getRecentKitsSnapshot, () => "[]");
  const recentKits = useMemo(() => parseRecentKits(recentSnapshot), [recentSnapshot]);
  const activeCard = kit.cards[cardIndex];
  const selectedAnswer = answers[cardIndex];
  const score = answers.reduce(
    (total, answer, index) => total + (answer === kit.cards[index]?.answer ? 1 : 0),
    0,
  );

  function rememberKit(message: string) {
    const saved = saveRecentKit(kit);
    setNotice(saved ? message : "浏览器未允许保存；探索包仍可正常使用。");
  }

  function startChallenge() {
    rememberKit("已加入最近制作");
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
    void saveLearningSession({
      id: crypto.randomUUID(),
      kitTitle: kit.title,
      ageGroup: kit.ageGroup,
      skill: kit.skill,
      interest: kit.interest,
      score,
      total: kit.cards.length,
      completedAt: Date.now(),
      source: kit.source,
    });
    setMode("result");
  }

  function openSaved(saved: SavedKit) {
    setAgeGroup(saved.ageGroup);
    setFormat(saved.format);
    setInterest(saved.interest);
    setMode("studio");
    setNotice("已重新打开这份探索包");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function printKit() {
    rememberKit("已加入最近制作；可在打印面板中保存为 PDF");
    window.print();
  }

  return (
    <main className="min-h-screen bg-[#f3efe4] text-[#183f36] print:bg-white">
      <header className="no-print border-b-2 border-[#183f36] bg-[#78cbe7]">
        <div className="mx-auto flex min-h-[72px] max-w-[1380px] items-center justify-between px-5 py-3 sm:px-8">
          <a href="https://aimake.cc" className="flex items-center gap-3 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd84d]">
            <Image src="/brand/aimake-symbol.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 object-contain" priority />
            <span>
              <span className="block font-[family-name:var(--font-display)] text-lg font-black tracking-tight">Create Planet</span>
              <span className="block font-mono text-[9px] font-black uppercase tracking-[0.2em]">小小探索局 · Aimake</span>
            </span>
          </a>
          <div className="flex items-center gap-3 font-mono text-[10px] font-black uppercase tracking-wider">
            <span className="hidden sm:inline">Issue 001 / Family Lab</span>
            <span className="border-2 border-[#183f36] bg-[#fffef9] px-3 py-2">本机保存</span>
          </div>
        </div>
      </header>

      {mode === "studio" ? (
        <>
          <section className="no-print border-b-2 border-[#183f36] bg-[#ffd84d]">
            <div className="mx-auto max-w-[1380px] px-5 py-9 sm:px-8 sm:py-11">
              <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                  <p className="font-mono text-[11px] font-black uppercase tracking-[0.22em]">Tonight&apos;s tiny expedition</p>
                  <h1 className="mt-2 font-[family-name:var(--font-display)] text-4xl font-black leading-none tracking-[-0.045em] sm:text-6xl">今天，去哪里探险？</h1>
                </div>
                <p className="max-w-md border-l-2 border-[#183f36] pl-4 text-sm font-bold leading-6">挑三样东西，马上得到一张能打印、能画写、也能在手机上玩的任务纸。</p>
              </div>
            </div>
          </section>

          <section className="no-print mission-ticket border-b-2 border-[#183f36] bg-[#fffef9]">
            <div className="mx-auto grid max-w-[1380px] divide-y-2 divide-dashed divide-[#183f36]/35 px-5 sm:px-8 lg:grid-cols-[0.7fr_1.35fr_0.7fr_auto] lg:divide-x-2 lg:divide-y-0">
              <div className="py-5 lg:pr-6"><PillGroup label="01 / 探险队员" values={AGE_GROUPS} value={ageGroup} onChange={setAgeGroup} /></div>
              <fieldset className="py-5 lg:px-6">
                <legend className="mb-3 font-mono text-[11px] font-black uppercase tracking-[0.16em]">02 / 任务工具</legend>
                <div className="grid gap-2 sm:grid-cols-3">
                  {KIT_FORMATS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={format === item.id}
                      onClick={() => setFormat(item.id)}
                      className={`group flex min-h-[76px] items-center gap-2 border-2 p-2.5 text-left transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#78cbe7] ${format === item.id ? "border-[#183f36] bg-[#78cbe7] shadow-[3px_3px_0_#183f36]" : "border-[#183f36]/25 hover:border-[#183f36]"}`}
                    >
                      <span className="text-2xl" aria-hidden>{FORMAT_ICONS[item.id]}</span>
                      <span><span className="block text-sm font-black">{item.label}</span><span className="mt-0.5 block text-[10px] font-bold leading-tight opacity-70">{item.title}</span></span>
                    </button>
                  ))}
                </div>
              </fieldset>
              <div className="py-5 lg:px-6">
                <PillGroup label="03 / 探险地点" values={INTERESTS} value={interest} onChange={setInterest} renderLabel={(item) => <><span className="mr-1" aria-hidden>{INTEREST_ICONS[item]}</span>{item}</>} />
              </div>
              <div className="flex min-w-[170px] flex-col justify-center gap-2 py-5 lg:pl-6">
                <button type="button" onClick={printKit} className="flex items-center justify-center gap-2 border-2 border-[#183f36] bg-[#f2634c] px-5 py-3 text-sm font-black text-white shadow-[4px_4px_0_#183f36] transition hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#78cbe7]"><Printer size={17} /> 打印这张</button>
                <button type="button" onClick={startChallenge} className="flex items-center justify-center gap-2 border-2 border-[#183f36] bg-[#183f36] px-5 py-3 text-sm font-black text-white transition hover:bg-[#24594d] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd84d]">手机上玩 <ChevronRight size={16} /></button>
              </div>
            </div>
          </section>

          <section className="explorer-stage px-5 py-10 sm:px-8 sm:py-14">
            <div className="mx-auto grid max-w-[1180px] gap-7 lg:grid-cols-[minmax(0,760px)_260px] lg:items-start">
              <div aria-label="A4 探索包实时预览">
                <div className="mb-4 flex items-center justify-between font-mono text-[10px] font-black uppercase tracking-[0.16em] text-[#f3efe4]">
                  <span>Live mission sheet</span><span>210 × 297 mm</span>
                </div>
                <div className="paper-tape" aria-hidden />
                <div className="print-preview-frame"><PrintableKitSheet kit={kit} /></div>
              </div>

              <aside className="no-print lg:sticky lg:top-6">
                <div className="border-2 border-[#183f36] bg-[#fffef9] p-5 shadow-[7px_7px_0_#f2634c]">
                  <p className="font-mono text-[10px] font-black uppercase tracking-[0.18em]">Mission ready</p>
                  <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-black">{kit.interest}探险包</h2>
                  <dl className="mt-5 space-y-3 border-y-2 border-dashed border-[#183f36]/30 py-4 text-sm font-bold">
                    <div className="flex justify-between"><dt>时间</dt><dd>{kit.durationMinutes} 分钟</dd></div>
                    <div className="flex justify-between"><dt>玩法</dt><dd>{kit.formatTitle}</dd></div>
                    <div className="flex justify-between"><dt>任务</dt><dd>3 项</dd></div>
                  </dl>
                  <button type="button" onClick={() => rememberKit("已保存到最近制作")} className="mt-4 flex w-full items-center justify-center gap-2 border-2 border-[#183f36] bg-[#ffd84d] px-4 py-3 text-sm font-black hover:bg-[#ffe478] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#78cbe7]"><Save size={16} /> 收进任务夹</button>
                  <p aria-live="polite" className="mt-2 min-h-5 text-center text-xs font-bold text-[#27715e]">{notice}</p>
                </div>
                <div className="mt-6 grid grid-cols-3 border-y-2 border-[#f3efe4]/50 py-4 text-center font-mono text-[9px] font-black uppercase tracking-wide text-[#f3efe4]">
                  <span><Clock3 className="mx-auto mb-1" size={16} />8–12 min</span><span><Printer className="mx-auto mb-1" size={16} />A4</span><span><Star className="mx-auto mb-1" size={16} />Local</span>
                </div>
              </aside>
            </div>
          </section>

          {recentKits.length > 0 ? (
            <section className="no-print bg-[#78cbe7] px-5 py-10 sm:px-8" aria-labelledby="recent-title">
              <div className="mx-auto max-w-[1380px]">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="font-mono text-[10px] font-black uppercase tracking-[0.18em]">Mission archive</p>
                    <h2 id="recent-title" className="mt-1 font-[family-name:var(--font-display)] text-3xl font-black">任务夹</h2>
                  </div>
                  <p className="text-xs font-bold text-[#67758a]">只保存在当前浏览器</p>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {recentKits.slice(0, 4).map((saved) => (
                    <article key={saved.id} className="border-2 border-[#183f36] bg-[#fffef9] p-4 shadow-[4px_4px_0_#183f36]">
                      <button type="button" onClick={() => openSaved(saved)} className="w-full text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#ffd84d]">
                        <p className="font-mono text-[10px] font-black uppercase text-[#b43f31]">{saved.ageGroup} · {saved.interest}</p>
                        <h3 className="mt-1.5 font-black">{saved.title}</h3>
                        <p className="mt-2 text-xs font-medium text-[#6d7a8e]">{new Date(saved.createdAt).toLocaleDateString("zh-CN")}</p>
                      </button>
                      <div className="mt-3 flex items-center justify-between border-t border-[#e3e9ee] pt-2.5">
                        <button type="button" onClick={() => openSaved(saved)} className="text-xs font-black text-[#3c708b]">重新打开</button>
                        <button type="button" onClick={() => deleteRecentKit(saved.id)} className="rounded-lg p-1.5 text-[#7b8798] hover:bg-[#ffe5df] hover:text-[#a43e31]" aria-label={`删除 ${saved.title}`}><Trash2 size={15} /></button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          ) : null}
        </>
      ) : null}

      {mode === "play" && activeCard ? (
        <section className="explorer-stage no-print flex min-h-[calc(100vh-72px)] flex-col justify-center px-5 py-8 sm:px-8">
          <div className="mx-auto w-full max-w-3xl">
          <div className="mb-5 flex items-center justify-between text-[#f3efe4]">
            <button type="button" onClick={() => setMode("studio")} className="border-2 border-[#f3efe4] p-2 hover:bg-[#f3efe4] hover:text-[#183f36]" aria-label="返回探索包"><ArrowLeft /></button>
            <p className="font-mono text-[11px] font-black uppercase tracking-[0.16em]">Mission {cardIndex + 1} / {kit.cards.length}</p>
            <div className="flex gap-1" aria-label={`已到第 ${cardIndex + 1} 题`}>
              {kit.cards.map((card, index) => <span key={card.id} className={`h-2.5 w-8 border border-[#f3efe4] ${index <= cardIndex ? "bg-[#ffd84d]" : "bg-transparent"}`} />)}
            </div>
          </div>
          <div className="border-2 border-[#183f36] bg-[#fffef9] p-6 text-center shadow-[10px_10px_0_#f2634c] sm:p-10">
            <span className="mx-auto grid h-24 w-24 place-items-center rounded-full border-2 border-[#183f36] bg-[#ffd84d] text-6xl shadow-[4px_4px_0_#183f36]" aria-hidden>{activeCard.icon}</span>
            <p className="mt-6 font-mono text-[11px] font-black uppercase tracking-[0.18em] text-[#b43f31]">{activeCard.title}</p>
            <h1 className="mx-auto mt-3 max-w-xl text-2xl font-black leading-tight sm:text-4xl">{activeCard.prompt}</h1>
            <div className="mx-auto mt-8 grid max-w-xl gap-3">
              {activeCard.choices.map((choice, index) => {
                const answered = selectedAnswer !== undefined;
                const correct = index === activeCard.answer;
                const selected = selectedAnswer === index;
                return (
                  <button key={choice} type="button" disabled={answered} onClick={() => chooseAnswer(index)} className={`border-2 px-5 py-4 text-left text-lg font-black transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#78cbe7] ${answered && correct ? "border-[#183f36] bg-[#a7d9a0]" : selected ? "border-[#183f36] bg-[#f2634c] text-white" : "border-[#183f36]/30 bg-white hover:border-[#183f36] hover:bg-[#ffd84d]/30"}`}>
                    <span className="mr-3 text-[#7b8899]">{String.fromCharCode(65 + index)}</span>{choice}
                  </button>
                );
              })}
            </div>
            {selectedAnswer !== undefined ? (
              <div className={`mx-auto mt-6 max-w-xl border-2 border-[#183f36] px-5 py-4 text-left font-bold ${selectedAnswer === activeCard.answer ? "bg-[#a7d9a0]" : "bg-[#ffd84d]"}`}>
                <p>{selectedAnswer === activeCard.answer ? "答对了，发现得很仔细！" : "没关系，我们已经找到正确线索了。"}</p>
                <p className="mt-1 text-sm opacity-80">一起聊聊：{activeCard.parentTip}</p>
              </div>
            ) : null}
            {selectedAnswer !== undefined ? (
              <button type="button" onClick={() => cardIndex === kit.cards.length - 1 ? finishChallenge() : setCardIndex((index) => index + 1)} className="mt-6 inline-flex items-center gap-2 border-2 border-[#183f36] bg-[#183f36] px-6 py-3 font-black text-white shadow-[4px_4px_0_#ffd84d]">
                {cardIndex === kit.cards.length - 1 ? "看看今天的成果" : "下一个任务"}<ArrowRight size={18} />
              </button>
            ) : null}
          </div>
          </div>
        </section>
      ) : null}

      {mode === "result" ? (
        <section className="explorer-stage no-print flex min-h-[calc(100vh-72px)] flex-col justify-center px-5 py-10 text-center">
          <div className="mx-auto w-full max-w-2xl border-2 border-[#183f36] bg-[#fffef9] p-8 shadow-[12px_12px_0_#ffd84d] sm:p-12">
            <div className="mx-auto grid h-24 w-24 rotate-[-6deg] place-items-center rounded-full border-2 border-[#183f36] bg-[#f2634c] text-5xl shadow-[4px_4px_0_#183f36]">🌟</div>
            <p className="mt-7 font-mono text-[11px] font-black uppercase tracking-[0.2em] text-[#b43f31]">Mission complete</p>
            <h1 className="mt-3 text-4xl font-black">找到 {score} / {kit.cards.length} 条线索</h1>
            <p className="mx-auto mt-4 max-w-md font-bold leading-7 text-[#49675f]">最重要的不是全部答对，而是孩子愿意观察、思考，并把自己的理由说出来。</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              <button type="button" onClick={startChallenge} className="flex items-center justify-center gap-2 border-2 border-[#183f36] bg-[#ffd84d] px-4 py-3 font-black"><RotateCcw size={18} /> 再玩一次</button>
              <button type="button" onClick={() => setMode("studio")} className="flex items-center justify-center gap-2 border-2 border-[#183f36] bg-[#183f36] px-4 py-3 font-black text-white"><Home size={18} /> 制作新任务</button>
            </div>
            <button type="button" onClick={() => setMode("studio")} className="mt-5 inline-flex items-center gap-2 text-sm font-black text-[#49675f] hover:text-[#b43f31]"><Check size={17} /> 返回打印探索包</button>
          </div>
        </section>
      ) : null}
    </main>
  );
}
