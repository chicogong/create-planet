"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Check, Crown } from "lucide-react";

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PaywallModal({ isOpen, onClose }: PaywallModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40  print:hidden"
      >
        <motion.div 
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl overflow-hidden shadow-2xl max-w-md w-full relative"
        >
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center bg-slate-100 rounded-full text-slate-500 hover:bg-slate-200 transition-colors z-10"
          >
            <X size={16} />
          </button>
          
          <div className="bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto mb-4 flex items-center justify-center  shadow-inner border border-white/30">
              <Crown className="text-yellow-300 w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-white tracking-tight mb-2">解锁无限创造力</h3>
            <p className="text-white/80 font-medium text-sm">升级 Pro 版，释放 AI 星球的全部能量</p>
          </div>
          
          <div className="p-8 pb-4">
            <ul className="space-y-4 mb-8">
              {[
                "无限次 AI 卡片生成 (告别次数限制)",
                "去除底部 Aimake Universe 水印",
                "解锁高级绘本故事模型",
                "一键批量导出整套知识图谱"
              ].map((feature, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700 font-medium text-sm">
                  <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                    <Check size={12} strokeWidth={3} />
                  </div>
                  {feature}
                </li>
              ))}
            </ul>
            
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col items-center mb-6">
              <p className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">目前为内测阶段</p>
              <div className="w-32 h-32 bg-white border border-slate-200 rounded-xl flex items-center justify-center mb-2 shadow-sm relative overflow-hidden">
                {/* 占位二维码 */}
                <div className="absolute inset-2 border-2 border-dashed border-slate-300 rounded-lg flex flex-col items-center justify-center gap-2">
                   <span className="text-2xl opacity-50">📱</span>
                   <p className="text-xs text-slate-400 font-medium text-center">主理人<br/>微信二维码</p>
                </div>
              </div>
              <p className="text-sm font-bold text-indigo-600 mt-2">扫码添加主理人，获取内测解锁码</p>
            </div>
            
            <button 
              onClick={onClose}
              className="w-full py-4 rounded-xl font-bold text-slate-400 hover:bg-slate-50 transition-colors"
            >
              我再看看
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
