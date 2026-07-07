"use client";

import { useState, useEffect } from "react";
import { PaywallModal } from "./PaywallModal";

interface Flashcard {
  title: string;
  pinyin?: string;
  content: string;
  example: string;
}

export function FlashcardForge() {
  const [topic, setTopic] = useState("");
  const [type, setType] = useState("知识卡片");
  const [isGenerating, setIsGenerating] = useState(false);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [showPaywall, setShowPaywall] = useState(false);
  const [credits, setCredits] = useState(3);

  // Local Portfolio: Save to localStorage on change
  useEffect(() => {
    if (cards.length > 0) {
      localStorage.setItem("aimake_flashcards", JSON.stringify(cards));
    }
  }, [cards]);

  // Local Portfolio: Load from localStorage on mount
  useEffect(() => {
    const savedCredits = localStorage.getItem("aimake_credits");
    if (savedCredits !== null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCredits(parseInt(savedCredits));
    }
    
    const saved = localStorage.getItem("aimake_flashcards");
    if (saved) {
      try {
        setCards(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleForge = async () => {
    if (!topic) return;
    
    if (credits <= 0) {
      setShowPaywall(true);
      return;
    }
    
    setIsGenerating(true);
    setCards([]);
    
    try {
      const response = await fetch('/api/generate-cards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, type })
      });
      const data = await response.json();
      if (data.cards) {
        setCards(data.cards);
        const newCredits = credits - 1;
        setCredits(newCredits);
        localStorage.setItem("aimake_credits", newCredits.toString());
      } else {
        alert("生成失败：" + (data.error || JSON.stringify(data)));
      }
    } catch (err) {
      console.error(err);
      alert("网络错误，无法连接到卡片生成引擎");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row overflow-hidden print:overflow-visible h-full bg-gradient-to-br from-indigo-50/50 to-purple-50/50 print:bg-white">
      {/* Left: Input Area */}
      <div className="w-full md:w-[380px] p-6 md:p-8 flex flex-col border-b md:border-b-0 md:border-r border-white/40 print:hidden z-10 overflow-y-auto bg-white/40  shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
        
        <div className="mb-8">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-purple-100/50 text-purple-700 text-xs font-bold uppercase tracking-widest mb-4 border border-purple-200/50">
            AI 知识提炼
          </div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">
            锻造属于你的<br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-500">
              极客记忆卡片
            </span>
          </h2>
          <p className="mt-3 text-sm text-slate-500 font-medium leading-relaxed">
            输入任何知识点，硅基大脑将为您秒级提炼出 4 张 A4 打印级的高质量教学卡片。
          </p>
        </div>
        
        <div className="space-y-6">
          <div className="group">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 group-focus-within:text-purple-500 transition-colors">
              学习主题 (Topic)
            </label>
            <input 
              type="text"
              placeholder="例如：光合作用、凑十法..."
              className="w-full bg-white/80 rounded-2xl px-5 py-4 outline-none text-slate-800 font-medium focus:bg-white focus:ring-4 focus:ring-purple-500/10 border border-white/60 focus:border-purple-300 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.02)]"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              disabled={isGenerating}
            />
          </div>
          
          <div className="group">
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 group-focus-within:text-purple-500 transition-colors">
              卡片类型 (Type)
            </label>
            <div className="relative">
              <select 
                className="w-full appearance-none bg-white/80 rounded-2xl px-5 py-4 outline-none text-slate-800 font-medium focus:bg-white focus:ring-4 focus:ring-purple-500/10 border border-white/60 focus:border-purple-300 transition-all shadow-[0_4px_20px_rgba(0,0,0,0.02)] cursor-pointer"
                value={type}
                onChange={(e) => setType(e.target.value)}
                disabled={isGenerating}
              >
                <option value="通用科普知识卡片">🧠 通用科普知识</option>
                <option value="数学与逻辑思维卡片">🔢 数学逻辑思维</option>
                <option value="英语词根与词汇卡片">🅰️ 英语词汇拆解</option>
                <option value="情绪与情商认知卡片">💖 情绪情商认知</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                ▼
              </div>
            </div>
          </div>

          <button 
            className="w-full group relative px-6 py-5 bg-slate-900 rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgba(168,85,247,0.3)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:hover:-translate-y-0 disabled:cursor-not-allowed mt-4"
            onClick={handleForge}
            disabled={isGenerating || !topic}
          >
            <div className="absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-purple-600 to-pink-500"></div>
            <span className="relative flex items-center justify-center gap-3 text-white font-bold tracking-wide text-lg">
              {isGenerating ? (
                <><span className="animate-spin">🌀</span> 脑力激荡中...</>
              ) : (
                <><span className="">✨</span> 一键锻造 <span className="text-sm bg-black/20 px-2 py-0.5 rounded-full ml-1 font-semibold">剩余 {credits} 次</span></>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Right: Output Preview */}
      <div className="flex-1 p-6 md:p-10 overflow-y-auto print:w-full print:bg-white print:p-0 print:overflow-visible">
        <div className="max-w-4xl mx-auto h-full flex flex-col">
          <div className="mb-8 flex items-center justify-between print:hidden">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest">A4 打印预览区 (Print Ready)</label>
            </div>
            {cards.length > 0 && (
              <div className="flex gap-3 print:hidden">
                <button 
                  onClick={handleExportPDF}
                  className="px-6 py-3 bg-white text-slate-700 border border-slate-200 font-bold rounded-2xl shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex items-center gap-2"
                >
                  🖨️ 基础打印 (带水印)
                </button>
                <button 
                  onClick={() => setShowPaywall(true)}
                  className="px-6 py-3 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white font-bold rounded-2xl shadow-lg hover:shadow-[0_8px_20px_rgba(168,85,247,0.3)] hover:-translate-y-0.5 transition-all flex items-center gap-2"
                >
                  ✨ 高清无水印导出 (Pro)
                </button>
              </div>
            )}
          </div>
          
          {!isGenerating && cards.length === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-6">
              <div className="w-32 h-32 rounded-[2rem] bg-white/50  shadow-[0_8px_40px_rgba(0,0,0,0.02)] border border-white flex items-center justify-center relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-purple-100/50 to-pink-100/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <span className="text-5xl relative z-10 filter grayscale group-hover:grayscale-0 transition-all duration-500">🗂️</span>
              </div>
              <p className="font-medium text-center text-slate-500 leading-relaxed max-w-sm">
                左侧输入你想教授的知识点<br/>AI 将立刻为你生成精美的结构化教学卡片
              </p>
            </div>
          )}

          {isGenerating && (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-24 h-24">
                <div className="absolute inset-0 border-4 border-purple-200 rounded-full animate-ping opacity-20"></div>
                <div className="absolute inset-2 border-4 border-pink-300 rounded-full animate-spin border-t-transparent"></div>
                <div className="absolute inset-0 flex items-center justify-center text-2xl">🧠</div>
              </div>
              <p className="mt-8 text-slate-600 font-bold tracking-widest uppercase text-sm animate-pulse">正在提炼核心知识骨架...</p>
            </div>
          )}

          {cards.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 print:grid-cols-2 print:gap-0 w-full h-fit pb-12 print:pb-0">
              {cards.map((card, idx) => (
                <div 
                  key={idx} 
                  className="aspect-[4/3] print:aspect-auto print:h-[calc(50vh-14mm)] bg-white rounded-[2.5rem] border-2 border-dashed border-slate-200/80 p-8 flex flex-col relative shadow-[0_10px_40px_rgba(0,0,0,0.03)] hover:shadow-[0_20px_50px_rgba(168,85,247,0.1)] hover:border-purple-300/50 transition-all duration-500 group print:p-10 print:shadow-none print:border-slate-400 print:rounded-none animate-in slide-in-from-bottom-8 fill-mode-both"
                  style={{ animationDelay: (idx * 150) + "ms" }}
                >
                  {/* Scissors icon for print */}
                  <div className="absolute -top-4 -left-4 w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200 print:hidden shadow-sm group-hover:scale-110 transition-transform">✂️</div>
                  
                  {/* Watermark for print */}
                  <div className="absolute bottom-4 right-6 opacity-0 print:opacity-30 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Aimake Universe
                  </div>
                  
                  <div className="flex-1 flex flex-col justify-center items-center text-center space-y-5 relative z-10">
                    <h3 className="text-4xl font-black text-slate-800 tracking-tight leading-tight">{card.title}</h3>
                    
                    {card.pinyin && (
                      <div className="inline-block px-4 py-1.5 bg-purple-50 rounded-full border border-purple-100">
                        <p className="text-sm font-bold text-purple-600 tracking-widest uppercase">{card.pinyin}</p>
                      </div>
                    )}
                    
                    <div className="w-16 h-1.5 bg-gradient-to-r from-purple-200 to-pink-200 rounded-full mx-auto my-2"></div>
                    
                    <p className="text-slate-600 font-semibold text-[1.1rem] leading-relaxed max-w-[85%]">
                      {card.content}
                    </p>
                  </div>
                  
                  <div className="mt-6 pt-5 border-t-2 border-slate-50 flex items-start gap-3 relative z-10">
                    <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center shrink-0">
                      <span className="text-lg">💡</span>
                    </div>
                    <p className="text-[13px] text-slate-500 font-medium text-left leading-relaxed mt-1">
                      {card.example}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <PaywallModal isOpen={showPaywall} onClose={() => setShowPaywall(false)} />
    </div>
  );
}
