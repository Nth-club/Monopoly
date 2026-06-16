/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Player } from '../../types';

interface PlayerTokenProps {
  player: Player;
}

export const PlayerToken: React.FC<PlayerTokenProps> = ({ player }) => {
  return (
    <div
      className="flex items-center justify-center p-1 rounded-full shadow-lg border border-white/20 select-none animate-bounce"
      style={{
        backgroundColor: player.color,
        width: '32px',
        height: '32px',
      }}
      title={player.nickname}
    >
      <span className="text-sm font-bold text-white drop-shadow">
        {player.tokenEmoji || '🚗'}
      </span>
    </div>
  );
};
