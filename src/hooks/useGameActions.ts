/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BOARD_SPACES, CHANCE_CARDS, TREASURY_CARDS, DIFFICULTY_CONFIG } from '../constants';
import { GameRoom, Player, BoardPropertyState, Space, ChanceCard } from '../types';
import { calculateRent, checkBuildHouseEligibility, checkSellHouseEligibility, checkMortgageEligibility } from '../gameLogic';

export function useGameActions(
  room: GameRoom | null,
  myPlayerId: string | null,
  updateRoomState: (updater: (prev: GameRoom) => GameRoom) => Promise<void>,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
  setActiveAuction: (auction: any) => void,
  setLocalTrades: (trades: any) => void
) {

  // Get active player id
  const currentTurnPlayerId = room?.gameState.currentTurn;
  const isMyTurn = currentTurnPlayerId === myPlayerId;

  // Add system message and sync room
  const logEvent = (text: string, r: GameRoom): GameRoom => {
    return {
      ...r,
      gameState: {
        ...r.gameState,
        gameLog: [...r.gameState.gameLog, text],
      }
    };
  };

  /**
   * Helper to draw a card and execute its action
   */
  const processCardDraw = (
    type: 'chance' | 'treasury',
    r: GameRoom,
    myId: string
  ): { nextRoom: GameRoom; drawnCard: ChanceCard } => {
    const deckSource = type === 'chance' ? r.chanceCards : r.treasuryCards;
    let deck = Array.isArray(deckSource.deck) ? [...deckSource.deck] : [];
    let discard = Array.isArray(deckSource.discardPile) ? [...deckSource.discardPile] : [];

    if (deck.length === 0) {
      // Re-shuffle discard
      const pool = discard.length > 0 ? discard : (type === 'chance' ? CHANCE_CARDS : TREASURY_CARDS).map(c => c.id);
      deck = [...pool].sort(() => Math.random() - 0.5);
      discard = [];
    }

    const cardId = deck.shift()!;
    discard.push(cardId);

    const cardsPool = type === 'chance' ? CHANCE_CARDS : TREASURY_CARDS;
    const card = cardsPool.find(c => c.id === cardId)!;

    let player = { ...r.players[myId] };
    const difficultyName = r.meta.difficulty;
    const config = DIFFICULTY_CONFIG[difficultyName];
    const passGoBonus = config.passGoBonus;

    let nextRoom = { ...r };
    // Maintain new decks
    if (type === 'chance') {
      nextRoom.chanceCards = { deck, discardPile: discard };
    } else {
      nextRoom.treasuryCards = { deck, discardPile: discard };
    }

    const logs: string[] = [];
    logs.push(`🃏 ${player.nickname} [${type === 'chance' ? 'Shans' : 'G\'azna'}] tortdi: "${card.text}"`);

    switch (card.action) {
      case 'move': {
        const dest = card.value ?? 0;
        const oldPos = player.position;
        player.position = dest;
        if (card.collect) {
          player.money += card.collect;
          logs.push(`💰 ${player.nickname} $${card.collect} oldi.`);
        } else if (dest < oldPos) {
          // Passed GO
          player.money += passGoBonus;
          logs.push(`🚀 ${player.nickname} STARTdan o'tdi, $${passGoBonus} oldi.`);
        }
        nextRoom.players[myId] = player;
        nextRoom = runLandingLogic(nextRoom, myId, dest, true); // move with skipping card triggers
        break;
      }
      case 'nearest-railroad': {
        const currentPos = player.position;
        const rrs = [5, 15, 25, 35];
        let targetRr = rrs.find(pos => pos > currentPos);
        if (targetRr === undefined) targetRr = 5; // wrap around

        if (targetRr < currentPos) {
          player.money += passGoBonus;
          logs.push(`🚀 ${player.nickname} STARTdan o'tdi, $${passGoBonus} oldi.`);
        }

        player.position = targetRr;
        nextRoom.players[myId] = player;

        // Custom immediate landing logic for double rent railroad
        const space = BOARD_SPACES[targetRr];
        const propState = nextRoom.board.properties[targetRr];
        if (propState && propState.ownerId && propState.ownerId !== myId && !propState.mortgaged) {
          const baseRent = calculateRent(space, nextRoom.board.properties, 0); // rrs don't need dice roll
          const doubleRent = baseRent * 2;
          const owner = r.players[propState.ownerId];
          player.money -= doubleRent;
          nextRoom.players[propState.ownerId].money += doubleRent;
          logs.push(`💸 ${player.nickname} ${owner.nickname}ga $${doubleRent} ijara toʻladi (stantsiya 2 barobar).`);
          nextRoom.gameState.phase = 'done';
        } else {
          // Normal properties prompt
          nextRoom = runLandingLogic(nextRoom, myId, targetRr, true);
        }
        break;
      }
      case 'nearest-utility': {
        const currentPos = player.position;
        const utilities = [12, 28];
        let targetUtility = utilities.find(pos => pos > currentPos);
        if (targetUtility === undefined) targetUtility = 12;

        if (targetUtility < currentPos) {
          player.money += passGoBonus;
          logs.push(`🚀 ${player.nickname} STARTdan o'tdi, $${passGoBonus} oldi.`);
        }

        player.position = targetUtility;
        nextRoom.players[myId] = player;

        const space = BOARD_SPACES[targetUtility];
        const propState = nextRoom.board.properties[targetUtility];
        if (propState && propState.ownerId && propState.ownerId !== myId && !propState.mortgaged) {
          // Pay 10 times dice
          const diceResult = r.gameState.diceResult;
          const diceSum = diceResult[0] + diceResult[1];
          const premiumRent = diceSum * 10;
          const owner = r.players[propState.ownerId];
          player.money -= premiumRent;
          nextRoom.players[propState.ownerId].money += premiumRent;
          logs.push(`💸 ${player.nickname} ${owner.nickname}ga $${premiumRent} ijara toʻladi (kommunal 10 barobar).`);
          nextRoom.gameState.phase = 'done';
        } else {
          nextRoom = runLandingLogic(nextRoom, myId, targetUtility, true);
        }
        break;
      }
      case 'collect':
        if (card.value) {
          player.money += card.value;
          logs.push(`💰 ${player.nickname} $${card.value} oldi.`);
        }
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      case 'pay':
        if (card.value) {
          player.money -= card.value;
          logs.push(`💸 ${player.nickname} $${card.value} to'ladi.`);
        }
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      case 'back': {
        const moves = card.value ?? 0;
        const newPos = (player.position - moves + 40) % 40;
        player.position = newPos;
        nextRoom.players[myId] = player;
        nextRoom = runLandingLogic(nextRoom, myId, newPos, true);
        break;
      }
      case 'go-jail':
        player.position = 10;
        player.inJail = true;
        player.jailTurns = 0;
        nextRoom.players[myId] = player;
        nextRoom.gameState.doubleCount = 0;
        nextRoom.gameState.phase = 'done';
        logs.push(`👮 ${player.nickname} toʻgʻri zindonga joʻnatildi!`);
        break;
      case 'repairs': {
        // Calculate repairs cost
        let houseCost = card.house ?? 25;
        let hotelCost = card.hotel ?? 100;
        let totalCost = 0;

        player.properties.forEach(pid => {
          const state = r.board.properties[pid];
          if (state) {
            if (state.houses === 5) {
              totalCost += hotelCost;
            } else {
              totalCost += state.houses * houseCost;
            }
          }
        });

        player.money -= totalCost;
        logs.push(`🛠 Taʼmirlash ishlari xarajati: $${totalCost} toʻlandi.`);
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      }
      case 'jail-free': {
        // Keep card
        player.money += 1; // Mark as having a card (or we can add properties or custom fields)
        showToast("Zindondan bepul chiqish kartasini qo'lga kiritdingiz!", "success");
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      }
      case 'pay-all': {
        const payout = card.value ?? 50;
        const activeOtherPlayers = Object.keys(r.players).filter(id => id !== myId && !r.players[id].isBankrupt);
        player.money -= payout * activeOtherPlayers.length;

        activeOtherPlayers.forEach(id => {
          nextRoom.players[id].money += payout;
        });

        logs.push(`💸 ${player.nickname} barcha oʻyinchilarga $${payout} dan toʻladi.`);
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      }
      case 'collect-all': {
        const collect = card.value ?? 10;
        const activeOtherPlayers = Object.keys(r.players).filter(id => id !== myId && !r.players[id].isBankrupt);
        player.money += collect * activeOtherPlayers.length;

        activeOtherPlayers.forEach(id => {
          nextRoom.players[id].money -= collect;
        });

        logs.push(`🎁 Bugun ${player.nickname}ning tugʻilgan kuni! Har bir oʻyinchi $${collect} sovgʻa qildi.`);
        nextRoom.players[myId] = player;
        nextRoom.gameState.phase = 'done';
        break;
      }
      default:
        nextRoom.gameState.phase = 'done';
    }

    nextRoom.gameState.gameLog = [...nextRoom.gameState.gameLog, ...logs];
    return { nextRoom, drawnCard: card };
  };

  /**
   * Action: Roll Dice
   */
  const rollDice = async (): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn || room.gameState.phase !== 'waiting') return;

    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;
    const diceSum = d1 + d2;
    const isDouble = d1 === d2;

    await updateRoomState((prev) => {
      let next = { ...prev };
      let myPlayer = { ...next.players[myPlayerId] };

      next.gameState.diceResult = [d1, d2];
      next.gameState.gameLog = [
        ...next.gameState.gameLog,
        `🎲 ${myPlayer.nickname} [${d1}, ${d2}] tashladi (Jami: ${diceSum}).`
      ];

      if (myPlayer.inJail) {
        if (isDouble) {
          myPlayer.inJail = false;
          myPlayer.jailTurns = 0;
          next.gameState.gameLog.push(`🔓 ${myPlayer.nickname} juftlik tashlab zindondan ozod bo'ldi!`);
          
          // Move
          const oldPos = myPlayer.position;
          const newPos = (oldPos + diceSum) % 40;
          myPlayer.position = newPos;
          next.players[myPlayerId] = myPlayer;
          next = runLandingLogic(next, myPlayerId, newPos, false);
        } else {
          myPlayer.jailTurns += 1;
          next.gameState.gameLog.push(`⛓ ${myPlayer.nickname} zindonda qoladi (Tashrif: ${myPlayer.jailTurns}/3).`);
          if (myPlayer.jailTurns >= 3) {
            myPlayer.money -= 50;
            myPlayer.inJail = false;
            myPlayer.jailTurns = 0;
            next.gameState.gameLog.push(`💸 ${myPlayer.nickname} 3 burilish oʻtganligi sababli $50 toʻlab zindondan chiqdi.`);
            
            const oldPos = myPlayer.position;
            const newPos = (oldPos + diceSum) % 40;
            myPlayer.position = newPos;
            next.players[myPlayerId] = myPlayer;
            next = runLandingLogic(next, myPlayerId, newPos, false);
          } else {
            next.players[myPlayerId] = myPlayer;
            next.gameState.phase = 'done';
          }
        }
      } else {
        let doublesCount = next.gameState.doubleCount;
        if (isDouble) {
          doublesCount += 1;
          next.gameState.doubleCount = doublesCount;
          next.gameState.gameLog.push(`🔥 JUFTLIK! (${doublesCount}/3) Qayta oʻynash imkoniyati.`);
        } else {
          next.gameState.doubleCount = 0;
        }

        if (doublesCount >= 3) {
          // Go to jail directly
          myPlayer.position = 10;
          myPlayer.inJail = true;
          myPlayer.jailTurns = 0;
          next.players[myPlayerId] = myPlayer;
          next.gameState.doubleCount = 0;
          next.gameState.phase = 'done';
          next.gameState.gameLog.push(`👮 ${myPlayer.nickname} 3 marta ketma-ket juftlik tashlagani sababli zindonga tushdi.`);
        } else {
          const oldPos = myPlayer.position;
          const newPos = (oldPos + diceSum) % 40;
          myPlayer.position = newPos;

          // Check passing GO
          const config = DIFFICULTY_CONFIG[next.meta.difficulty];
          const passGoBonus = config.passGoBonus;
          if (newPos < oldPos) {
            myPlayer.money += passGoBonus;
            next.gameState.gameLog.push(`🚀 ${myPlayer.nickname} STARTdan o'tdi, $${passGoBonus} oldi.`);
          }

          next.players[myPlayerId] = myPlayer;
          next = runLandingLogic(next, myPlayerId, newPos, false);
        }
      }

      return next;
    });
  };

  /**
   * Run evaluations when a player lands on a slot
   */
  const runLandingLogic = (
    r: GameRoom,
    myId: string,
    pos: number,
    isCardMovement: boolean
  ): GameRoom => {
    const space = BOARD_SPACES[pos];
    let next = { ...r };
    let player = { ...next.players[myId] };

    const diceSum = next.gameState.diceResult[0] + next.gameState.diceResult[1];

    switch (space.type) {
      case 'go':
      case 'jail':
      case 'free':
        next.gameState.phase = 'done';
        break;
      case 'go-jail':
        player.position = 10;
        player.inJail = true;
        player.jailTurns = 0;
        next.players[myId] = player;
        next.gameState.doubleCount = 0;
        next.gameState.phase = 'done';
        next.gameState.gameLog.push(`👮 ${player.nickname} zindonga jo'natildi.`);
        break;
      case 'tax':
        const taxCost = space.amount ?? 100;
        player.money -= taxCost;
        next.players[myId] = player;
        next.gameState.phase = 'done';
        next.gameState.gameLog.push(`💸 ${player.nickname} "${space.name}" uchun $${taxCost} soliq toʻladi.`);
        break;
      case 'chance': {
        const draw = processCardDraw('chance', next, myId);
        next = draw.nextRoom;
        break;
      }
      case 'treasury': {
        const draw = processCardDraw('treasury', next, myId);
        next = draw.nextRoom;
        break;
      }
      case 'property':
      case 'railroad':
      case 'utility': {
        const propState = next.board.properties[pos];
        if (!propState || propState.ownerId === null) {
          // Unowned - can buy or auction
          next.gameState.phase = 'rolled';
        } else if (propState.ownerId === myId) {
          // Landed on self owned
          next.gameState.phase = 'done';
        } else {
          // Other's property - PAY RENT
          if (propState.mortgaged) {
            next.gameState.gameLog.push(`🏳️ ${space.name} garovda bo'lganligi sababli ijara olinmadi.`);
          } else {
            const rentPrice = calculateRent(space, next.board.properties, diceSum);
            const owner = next.players[propState.ownerId];
            
            player.money -= rentPrice;
            next.players[myId] = player;
            next.players[propState.ownerId].money += rentPrice;
            
            next.gameState.gameLog.push(`💸 ${player.nickname} ${owner.nickname}ning "${space.name}" mulki uchun $${rentPrice} ijara toʻladi.`);
          }
          next.gameState.phase = 'done';
        }
        break;
      }
    }

    return next;
  };

  /**
   * Action: Buy Property
   */
  const buyProperty = async (propertyId: number): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn || room.gameState.phase !== 'rolled') return;

    const space = BOARD_SPACES[propertyId];
    if (!space || !space.price) return;

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      const propState = next.board.properties[propertyId];

      if (propState && propState.ownerId === null && player.money >= space.price) {
        player.money -= space.price;
        player.properties = [...player.properties, propertyId];
        
        next.board.properties[propertyId] = {
          ownerId: myPlayerId,
          houses: 0,
          mortgaged: false,
        };

        next.players[myPlayerId] = player;
        next.gameState.phase = 'done';
        next.gameState.gameLog.push(`🌍 ${player.nickname} "${space.name}" davlatini $${space.price} ga sotib oldi.`);
      }

      return next;
    });

    showToast(`Mulk sotib olindi!`, 'success');
  };

  /**
   * Action: Skip Buying Property (Trigger Auction)
   */
  const skipProperty = async (): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn || room.gameState.phase !== 'rolled') return;

    const currentPos = room.players[myPlayerId].position;
    const space = BOARD_SPACES[currentPos];

    await updateRoomState((prev) => {
      const next = { ...prev };
      next.gameState.phase = 'done';
      next.gameState.gameLog.push(`📢 ${next.players[myPlayerId].nickname} "${space.name}" mulkini sotib olishdan voz kechdi. Kim oshdi savdosi boshlandi!`);
      return next;
    });

    // Populate auction state
    setActiveAuction({
      propertyId: currentPos,
      currentBid: Math.floor((space.price || 100) * 0.5),
      highestBidderId: null,
      timer: 30,
      bids: {}
    });
  };

  /**
   * Action: Build House / Hotel
   */
  const buildHouse = async (propertyId: number): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn) return;

    const space = BOARD_SPACES[propertyId];
    if (!space || !space.houseCost) return;

    const eligibility = checkBuildHouseEligibility(propertyId, myPlayerId, room.board.properties);
    if (!eligibility.canBuild) {
      showToast(eligibility.reason || 'Bino qurish mumkin emas.', 'error');
      return;
    }

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      const propState = next.board.properties[propertyId];

      if (propState && player.money >= space.houseCost!) {
        player.money -= space.houseCost!;
        const nextHouses = propState.houses + 1;
        propState.houses = nextHouses;

        next.board.properties[propertyId] = propState;
        next.players[myPlayerId] = player;

        const isHotel = nextHouses === 5;
        next.gameState.gameLog.push(
          isHotel 
            ? `🏨 ${player.nickname} "${space.name}"da Mehmonxona qurdi!`
            : `🏠 ${player.nickname} "${space.name}"da yangi uy qurdi! (Uylar soni: ${nextHouses} ta)`
        );
      }

      return next;
    });

    showToast(`Bino qurildi!`, 'success');
  };

  /**
   * Action: Sell House
   */
  const sellHouse = async (propertyId: number): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn) return;

    const space = BOARD_SPACES[propertyId];
    if (!space || !space.houseCost) return;

    const eligibility = checkSellHouseEligibility(propertyId, myPlayerId, room.board.properties);
    if (!eligibility.canSell) {
      showToast(eligibility.reason || 'Uyni sotish mumkin emas.', 'error');
      return;
    }

    const refundAmount = Math.floor(space.houseCost * 0.5);

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      const propState = next.board.properties[propertyId];

      if (propState && propState.houses > 0) {
        player.money += refundAmount;
        const currentHouses = propState.houses;
        propState.houses = currentHouses - 1;

        next.board.properties[propertyId] = propState;
        next.players[myPlayerId] = player;

        next.gameState.gameLog.push(`🏚 ${player.nickname} "${space.name}"dagi uyini sotdi va gʻaznaga $${refundAmount} qaytarib oldi.`);
      }

      return next;
    });

    showToast(`Uy muvaffaqiyatli sotildi.`, 'success');
  };

  /**
   * Action: Mortgage Property
   */
  const mortgageProperty = async (propertyId: number): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn) return;

    const space = BOARD_SPACES[propertyId];
    if (!space || !space.mortgage) return;

    const eligibility = checkMortgageEligibility(propertyId, myPlayerId, room.board.properties);
    if (!eligibility.canMortgage) {
      showToast(eligibility.reason || 'Mulkni garovga qoʻyish mumkin emas.', 'error');
      return;
    }

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      const propState = next.board.properties[propertyId];

      if (propState) {
        propState.mortgaged = true;
        player.money += space.mortgage!;

        next.board.properties[propertyId] = propState;
        next.players[myPlayerId] = player;

        next.gameState.gameLog.push(`🏳️ ${player.nickname} "${space.name}" mulkini garovga qoʻydi va $${space.mortgage} oldi.`);
      }

      return next;
    });

    showToast(`Mulk garovga qo'yildi.`, 'info');
  };

  /**
   * Action: Unmortgage Property
   */
  const unmortgageProperty = async (propertyId: number): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn) return;

    const space = BOARD_SPACES[propertyId];
    if (!space || !space.mortgage) return;

    const propState = room.board.properties[propertyId];
    if (!propState || !propState.mortgaged || propState.ownerId !== myPlayerId) return;

    const cost = Math.floor(space.mortgage * 1.1); // 10% interest

    if (room.players[myPlayerId].money < cost) {
      showToast(`Mulkni garovdan chiqarish uchun yetarli mablag'ingiz yo'q (Narxi: $${cost}).`, 'error');
      return;
    }

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      const subProp = next.board.properties[propertyId];

      if (subProp) {
        subProp.mortgaged = false;
        player.money -= cost;

        next.board.properties[propertyId] = subProp;
        next.players[myPlayerId] = player;

        next.gameState.gameLog.push(`✨ ${player.nickname} "${space.name}" mulkini toʻliq $${cost} toʻlab garovdan chiqardi.`);
      }

      return next;
    });

    showToast(`Mulk garovdan chiqarildi!`, 'success');
  };

  /**
   * Action: End Turn
   */
  const endTurn = async (): Promise<void> => {
    if (!room || !myPlayerId || !isMyTurn || room.gameState.phase !== 'done') return;

    // Get all active players in index list
    const playerIds = Object.keys(room.players);
    const solventPlayers = playerIds.filter(id => !room.players[id].isBankrupt);

    if (solventPlayers.length <= 1) {
      // Game over, trigger finished
      await updateRoomState((prev) => {
        const next = { ...prev };
        next.meta.status = 'finished';
        next.gameState.gameLog.push(`🏆 O'yin tugadi! G'olib o'yinchi aniqlandi.`);
        return next;
      });
      return;
    }

    const currentIndex = solventPlayers.indexOf(myPlayerId);
    const nextIndex = (currentIndex + 1) % solventPlayers.length;
    const nextPlayerId = solventPlayers[nextIndex];

    await updateRoomState((prev) => {
      const next = { ...prev };
      next.gameState.currentTurn = nextPlayerId;
      next.gameState.phase = 'waiting';
      next.gameState.doubleCount = 0;
      next.gameState.gameLog.push(`➡️ Navbat ${next.players[nextPlayerId].nickname}ga oʻtdi.`);
      return next;
    });
  };

  /**
   * Action: Declare Bankruptcy
   */
  const declareBankruptcy = async (): Promise<void> => {
    if (!room || !myPlayerId) return;

    await updateRoomState((prev) => {
      const next = { ...prev };
      const player = { ...next.players[myPlayerId] };
      player.isBankrupt = true;

      // Reset all owned properties and make them unowned
      player.properties.forEach(pid => {
        next.board.properties[pid] = {
          ownerId: null,
          houses: 0,
          mortgaged: false,
        };
      });

      player.properties = [];
      next.players[myPlayerId] = player;

      next.gameState.gameLog.push(`💀 Oʻyinchi ${player.nickname} bankrot boʻldi.`);

      // Check if only 1 solvent player left
      const activePlayers = Object.keys(next.players).filter(id => !next.players[id].isBankrupt);
      if (activePlayers.length <= 1) {
        next.meta.status = 'finished';
        next.gameState.gameLog.push(`🏆 O'yin yakunlandi!}`);
      } else if (next.gameState.currentTurn === myPlayerId) {
        // Change turn automatically
        const solventPlayers = Object.keys(next.players).filter(id => !next.players[id].isBankrupt);
        const currentIndex = solventPlayers.indexOf(myPlayerId); // but this is -1 since already bankrupt/filtered out
        // Let's just pick first solvent player
        next.gameState.currentTurn = solventPlayers[0];
        next.gameState.phase = 'waiting';
        next.gameState.doubleCount = 0;
        next.gameState.gameLog.push(`➡️ Navbat ${next.players[solventPlayers[0]].nickname}ga oʻtdi.`);
      }

      return next;
    });

    showToast(`Bankrot deb e'lon qildingiz.`, 'error');
  };

  /**
   * Actions: Trades System
   */
  const initiateTrade = (trade: any) => {
    setLocalTrades(prev => [...prev, trade]);
    showToast(`Savdo taklifi oʻyinchiga joʻnatildi.`, 'info');
  };

  const acceptTrade = async (trade: any) => {
    if (!room) return;

    await updateRoomState((prev) => {
      const next = { ...prev };
      const fromP = { ...next.players[trade.from] };
      const toP = { ...next.players[trade.to] };

      // Swap properties
      trade.offeredProperties.forEach((id: number) => {
        fromP.properties = fromP.properties.filter(p => p !== id);
        toP.properties = [...toP.properties, id];
        if (next.board.properties[id]) {
          next.board.properties[id].ownerId = trade.to;
        }
      });

      trade.requestedProperties.forEach((id: number) => {
        toP.properties = toP.properties.filter(p => p !== id);
        fromP.properties = [...fromP.properties, id];
        if (next.board.properties[id]) {
          next.board.properties[id].ownerId = trade.from;
        }
      });

      // Transfer cash
      fromP.money -= trade.offeredCash;
      toP.money += trade.offeredCash;

      toP.money -= trade.requestedCash;
      fromP.money += trade.requestedCash;

      next.players[trade.from] = fromP;
      next.players[trade.to] = toP;

      next.gameState.gameLog.push(
        `🤝 ${fromP.nickname} va ${toP.nickname} o'rtasida sotuv bitimi muvaffaqiyatli yakunlandi!`
      );

      return next;
    });

    setLocalTrades(prev => prev.filter(t => t.id !== trade.id));
    showToast(`Bitim yakunlandi!`, 'success');
  };

  const rejectTrade = (tradeId: string) => {
    setLocalTrades(prev => prev.filter(t => t.id !== tradeId));
    showToast(`Bitim rad etildi.`, 'info');
  };

  return {
    rollDice,
    buyProperty,
    skipProperty,
    buildHouse,
    sellHouse,
    mortgageProperty,
    unmortgageProperty,
    endTurn,
    declareBankruptcy,
    initiateTrade,
    acceptTrade,
    rejectTrade,
    isMyTurn
  };
}
