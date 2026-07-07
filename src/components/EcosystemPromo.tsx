"use client";

import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const PLANETS = [
  {
    name: "脑力星球",
    desc: "专注与记忆力训练",
    href: "https://kids.aimake.cc",
    color: "bg-blue-50 text-blue-600 border-blue-200",
    icon: "🧠"
  },
  {
    name: "数学星球",
    desc: "游戏化空间逻辑",
    href: "https://math.aimake.cc",
    color: "bg-rose-50 text-rose-600 border-rose-200",
    icon: "📐"
  },
  {
    name: "编程星球",
    desc: "导入卡片做游戏",
    href: "https://code.aimake.cc",
    color: "bg-indigo-50 text-indigo-600 border-indigo-200",
    icon: "🕹️"
  }
];

export function EcosystemPromo() {
  return (
    <div className="w-full mt-12 bg-white rounded-3xl p-8 shadow-sm border border-slate-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-amber-100 text-amber-500 rounded-xl flex items-center justify-center">
          <Sparkles size={24} />
        </div>
        <div>
          <h3 className="text-xl font-black text-slate-800">探索 Aimake 宇宙</h3>
          <p className="text-sm font-medium text-slate-500 mt-1">
            为孩子生成的卡片不仅能打印，还能直接带入以下星球进行互动学习！
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANETS.map((planet, i) => (
          <motion.a
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            key={planet.name}
            href={planet.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group block p-6 rounded-2xl border transition-all hover:scale-105 hover:shadow-lg ${planet.color}`}
          >
            <div className="text-4xl mb-4">{planet.icon}</div>
            <h4 className="font-bold text-lg mb-1 flex items-center gap-2">
              {planet.name}
              <ArrowRight size={16} className="opacity-0 group-hover:opacity-100 transition-opacity" />
            </h4>
            <p className="text-sm opacity-80">{planet.desc}</p>
          </motion.a>
        ))}
      </div>
    </div>
  );
}
