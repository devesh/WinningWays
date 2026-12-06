import { GameTutorials, TutorialStep } from '../../types/game';
import { VOL1_TUTORIALS } from './vol1Tutorials';
import { VOL2_TUTORIALS } from './vol2Tutorials';
import { VOL3_TUTORIALS } from './vol3Tutorials';
import { VOL4_TUTORIALS } from './vol4Tutorials';
import { SOCRATIC_VOL1 } from './socraticVol1';
import { SOCRATIC_VOL2 } from './socraticVol2';
import { SOCRATIC_VOL3 } from './socraticVol3';
import { SOCRATIC_VOL4 } from './socraticVol4';

const BASE_TUTORIALS: Record<string, GameTutorials> = {
  ...VOL1_TUTORIALS,
  ...VOL2_TUTORIALS,
  ...VOL3_TUTORIALS,
  ...VOL4_TUTORIALS,
};

const SOCRATIC_ANALYZE_BY_ID: Record<string, TutorialStep[]> = {
  ...SOCRATIC_VOL1,
  ...SOCRATIC_VOL2,
  ...SOCRATIC_VOL3,
  ...SOCRATIC_VOL4,
};

export const ALL_TUTORIALS: Record<string, GameTutorials> = Object.fromEntries(
  Object.entries(BASE_TUTORIALS).map(([gameId, tut]) => [
    gameId,
    {
      ...tut,
      howToAnalyze: SOCRATIC_ANALYZE_BY_ID[gameId] ?? tut.howToAnalyze,
    },
  ])
);

export function getTutorialsForGame(gameId: string): GameTutorials {
  const tut = ALL_TUTORIALS[gameId];
  if (!tut) {
    throw new Error(`Missing guided tutorials for game "${gameId}"`);
  }
  return tut;
}
