/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BOARD_SPACES } from './constants';
import { Space, BoardPropertyState, Player } from './types';

/**
 * Checks if a player owns all properties of a specific group
 */
export function hasMonopoly(
  playerId: string,
  group: string,
  boardProperties: Record<number, BoardPropertyState>
): boolean {
  if (!group) return false;
  
  const groupSpaces = BOARD_SPACES.filter(s => s.type === 'property' && s.group === group);
  if (groupSpaces.length === 0) return false;

  return groupSpaces.every(space => {
    const propState = boardProperties[space.id];
    return propState && propState.ownerId === playerId && !propState.mortgaged;
  });
}

/**
 * Calculates rent for landing on a property
 */
export function calculateRent(
  space: Space,
  boardProperties: Record<number, BoardPropertyState>,
  diceSum: number
): number {
  const propState = boardProperties[space.id];
  if (!propState || !propState.ownerId || propState.mortgaged) return 0;

  const ownerId = propState.ownerId;

  if (space.type === 'property') {
    const houses = propState.houses || 0;
    if (houses > 0) {
      return space.rent && space.rent[houses] ? space.rent[houses] : 0;
    }
    
    // Check for monopoly doubling
    if (space.group && hasMonopoly(ownerId, space.group, boardProperties)) {
      return space.rent ? space.rent[0] * 2 : 0;
    }
    
    return space.rent ? space.rent[0] : 0;
  }

  if (space.type === 'railroad') {
    // Count owned railroads
    const rrs = BOARD_SPACES.filter(s => s.type === 'railroad');
    const ownedCount = rrs.filter(rr => {
      const state = boardProperties[rr.id];
      return state && state.ownerId === ownerId && !state.mortgaged;
    }).length;

    return ownedCount > 0 ? 25 * Math.pow(2, ownedCount - 1) : 0;
  }

  if (space.type === 'utility') {
    // Count owned utilities
    const utilities = BOARD_SPACES.filter(s => s.type === 'utility');
    const ownedCount = utilities.filter(ut => {
      const state = boardProperties[ut.id];
      return state && state.ownerId === ownerId && !state.mortgaged;
    }).length;

    const multiplier = ownedCount === 2 ? 10 : 4;
    return diceSum * multiplier;
  }

  return 0;
}

/**
 * Evaluates rules for building a house on a property
 */
export function checkBuildHouseEligibility(
  spaceId: number,
  playerId: string,
  boardProperties: Record<number, BoardPropertyState>,
  buildLimit = 5
): { canBuild: boolean; reason?: string } {
  const space = BOARD_SPACES.find(s => s.id === spaceId);
  if (!space || space.type !== 'property') {
    return { canBuild: false, reason: "Bu yerga bino qurib bo'lmaydi." };
  }

  const propState = boardProperties[spaceId];
  if (!propState || propState.ownerId !== playerId) {
    return { canBuild: false, reason: "Siz bu mulkning egasi emassiz." };
  }

  if (propState.mortgaged) {
    return { canBuild: false, reason: "Mulk garovga qo'yilgan." };
  }

  if (propState.houses >= buildLimit) {
    return { canBuild: false, reason: `Maksimal qurilish darajasiga erishilgan (${buildLimit === 5 ? 'Mehmonxona' : buildLimit + ' ta uy'}).` };
  }

  // Check monopoly
  if (!space.group || !hasMonopoly(playerId, space.group, boardProperties)) {
    return { canBuild: false, reason: "Ushbu mintaqadagi barcha davlatlarni sotib olishingiz kerak." };
  }

  // Check even building rule
  const groupSpaces = BOARD_SPACES.filter(s => s.type === 'property' && s.group === space.group);
  const currentHouses = propState.houses;

  for (const groupSpace of groupSpaces) {
    const siblingState = boardProperties[groupSpace.id];
    if (siblingState && siblingState.mortgaged) {
      return { canBuild: false, reason: "Guruhdagi ba'zi mulklar garovga qo'yilgan." };
    }
    
    // Cannot build if this would make the difference greater than 1
    if (siblingState && siblingState.houses < currentHouses) {
      return { canBuild: false, reason: "Siz barcha davlatlarga bir qatorda tekis qurishingiz kerak." };
    }
  }

  return { canBuild: true };
}

/**
 * Evaluates rules for selling a house on a property
 */
export function checkSellHouseEligibility(
  spaceId: number,
  playerId: string,
  boardProperties: Record<number, BoardPropertyState>
): { canSell: boolean; reason?: string } {
  const space = BOARD_SPACES.find(s => s.id === spaceId);
  if (!space || space.type !== 'property') {
    return { canSell: false, reason: "Bu yerda bino yo'q." };
  }

  const propState = boardProperties[spaceId];
  if (!propState || propState.ownerId !== playerId) {
    return { canSell: false, reason: "Siz bu mulkning egasi emassiz." };
  }

  if (propState.houses <= 0) {
    return { canSell: false, reason: "Sotish uchun bino mavjud emas." };
  }

  // Check even selling rule
  const groupSpaces = BOARD_SPACES.filter(s => s.type === 'property' && s.group === space.group);
  const currentHouses = propState.houses;

  for (const groupSpace of groupSpaces) {
    const siblingState = boardProperties[groupSpace.id];
    if (siblingState && siblingState.houses > currentHouses) {
      return { canSell: false, reason: "Bino sotayotganda ham guruhdagi uylarni tekis kamaytirishingiz kerak." };
    }
  }

  return { canSell: true };
}

/**
 * Checks if a property can be mortgaged
 */
export function checkMortgageEligibility(
  spaceId: number,
  playerId: string,
  boardProperties: Record<number, BoardPropertyState>
): { canMortgage: boolean; reason?: string } {
  const space = BOARD_SPACES.find(s => s.id === spaceId);
  if (!space || (space.type !== 'property' && space.type !== 'railroad' && space.type !== 'utility')) {
    return { canMortgage: false, reason: "Ushbu katakni garovga qo'yib bo'lmaydi." };
  }

  const propState = boardProperties[spaceId];
  if (!propState || propState.ownerId !== playerId) {
    return { canMortgage: false, reason: "Siz bu mulkning egasi emassiz." };
  }

  if (propState.mortgaged) {
    return { canMortgage: false, reason: "Mulk allaqachon garovda." };
  }

  // Must sell houses on ALL properties in group first
  if (space.type === 'property' && space.group) {
    const groupSpaces = BOARD_SPACES.filter(s => s.type === 'property' && s.group === space.group);
    const hasHousesInGroup = groupSpaces.some(s => {
      const state = boardProperties[s.id];
      return state && state.houses > 0;
    });

    if (hasHousesInGroup) {
      return { canMortgage: false, reason: "Garovga qo'yishdan oldin guruhdagi barcha uylarni sotishingiz kerak." };
    }
  }

  return { canMortgage: true };
}

/**
 * Calculates player net worth
 */
export function calculateNetWorth(
  player: Player,
  boardProperties: Record<number, BoardPropertyState>
): number {
  let propertyValue = 0;
  let buildingsValue = 0;

  player.properties.forEach(propId => {
    const space = BOARD_SPACES.find(s => s.id === propId);
    if (space) {
      const state = boardProperties[propId];
      if (state) {
        if (!state.mortgaged) {
          propertyValue += (space.price || 0) * 0.5;
        }
        if (space.houseCost && state.houses > 0) {
          buildingsValue += state.houses * space.houseCost * 0.5;
        }
      }
    }
  });

  return player.money + propertyValue + buildingsValue;
}
