/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Player, Difficulty } from '../types';
import { DIFFICULTY_CONFIG } from '../constants';

export function useCheatCodes(
  difficulty: Difficulty,
  updateRoomState: (updater: (prev: any) => any) => Promise<void>,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void
) {
  const handleCheatCode = async (
    input: string,
    myPlayerId: string,
    players: Record<string, Player>
  ): Promise<boolean> => {
    const trimmedInput = input.trim();

    // Cheat 1: Impulse 101
    if (trimmedInput.toLowerCase() === 'impulse 101') {
      const startingMoney = DIFFICULTY_CONFIG[difficulty]?.startMoney || 1500;
      await updateRoomState((prev) => {
        const next = { ...prev };
        if (next.players[myPlayerId]) {
          next.players[myPlayerId] = {
            ...next.players[myPlayerId],
            money: startingMoney,
          };
        }
        return next;
      });
      showToast("💰 Pul tiklandi! (Impulse 101)", "success");
      return true; // Intercepted, do not send to public chat
    }

    // Cheat 2: Name change
    const nameMatch = trimmedInput.match(/^name\s+(.+)$/i);
    if (nameMatch) {
      const newName = nameMatch[1].trim().slice(0, 12);
      if (newName.length >= 2) {
        const oldName = players[myPlayerId]?.nickname || "Oʻyinchi";
        await updateRoomState((prev) => {
          const next = { ...prev };
          if (next.players[myPlayerId]) {
            next.players[myPlayerId] = {
              ...next.players[myPlayerId],
              nickname: newName,
            };
          }
          // Log to system chat
          next.gameState.gameLog = [
            ...next.gameState.gameLog,
            `✏️ O'yinchi "${oldName}" ismini "${newName}"ga o'zgartirdi`
          ];
          return next;
        });
        showToast(`Ismingiz "${newName}"ga oʻzgartirildi!`, "success");
      } else {
        showToast("Ism kamida 2 ta belgidan iborat boʻlishi kerak.", "error");
      }
      return true; // Intercepted
    }

    return false; // Not a cheat code, allow normal sending
  };

  return {
    handleCheatCode,
  };
}
