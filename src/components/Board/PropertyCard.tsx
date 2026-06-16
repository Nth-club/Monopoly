/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Space, BoardPropertyState, Player } from '../../types';
import { Shield, EyeOff, Home } from 'lucide-react';

interface PropertyCardProps {
  space: Space;
  state?: BoardPropertyState;
  playersOnSpace: Player[];
  owner?: Player;
  isActivePosition: boolean;
  onClick?: () => void;
  isMyTurn: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  space,
  state,
  playersOnSpace,
  owner,
  isActivePosition,
  onClick,
  isMyTurn
}) => {
  const isMortgaged = state?.mortgaged;
  const houseCount = state?.houses || 0;

  // Render headers per space type
  const renderHeader = () => {
    switch (space.type) {
      case 'property':
        return (
          <div 
            className="h-3 rounded-t-lg mb-2" 
            style={{ backgroundColor: space.color || '#ccc' }} 
          />
        );
      case 'railroad':
        return (
          <div className="h-3 bg-gray-600 rounded-t-lg mb-2 text-[10px] flex items-center justify-center text-white font-bold">
            🚂 STANTSIYA
          </div>
        );
      case 'utility':
        return (
          <div className="h-3 bg-blue-500 rounded-t-lg mb-2 text-[10px] flex items-center justify-center text-white font-bold">
            ⚡ KOMMUNAL
          </div>
        );
      case 'go':
        return <div className="h-3 bg-emerald-500 rounded-t-lg mb-2" />;
      case 'jail':
        return <div className="h-3 bg-[#424242] rounded-t-lg mb-2" />;
      case 'free':
        return <div className="h-3 bg-[#424242] rounded-t-lg mb-2" />;
      case 'go-jail':
        return <div className="h-3 bg-red-600 rounded-t-lg mb-2" />;
      case 'chance':
        return <div className="h-3 bg-orange-500 rounded-t-lg mb-2" />;
      case 'treasury':
        return <div className="h-3 bg-[#2196f3] rounded-t-lg mb-2" />;
      case 'tax':
        return <div className="h-3 bg-red-700 rounded-t-lg mb-2" />;
      default:
        return null;
    }
  };

  const getEmojiAndName = () => {
    switch (space.type) {
      case 'go':
        return { emoji: '🚀', name: 'START' };
      case 'jail':
        return { emoji: '⛓️', name: 'ZINDON' };
      case 'free':
        return { emoji: '🅿️', name: 'DAM OLISH' };
      case 'go-jail':
        return { emoji: '👮', name: 'ZINDONGA!' };
      case 'chance':
        return { emoji: '❓', name: 'SHANS' };
      case 'treasury':
        return { emoji: '💎', name: 'G\'AZNA' };
      case 'tax':
        return { emoji: '💸', name: space.name || 'Soliq' };
      default:
        return { emoji: '🌍', name: space.name || '' };
    }
  };

  const info = getEmojiAndName();

  return (
    <div
      id={`board-space-${space.id}`}
      onClick={onClick}
      className={`relative flex flex-col justify-between rounded-xl p-2 h-28 bg-[#16213e]/80 border backdrop-blur-sm cursor-pointer transition-all duration-300 select-none
        ${isActivePosition ? 'ring-2 ring-yellow-400 border-yellow-400 shadow-lg shadow-yellow-500/20 scale-[1.02] z-10' : 'border-white/10 hover:border-white/30'}
        ${isMortgaged ? 'opacity-60 bg-[#16213e]/40' : ''}
      `}
      style={{
        backgroundColor: owner ? `${owner.color}1c` : undefined, // 11% opacity bg of owner color
        borderColor: owner ? `${owner.color}60` : undefined, // Owner border tint
      }}
    >
      <div>
        {renderHeader()}
        
        <div className="flex items-start justify-between min-w-0">
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-white tracking-tight truncate flex items-center gap-1">
              <span>{info.emoji}</span> 
              <span className="truncate">{info.name}</span>
            </h4>
            
            {space.price && (
              <p className="text-[10px] font-mono font-medium text-yellow-400 mt-0.5">
                ${space.price}
              </p>
            )}
            
            {space.rent && !isMortgaged && (
              <p className="text-[9px] text-gray-400 mt-0.5">
                Rent: ${space.rent[0]}
              </p>
            )}
            
            {space.amount && (
              <p className="text-[9px] text-red-400 mt-0.5 font-bold">
                -${space.amount}
              </p>
            )}
          </div>

          {/* Owner Identity Point */}
          {owner && (
            <div 
              className="w-3 h-3 rounded-full flex-shrink-0 animate-pulse border border-white/20"
              style={{ backgroundColor: owner.color }}
              title={`Ega: ${owner.nickname}`}
            />
          )}
        </div>
      </div>

      {/* Buildings / Houses count row */}
      {houseCount > 0 && !isMortgaged && (
        <div className="flex items-center gap-0.5 mt-1 text-[9px] text-yellow-300 font-bold bg-[#0f172a]/80 py-0.5 px-1 rounded w-fit">
          <Home size={8} className="text-yellow-400" />
          <span>{houseCount === 5 ? 'Mehmonxona' : `${houseCount} ta Uy`}</span>
        </div>
      )}

      {/* Mortgage text overlay */}
      {isMortgaged && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-xl">
          <div className="flex items-center gap-1 text-[9px] text-red-400 uppercase tracking-widest font-bold">
            <EyeOff size={10} /> Garovda
          </div>
        </div>
      )}

      {/* Embedded Player Tokens (clustered dots) */}
      {playersOnSpace.length > 0 && (
        <div className="absolute bottom-1 right-1 flex flex-wrap max-w-[40px] gap-0.5 justify-end bg-slate-900/90 p-0.5 rounded-md border border-white/10">
          {playersOnSpace.map(p => (
            <span 
              key={p.id} 
              className="text-xs leading-none drop-shadow-md animate-bounce transform origin-bottom"
              title={p.nickname}
            >
              {p.tokenEmoji || '🚗'}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
