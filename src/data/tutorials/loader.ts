import { GameTutorials, TutorialStep, VolumeId } from '../../types/game';

const volumeCache = new Map<VolumeId, Promise<Record<string, GameTutorials>>>();

function mergeVolumeTutorials(
  base: Record<string, GameTutorials>,
  socratic: Record<string, TutorialStep[]>
): Record<string, GameTutorials> {
  return Object.fromEntries(
    Object.entries(base).map(([gameId, tut]) => [
      gameId,
      {
        ...tut,
        howToAnalyze: socratic[gameId] ?? tut.howToAnalyze,
      },
    ])
  );
}

/** Lazily load and cache all tutorials for a single Winning Ways volume. */
export function loadVolumeTutorials(
  volumeId: VolumeId
): Promise<Record<string, GameTutorials>> {
  const cached = volumeCache.get(volumeId);
  if (cached) return cached;

  let promise: Promise<Record<string, GameTutorials>>;
  switch (volumeId) {
    case 1:
      promise = Promise.all([
        import('./vol1Tutorials'),
        import('./socraticVol1'),
      ]).then(([base, soc]) => mergeVolumeTutorials(base.VOL1_TUTORIALS, soc.SOCRATIC_VOL1));
      break;
    case 2:
      promise = Promise.all([
        import('./vol2Tutorials'),
        import('./socraticVol2'),
      ]).then(([base, soc]) => mergeVolumeTutorials(base.VOL2_TUTORIALS, soc.SOCRATIC_VOL2));
      break;
    case 3:
      promise = Promise.all([
        import('./vol3Tutorials'),
        import('./socraticVol3'),
      ]).then(([base, soc]) => mergeVolumeTutorials(base.VOL3_TUTORIALS, soc.SOCRATIC_VOL3));
      break;
    case 4:
      promise = Promise.all([
        import('./vol4Tutorials'),
        import('./socraticVol4'),
      ]).then(([base, soc]) => mergeVolumeTutorials(base.VOL4_TUTORIALS, soc.SOCRATIC_VOL4));
      break;
  }

  volumeCache.set(volumeId, promise);
  return promise;
}

/** Lazily load the tutorial bundle for a single game within its volume. */
export async function loadTutorialsForGame(
  gameId: string,
  volumeId: VolumeId
): Promise<GameTutorials> {
  const byId = await loadVolumeTutorials(volumeId);
  const tut = byId[gameId];
  if (!tut) {
    throw new Error(`Missing guided tutorials for game "${gameId}"`);
  }
  return tut;
}
