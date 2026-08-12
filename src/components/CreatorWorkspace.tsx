"use client";

import Image from "next/image";

import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import Link from "next/link";
import { FlashcardForge } from "@/components/FlashcardForge";
import { Portfolio } from "@/components/Portfolio";
import { EcosystemPromo } from "@/components/EcosystemPromo";
import { saveToPortfolio, PortfolioItem } from "@/lib/storage";
import { getStroke } from "perfect-freehand";

function getSvgPathFromStroke(stroke: number[][]) {
  if (!stroke.length) return "";

  const d = stroke.reduce(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length];
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
      return acc;
    },
    ["M", ...stroke[0], "Q"]
  );

  d.push("Z");
  return d.join(" ");
}

export default function CreatorWorkspace() {
  const [activeTab, setActiveTab] = useState("canvas");
  const [inputText, setInputText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  
  // Story state
  const [isWeaving, setIsWeaving] = useState(false);
  const [story, setStory] = useState<string | null>(null);
  
  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [lines, setLines] = useState<number[][][]>([]);
  const [currentLine, setCurrentLine] = useState<number[][]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Portfolio state tracking
  const [currentPortfolioId, setCurrentPortfolioId] = useState<string | null>(null);
  const [currentSketchBase64, setCurrentSketchBase64] = useState<string | null>(null);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);

  // Load background image when sketchBase64 changes
  useEffect(() => {
    if (!currentSketchBase64) return;
    let isActive = true;
    const img = new window.Image();
    img.onload = () => {
      if (isActive) setBackgroundImage(img);
    };
    img.src = currentSketchBase64;
    return () => { isActive = false; };
  }, [currentSketchBase64]);

  // Effect to draw perfect-freehand strokes and background image
  useEffect(() => {
    if (activeTab !== 'canvas' || !canvasRef.current) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw background image if available
    if (backgroundImage) {
      ctx.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
    }
    
    ctx.fillStyle = '#000000';
    
    const options = {
      size: 10,
      thinning: 0.5,
      smoothing: 0.5,
      streamline: 0.5,
    };

    // Draw all saved lines
    for (const line of lines) {
      if (line.length === 0) continue;
      const stroke = getStroke(line, options);
      const pathData = getSvgPathFromStroke(stroke);
      ctx.fill(new Path2D(pathData));
    }
    
    // Draw current line
    if (currentLine.length > 0) {
      const stroke = getStroke(currentLine, options);
      const pathData = getSvgPathFromStroke(stroke);
      ctx.fill(new Path2D(pathData));
    }
  }, [lines, currentLine, activeTab, backgroundImage]);

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setCurrentLine([[x, y, e.pressure]]);
    setIsDrawing(true);
    canvas.setPointerCapture(e.pointerId);
  };

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    setCurrentLine(prev => [...prev, [x, y, e.pressure]]);
  };

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.releasePointerCapture(e.pointerId);
    }
    setIsDrawing(false);
    if (currentLine.length > 0) {
      setLines(prev => [...prev, currentLine]);
      setCurrentLine([]);
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    setLines([]);
    setCurrentLine([]);
    setCurrentSketchBase64(null);
    setBackgroundImage(null);
    
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    setResultImage(null);
    setStory(null);
    setCurrentPortfolioId(null);
  };

  const handleGenerate = async () => {
    if (activeTab !== 'canvas' || !canvasRef.current) return;
    
    setIsGenerating(true);
    setResultImage(null);

    try {
      const dataUrl = canvasRef.current.toDataURL("image/jpeg", 0.9);
      const base64Image = dataUrl.split(",")[1];

      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          prompt: inputText || "一座魔法森林里闪闪发光的童话小屋，迪士尼3D动画风格", 
          inputImage: base64Image 
        })
      });

      const data = await response.json();
      
      if (data.imageUrl) {
        setResultImage(data.imageUrl);
        
        // Save to Portfolio
        const newId = uuidv4();
        setCurrentPortfolioId(newId);
        setCurrentSketchBase64(dataUrl);
        
        await saveToPortfolio({
          id: newId,
          prompt: inputText || "一座魔法森林里闪闪发光的童话小屋",
          sketchBase64: dataUrl,
          generatedImageUrl: data.imageUrl,
          createdAt: Date.now()
        });
      } else {
        alert("生成失败，请查看控制台日志: " + (data.error || "未知错误"));
      }
    } catch (err) {
      console.error(err);
      alert("网络错误，无法连接到生成接口");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWeaveStory = async () => {
    setIsWeaving(true);
    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: inputText })
      });
      const data = await response.json();
      if (data.story) {
        setStory(data.story);
        
        // Update Portfolio with story
        if (currentPortfolioId && currentSketchBase64) {
          await saveToPortfolio({
            id: currentPortfolioId,
            prompt: inputText || "一座魔法森林里闪闪发光的童话小屋",
            sketchBase64: currentSketchBase64,
            generatedImageUrl: resultImage || undefined,
            story: data.story,
            createdAt: Date.now()
          });
        }
      } else {
        alert("故事编写失败：" + data.error);
      }
    } catch (err) {
      console.error(err);
      alert("网络错误，无法连接到故事引擎");
    } finally {
      setIsWeaving(false);
    }
  };

  const handleLoadPortfolioItem = (item: PortfolioItem) => {
    setActiveTab("canvas");
    setResultImage(item.generatedImageUrl || null);
    setStory(item.story || null);
    setInputText(item.prompt || "");
    setCurrentPortfolioId(item.id);
    setCurrentSketchBase64(item.sketchBase64 || null);
    if (!item.sketchBase64) {
      setBackgroundImage(null);
    }
    
    // We let the useEffect handle the drawing once the canvas mounts
    setLines([]);
    setCurrentLine([]);
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 overflow-hidden print:h-auto print:bg-white print:block">
      {/* Sidebar (Hidden on Mobile & Print) */}
      <aside className="hidden md:flex w-64 border-r border-white/40 bg-white/60  flex-col shadow-sm z-10 print:hidden">
        <Link href="/" className="h-20 flex items-center px-6 border-b border-white/40 hover:opacity-80 transition-opacity">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center mr-3 shadow-md">
            <span className="text-white text-lg font-bold leading-none mt-[-2px]">✧</span>
          </div>
          <h1 className="text-xl font-black bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-500 tracking-tight">
            Create Planet
          </h1>
        </Link>
        
        <nav className="flex-1 px-4 py-6 space-y-2">
          <button 
            onClick={() => setActiveTab("canvas")}
            className={`w-full flex items-center px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === 'canvas' ? 'bg-white shadow-[0_4px_20px_-4px_rgba(168,85,247,0.2)] text-purple-600 font-semibold' : 'hover:bg-white/50 text-slate-500'}`}
          >
            <span className="text-xl mr-3">🎨</span>
            魔法画板
            <span className="ml-auto text-[10px] uppercase font-bold tracking-wider text-white bg-gradient-to-r from-orange-400 to-red-400 px-2 py-1 rounded-full shadow-sm">New</span>
          </button>
          
          <button 
            onClick={() => setActiveTab("flashcard")}
            className={`w-full flex items-center px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === 'flashcard' ? 'bg-white shadow-[0_4px_20px_-4px_rgba(168,85,247,0.2)] text-purple-600 font-semibold' : 'hover:bg-white/50 text-slate-500'}`}
          >
            <span className="text-xl mr-3">🗂️</span>
            闪卡锻造炉
          </button>

          <button 
            onClick={() => setActiveTab("portfolio")}
            className={`w-full flex items-center px-4 py-3 rounded-2xl transition-all duration-300 ${activeTab === 'portfolio' ? 'bg-white shadow-[0_4px_20px_-4px_rgba(168,85,247,0.2)] text-purple-600 font-semibold' : 'hover:bg-white/50 text-slate-500'}`}
          >
            <span className="text-xl mr-3">🖼️</span>
            我的作品集
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 print:w-full print:bg-white print:h-auto">
        <header className="h-20 flex items-center justify-between px-8 bg-white/40  border-b border-white/40 z-10 shadow-[0_4px_30px_rgba(0,0,0,0.02)] print:hidden">
          <h2 className="text-2xl font-bold text-slate-700 tracking-tight flex items-center gap-2">
            {activeTab === 'canvas' && '魔法画板'}
            {activeTab === 'flashcard' && '闪卡锻造炉'}
            {activeTab === 'portfolio' && '我的作品集'}
            {activeTab === 'canvas' && (
              <span className="text-orange-500 text-sm font-medium px-2 py-1 bg-orange-100 rounded-lg ml-2">星际生图引擎</span>
            )}
            {activeTab === 'flashcard' && (
              <span className="text-orange-500 text-sm font-medium px-2 py-1 bg-orange-100 rounded-lg ml-2">AIGC 知识提炼引擎</span>
            )}
          </h2>
        </header>

        {/* Workspace Stage */}
        {activeTab === 'canvas' && (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden print:overflow-visible">
          
          {/* Left: Input Area (Hidden on Print) */}
          <div className="w-full md:w-1/2 p-4 md:p-8 flex flex-col relative z-10 print:hidden border-b md:border-b-0 md:border-r border-white/20">
            <div className="mb-4 flex justify-between items-end">
              <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">
                画下你的想象 (Draw Here)
              </label>
              <button onClick={clearCanvas} className="text-xs text-orange-500 font-medium hover:underline bg-orange-50 px-3 py-1 rounded-full">
                🗑️ 清空画板
              </button>
            </div>
            
            <div className={`relative flex-1 rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(0,0,0,0.04)] bg-white border border-white/80 group focus-within:shadow-[0_8px_40px_rgba(168,85,247,0.15)] focus-within:border-purple-200 transition-all duration-500 flex flex-col`}>
              <div className="flex-1 flex flex-col relative z-10 p-4">
                <div className="flex-1 bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 flex items-center justify-center cursor-crosshair overflow-hidden relative">
                  <canvas 
                    ref={canvasRef}
                    width={512}
                    height={512}
                    className="w-full h-full object-contain touch-none"
                    onPointerDown={startDrawing}
                    onPointerMove={draw}
                    onPointerUp={stopDrawing}
                    onPointerOut={stopDrawing}
                  />
                </div>
                <div className="mt-4">
                  <input 
                    type="text"
                    placeholder="施加魔法咒语，比如：'闪闪发光的童话小屋，迪士尼风格'..."
                    className="w-full bg-slate-100 rounded-full px-6 py-4 outline-none text-slate-700 focus:bg-white focus:shadow-[0_4px_20px_-4px_rgba(249,115,22,0.2)] focus:ring-2 focus:ring-orange-200 transition-all"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    disabled={isGenerating}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button 
                className="group relative px-8 py-4 bg-slate-900 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:hover:-translate-y-0 disabled:cursor-not-allowed"
                onClick={handleGenerate}
                disabled={isGenerating || (lines.length === 0 && !currentSketchBase64)}
              >
                <div className="absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-gradient-to-r from-orange-500 to-red-500"></div>
                <span className="relative flex items-center gap-2 text-white font-bold tracking-wide">
                  {isGenerating ? (
                    <><span className="animate-spin text-xl">✨</span> 魔法生效中...</>
                  ) : (
                    <><span className="text-xl">✨</span> 变成大片！</>
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Right: Output Preview */}
          <div className="w-full md:w-1/2 bg-black/[0.02]  p-4 md:p-8 shadow-inner overflow-y-auto print:w-full print:border-none print:bg-white print:p-0 print:shadow-none print:overflow-visible">
            <div className="mb-6 flex items-center gap-3 print:hidden">
              <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">魔法相框 (Preview)</label>
            </div>
            
            {/* Empty State */}
            {!isGenerating && !resultImage && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                <div className="w-24 h-24 rounded-3xl bg-white shadow-sm flex items-center justify-center opacity-60">
                  <span className="text-4xl">👻</span>
                </div>
                <p className="font-medium">等你在左边大显身手</p>
              </div>
            )}

            {/* Generating State */}
            {isGenerating && !resultImage && (
              <div className="h-full flex flex-col items-center justify-center">
                <div className="relative w-full max-w-md aspect-square bg-white rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.1)] border-8 border-white group overflow-hidden">
                   <div className="absolute inset-0 bg-slate-100 animate-pulse rounded-2xl flex items-center justify-center">
                      <span className="text-slate-400 font-medium animate-bounce">正在将你的线稿传送到云端...</span>
                   </div>
                </div>
              </div>
            )}

            {/* Success State */}
            {resultImage && !isGenerating && (
              <div className="h-full flex flex-col items-center justify-center animate-in zoom-in duration-500">
                <div className="relative w-full max-w-md aspect-square bg-white rounded-3xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.2)] border-8 border-white group overflow-hidden transition-all hover:scale-[1.02]">
                   <Image src={resultImage} alt="Generated result" width={800} height={800} className="w-full h-full object-cover rounded-2xl" />
                   
                   {!story && (
                     <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                       <button 
                         onClick={handleWeaveStory}
                         disabled={isWeaving}
                         className="px-6 py-3 bg-white/20  border border-white/50 text-white font-bold rounded-full shadow-lg hover:bg-white/30 hover:scale-105 transition-all"
                       >
                         {isWeaving ? "✨ AI 正在构思..." : "✍️ 为这幅画写个童话"}
                       </button>
                     </div>
                   )}
                   <div className="absolute -bottom-16 left-0 w-full p-6 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end group-hover:bottom-0 transition-all duration-300">
                     <p className="text-white font-bold text-lg">{inputText || "魔法小屋"}</p>
                     <p className="text-white/80 text-sm">小画家的杰作 · Create Planet 呈现</p>
                   </div>
                </div>
                
                {story && (
                  <div className="mt-8 w-full max-w-md bg-white/80  rounded-3xl p-6 shadow-xl border border-white/60 animate-in slide-in-from-bottom-8 duration-500 relative print:shadow-none print:border-none print:mt-4">
                    <div className="absolute -top-4 left-6 bg-gradient-to-r from-pink-400 to-purple-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm print:hidden">
                      ✨ Create Planet 故事编织机
                    </div>
                    <div className="prose prose-sm text-slate-600 whitespace-pre-wrap leading-relaxed mt-2 font-medium print:text-black print:text-lg">
                      {story}
                    </div>
                    
                    {/* 导出与发送 按钮 (仅在非打印时显示) */}
                    <div className="mt-6 flex justify-end gap-3 print:hidden">
                      <button 
                        onClick={async () => {
                          try {
                            const { aimakeHub } = await import("@/lib/aimake-hub-client");
                            aimakeHub?.init();
                            
                            // Fetch existing backpack array
                            const rawBackpack = await aimakeHub?.getItem("aimake_backpack");
                            const backpack = Array.isArray(rawBackpack) ? rawBackpack : [];
                            
                            // Append new asset
                            const newItem = {
                              id: `asset-${Date.now()}`,
                              type: 'sprite',
                              name: inputText || "魔法造物",
                              url: resultImage,
                              timestamp: Date.now()
                            };
                            
                            // Save updated backpack to Hub
                            await aimakeHub?.setItem(
                              "aimake_backpack",
                              [newItem, ...backpack.filter((item) => item?.id !== newItem.id)].slice(0, 20),
                            );
                            alert("✅ 创意资产已存入你的【星际大背包】！所有星球互通可用！");
                          } catch (e) {
                            console.error(e);
                            alert("发射失败，请重试！");
                          }
                        }}
                        className="px-5 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-sm font-semibold rounded-xl shadow-[0_0_15px_rgba(99,102,241,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] hover:scale-105 transition-all flex items-center gap-2"
                      >
                        🎒 放入星际大背包
                      </button>
                      <button 
                        onClick={handleExportPDF}
                        className="px-5 py-2 bg-slate-800 text-white text-sm font-semibold rounded-xl shadow-md hover:bg-slate-700 transition-colors flex items-center gap-2"
                      >
                        🖨️ 导出 PDF 绘本
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        )}
        
        {activeTab === 'flashcard' && <FlashcardForge />}
        {activeTab === 'portfolio' && <Portfolio onSelect={handleLoadPortfolioItem} />}
        
        {/* Ecosystem Cross-promotion */}
        <EcosystemPromo />
      </main>
    </div>
  );
}
