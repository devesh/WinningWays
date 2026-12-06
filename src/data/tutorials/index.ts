import { GameTutorials } from '../../types/game';
import { VOL1_TUTORIALS } from './vol1Tutorials';
import { VOL2_TUTORIALS } from './vol2Tutorials';
import { VOL3_TUTORIALS } from './vol3Tutorials';
import { VOL4_TUTORIALS } from './vol4Tutorials';

export const ALL_TUTORIALS: Record<string, GameTutorials> = {
  ...VOL1_TUTORIALS,
  ...VOL2_TUTORIALS,
  ...VOL3_TUTORIALS,
  ...VOL4_TUTORIALS,
};

export function getTutorialsForGame(gameId: string): GameTutorials {
  const tut = ALL_TUTORIALS[gameId];
  if (!tut) {
    throw new Error(`Missing guided tutorials for game "${gameId}"`);
  }
  return tut;
}
