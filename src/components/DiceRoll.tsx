/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface DiceRollProps {
  dice: [number, number];
  visible: boolean;
}

export const DiceRoll: React.FC<DiceRollProps> = ({ dice, visible }) => {
  const [localD1, setLocalD1] = useState(1);
  const [localD2, setLocalD2] = useState(1);
  const [isRolling, setIsRolling] = useState(false);

  useEffect(() => {
    if (visible) {
      setIsRolling(true);
      const timer = setTimeout(() => {
        setLocalD1(dice[0]);
        setLocalD2(dice[1]);
        setIsRolling(false);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [dice, visible]);

  if (!visible) return null;

  const renderDiceFace = (val: number) => {
    // Standard dice dot layouts in grid form
    const dotMap: Record<number, number[]> = {
      1: [4],
      2: [0, 8],
      3: [0, 4, 8],
      4: [0, 2, 6, 8],
      5: [0, 2, 4, 6, 8],
      6: [0, 2, 3, 5, 6, 8],
    };

    const activeDots = dotMap[val] || [];

    return (
      <div className="w-16 h-16 bg-white rounded-2xl p-2.5 shadow-2xl relative border border-slate-300 flex flex-wrap justify-between items-center bg-gradient-to-tr from-white to-gray-50 flex-none gap-1">
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="w-3.5 h-3.5 flex items-center justify-center">
            {activeDots.includes(idx) && (
              <div className="w-2.5 h-2.5 bg-[#1e293b] rounded-full shadow-inner animate-pulse duration-700" />
            )}
          </div>
        ))}
      </div>
    );
  };

  const isDouble = dice[0] === dice[1];

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm z-50 select-none">
      <div className="flex flex-col items-center gap-6 p-8 rounded-3xl bg-[#16213e] border border-white/15 max-w-sm text-center shadow-2xl shadow-yellow-500/10">
        <h3 className="text-sm uppercase tracking-wider font-extrabold text-blue-400 font-mono">
          Zarlar dumalanmoqda
        </h3>

        <div className="flex gap-6 items-center justify-center">
          {/* Dice 1 */}
          <motion.div
            animate={
              isRolling 
                ? {
                    rotate: [0, 360, 720, 1080],
                    x: [-15, 10, -5, 12, 0],
                    y: [-10, 8, -12, 5, 0],
                  } 
                : { rotate: 0 }
            }
            transition={{ duration: 0.8 }}
          >
            {renderDiceFace(isRolling ? Math.floor(Math.random() * 6) + 1 : localD1)}
          </motion.div>

          {/* Dice 2 */}
          <motion.div
            animate={
              isRolling 
                ? {
                    rotate: [0, -360, -720, -1080],
                    x: [15, -10, 5, -12, 0],
                    y: [10, -8, 12, -5, 0],
                  } 
                : { rotate: 0 }
            }
            transition={{ duration: 0.8 }}
          >
            {renderDiceFace(isRolling ? Math.floor(Math.random() * 6) + 1 : localD2)}
          </motion.div>
        </div>

        {!isRolling && (
          <div className="animate-fade-in">
            <p className="text-3xl font-black text-white font-mono">
              Jami: {dice[0] + dice[1]}
            </p>
            {isDouble && (
              <span className="inline-block mt-2 text-xs font-black bg-yellow-400/10 border border-yellow-400/30 text-yellow-400 px-3 py-1 rounded-full uppercase tracking-wider animate-bounce">
                🔥 JUFT! Yana turing
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
