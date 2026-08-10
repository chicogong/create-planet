import type { LearningKit, PrintableActivity } from "@/lib/learning-kit";

function ChoiceList({ activity, compact = false }: { activity: PrintableActivity; compact?: boolean }) {
  return (
    <div className={`mt-2.5 grid gap-1.5 ${compact ? "grid-cols-3" : ""}`}>
      {activity.choices.map((choice, index) => (
        <div key={choice} className="flex items-center gap-2 rounded-lg border border-[#ccd6df] px-2.5 py-1.5 text-[11px] font-bold text-[#455267]">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-[#8797a8] text-[9px]">
            {String.fromCharCode(65 + index)}
          </span>
          {choice}
        </div>
      ))}
    </div>
  );
}

function ObservationActivity({ activity, index }: { activity: PrintableActivity; index: number }) {
  return (
    <section className="paper-activity rounded-[18px] border-2 border-[#d5dee6] bg-white p-3.5">
      <div className="flex items-start justify-between gap-3">
        <span className="text-3xl" aria-hidden>{activity.icon}</span>
        <span className="rounded-full bg-[#eaf4ff] px-2.5 py-1 text-[10px] font-black text-[#526b83]">发现 {index + 1}</span>
      </div>
      <h3 className="mt-2 text-[15px] font-black">{activity.title}</h3>
      <p className="mt-1 text-[11px] font-medium leading-4 text-[#617084]">{activity.instruction}</p>
      <p className="mt-2 text-xs font-bold leading-[1.45] text-[#263247]">{activity.prompt}</p>
      <ChoiceList activity={activity} compact />
      <p className="mt-2.5 text-[11px] font-bold text-[#435168]">{activity.responseLabel}</p>
    </section>
  );
}

function NumberActivity({ activity, index }: { activity: PrintableActivity; index: number }) {
  return (
    <section className="paper-activity relative flex gap-3 rounded-[18px] border-2 border-[#d5dee6] bg-white p-3.5">
      <div className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border-2 border-[#172133] bg-[#f4c95d] text-sm font-black">{index + 1}</div>
      <div className="min-w-0 flex-1">
        <h3 className="text-[15px] font-black">{activity.title}</h3>
        <p className="mt-1 text-[11px] font-medium leading-4 text-[#617084]">{activity.instruction}</p>
        <p className="mt-2 text-xs font-bold leading-[1.45] text-[#263247]">{activity.prompt}</p>
        <ChoiceList activity={activity} />
        <p className="mt-2.5 text-[11px] font-bold text-[#435168]">{activity.responseLabel}</p>
      </div>
    </section>
  );
}

function LogicActivity({ activity, index }: { activity: PrintableActivity; index: number }) {
  return (
    <section className="cut-card paper-activity rounded-[18px] bg-white p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xl" aria-hidden>{activity.icon}</span>
        <span className="text-[9px] font-black uppercase tracking-[0.15em] text-[#8a6670]">推理卡 {index + 1} · 沿线剪下</span>
      </div>
      <h3 className="mt-2 text-[15px] font-black">{activity.title}</h3>
      <p className="mt-1 text-[11px] font-medium leading-4 text-[#617084]">{activity.instruction}</p>
      <p className="mt-2 text-xs font-bold leading-[1.45] text-[#263247]">{activity.prompt}</p>
      <ChoiceList activity={activity} />
      <p className="mt-2.5 text-[11px] font-bold text-[#435168]">{activity.responseLabel}</p>
    </section>
  );
}

export default function PrintableKitSheet({ kit }: { kit: LearningKit }) {
  return (
    <article id="print-sheet" className="printable-sheet print-surface mx-auto bg-[#fffdf7] text-[#172133]">
      <header className="flex items-end justify-between gap-4 border-b-2 border-dashed border-[#aebac6] pb-3">
        <div>
          <p className="text-[9px] font-black uppercase tracking-[0.22em] text-[#e85f49]">Aimake · 今日探索</p>
          <h2 className="mt-1 text-[22px] font-black leading-tight tracking-[-0.025em]">{kit.title}</h2>
          <p className="mt-1 text-[11px] font-bold text-[#617084]">{kit.subtitle}</p>
        </div>
        <div className="shrink-0 rounded-xl bg-[#ddefd9] px-3 py-2 text-right text-[10px] font-black text-[#347052]">
          <span className="block">约 {kit.durationMinutes} 分钟</span>
          <span className="block">3 个探索任务</span>
        </div>
      </header>

      <div className={`mt-3 ${kit.format === "logic-cards" ? "grid grid-cols-2 gap-3" : "grid gap-3"}`}>
        {kit.activities.map((activity, index) =>
          kit.format === "observation-hunt" ? (
            <ObservationActivity key={activity.id} activity={activity} index={index} />
          ) : kit.format === "number-route" ? (
            <NumberActivity key={activity.id} activity={activity} index={index} />
          ) : (
            <LogicActivity key={activity.id} activity={activity} index={index} />
          ),
        )}
      </div>

      <aside className="mt-3 rounded-xl bg-[#fff2c8] px-3.5 py-2.5 text-[10px] font-bold leading-4 text-[#675629]">
        <span className="font-black">陪伴提示：</span>{" "}
        {kit.activities.map((activity) => activity.parentTip).join("　·　")}
      </aside>
      <div className="mt-3 h-20 rounded-xl border-2 border-dashed border-[#bdc8d2] px-3.5 py-2.5 text-[10px] font-bold text-[#6b7889]">
        自由发现区 · 画下、写下，或者贴上孩子今天找到的新线索
      </div>
      <footer className="mt-3 flex items-center justify-between border-t-2 border-dashed border-[#aebac6] pt-2.5 text-[10px] font-bold text-[#69768a]">
        <span>完成日期：____________</span>
        <span>今天获得：☆ ☆ ☆</span>
      </footer>
    </article>
  );
}
