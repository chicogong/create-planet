"use client";

import Image from "next/image";
import { useEffect, useState } from 'react';
import { getPortfolio, PortfolioItem, deleteFromPortfolio } from '@/lib/storage';

interface PortfolioProps {
  onSelect: (item: PortfolioItem) => void;
}

export function Portfolio({ onSelect }: PortfolioProps) {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadItems = async () => {
    try {
      const data = await getPortfolio();
      // Sort by newest first
      setItems(data.sort((a, b) => b.createdAt - a.createdAt));
    } catch (error) {
      console.error("Failed to load portfolio:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadItems();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("确定要删除这个作品吗？")) {
      await deleteFromPortfolio(id);
      await loadItems();
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center text-slate-400">
        <span className="animate-spin text-2xl mr-2">✨</span> 加载中...
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-slate-400 space-y-4 p-8 text-center">
        <div className="w-24 h-24 rounded-3xl bg-white shadow-sm flex items-center justify-center opacity-60">
          <span className="text-4xl">🗂️</span>
        </div>
        <p className="font-medium">你的作品集空空如也，快去魔法画板创作吧！</p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 bg-black/[0.02]  print:hidden">
      <div className="max-w-5xl mx-auto">
        <h3 className="text-2xl font-bold text-slate-700 tracking-tight mb-8">我的作品集</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map(item => (
            <div 
              key={item.id} 
              className="bg-white rounded-3xl p-3 shadow-[0_10px_30px_rgba(0,0,0,0.05)] border border-white group cursor-pointer hover:shadow-[0_10px_40px_rgba(168,85,247,0.15)] transition-all hover:-translate-y-1"
              onClick={() => onSelect(item)}
            >
              <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 relative mb-4">
                {item.generatedImageUrl ? (
                  <Image src={item.generatedImageUrl} alt={item.prompt || "Portfolio Item"} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <span className="text-3xl">👻</span>
                  </div>
                )}
                
                <button 
                  onClick={(e) => handleDelete(e, item.id)}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-red-500 transition-all"
                >
                  ✕
                </button>

                {item.story && (
                  <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/60  rounded-md text-[10px] font-bold text-white tracking-wider flex items-center gap-1">
                    <span>✍️</span> 包含故事
                  </div>
                )}
              </div>
              <div className="px-1 pb-1">
                <p className="text-sm font-bold text-slate-700 truncate" title={item.prompt}>{item.prompt || "无标题作品"}</p>
                <p className="text-xs text-slate-400 mt-1 font-medium">{new Date(item.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
