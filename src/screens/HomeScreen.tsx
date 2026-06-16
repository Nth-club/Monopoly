/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Plus, ArrowRight, Compass, DollarSign, HelpCircle } from 'lucide-react';

interface HomeScreenProps {
  onCreateClick: () => void;
  onJoinClick: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ onCreateClick, onJoinClick }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#1a1a2e] text-white flex flex-col justify-center items-center p-6 select-none"
    >
      <div className="max-w-md w-full text-center flex flex-col items-center gap-8">
        
        {/* LOGO & TITLE */}
        <div className="flex flex-col items-center gap-4">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="bg-gradient-to-br from-yellow-400 to-orange-500 w-16 h-16 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/20"
          >
            <span className="text-4xl font-black text-[#1a1a2e]">M</span>
          </motion.div>
          <div className="space-y-1">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tight leading-none bg-gradient-to-r from-yellow-400 via-orange-400 to-red-500 bg-clip-text text-transparent uppercase">
              Monopoly
            </h1>
            <p className="font-mono text-gray-400 uppercase tracking-widest text-[10px] leading-none mt-1">
              O'zbek multiplayer versiyasi
            </p>
          </div>
        </div>

        {/* CONTROLS BUTTON GROUP */}
        <div className="flex flex-col gap-4 w-full px-4">
          <button
            onClick={onCreateClick}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 hover:scale-[1.03] active:scale-[0.98] cursor-pointer text-slate-950 font-black py-4 px-8 rounded-2xl text-base flex items-center justify-center gap-2 shadow-2xl shadow-orange-500/25 transition-all"
          >
            <Plus size={18} className="stroke-[3]" /> Xona Yaratish
          </button>

          <button
            onClick={onJoinClick}
            className="w-full bg-[#16213e]/80 border-2 border-yellow-500/40 hover:border-yellow-400 hover:bg-yellow-500/5 hover:scale-[1.03] active:scale-[0.98] cursor-pointer text-yellow-400 font-bold py-4 px-8 rounded-2xl text-base flex items-center justify-center gap-2 transition-all backdrop-blur-md"
          >
            Xonaga Qoʻshilish <ArrowRight size={18} />
          </button>
        </div>

        {/* BOTTOM ICON STATS ROW */}
        <div className="w-full mt-4 flex flex-col gap-4 items-center">
          <div className="grid grid-cols-3 gap-3 w-full max-w-xs border border-white/5 bg-[#16213e]/40 p-4 rounded-2xl backdrop-blur-sm">
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-xl">🎲</span>
              <span className="text-[10px] text-gray-400 leading-tight font-medium">Zar Tashla</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <span className="text-xl">🏛️</span>
              <span className="text-[10px] text-gray-400 leading-tight font-medium">Mulk Sotib Ol</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center text-yellow-400">
              <span className="text-xl">💰</span>
              <span className="text-[10px] text-yellow-400/80 leading-tight font-bold">Ijara Yig'</span>
            </div>
          </div>

          {/* RULES BRIEFING FOOTER */}
          <div className="text-[10px] text-gray-500 max-w-xs text-center leading-normal">
            Toʻliq oʻzbekcha interfeys, savdo operatsiyalari, kim oshdi savdolari va doʻstlar bilan jonli multiplayer muloqoti.
          </div>
        </div>

      </div>
    </motion.div>
  );
};
