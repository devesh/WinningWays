import { Suspense, lazy } from 'react';
import { GameEngineProps } from '../types/game';

const HackenbushEngine = lazy(() =>
  import('./HackenbushEngine').then((m) => ({ default: m.HackenbushEngine }))
);
const StripGamesEngine = lazy(() =>
  import('./StripGamesEngine').then((m) => ({ default: m.StripGamesEngine }))
);
const CakeAndGridPolyEngine = lazy(() =>
  import('./CakeAndGridPolyEngine').then((m) => ({ default: m.CakeAndGridPolyEngine }))
);
const GraphColoringEngine = lazy(() =>
  import('./GraphColoringEngine').then((m) => ({ default: m.GraphColoringEngine }))
);
const TakeAndBreakEngine = lazy(() =>
  import('./TakeAndBreakEngine').then((m) => ({ default: m.TakeAndBreakEngine }))
);
const CompoundAndHeatEngine = lazy(() =>
  import('./CompoundAndHeatEngine').then((m) => ({ default: m.CompoundAndHeatEngine }))
);
const CoinTurningEngine = lazy(() =>
  import('./CoinTurningEngine').then((m) => ({ default: m.CoinTurningEngine }))
);
const DotsAndBoxesEngine = lazy(() =>
  import('./DotsAndBoxesEngine').then((m) => ({ default: m.DotsAndBoxesEngine }))
);
const SproutsEngine = lazy(() =>
  import('./SproutsEngine').then((m) => ({ default: m.SproutsEngine }))
);
const SylverCoinageEngine = lazy(() =>
  import('./SylverCoinageEngine').then((m) => ({ default: m.SylverCoinageEngine }))
);
const TrappingAndHuntEngine = lazy(() =>
  import('./TrappingAndHuntEngine').then((m) => ({ default: m.TrappingAndHuntEngine }))
);
const LinesAndSquaresEngine = lazy(() =>
  import('./LinesAndSquaresEngine').then((m) => ({ default: m.LinesAndSquaresEngine }))
);
const PegSolitaireEngine = lazy(() =>
  import('./PegSolitaireEngine').then((m) => ({ default: m.PegSolitaireEngine }))
);
const PuzzlesEngine = lazy(() =>
  import('./PuzzlesEngine').then((m) => ({ default: m.PuzzlesEngine }))
);
const GameOfLifeEngine = lazy(() =>
  import('./GameOfLifeEngine').then((m) => ({ default: m.GameOfLifeEngine }))
);

function renderEngine(props: GameEngineProps) {
  switch (props.game.engineId) {
    case 'hackenbush':
      return <HackenbushEngine {...props} />;
    case 'strip':
      return <StripGamesEngine {...props} />;
    case 'cake-grid':
      return <CakeAndGridPolyEngine {...props} />;
    case 'graph-coloring':
      return <GraphColoringEngine {...props} />;
    case 'take-break':
      return <TakeAndBreakEngine {...props} />;
    case 'compound-heat':
      return <CompoundAndHeatEngine {...props} />;
    case 'coin-turning':
      return <CoinTurningEngine {...props} />;
    case 'dots-boxes':
      return <DotsAndBoxesEngine {...props} />;
    case 'sprouts':
      return <SproutsEngine {...props} />;
    case 'sylver-coinage':
      return <SylverCoinageEngine {...props} />;
    case 'trapping-hunt':
      return <TrappingAndHuntEngine {...props} />;
    case 'lines-squares':
      return <LinesAndSquaresEngine {...props} />;
    case 'peg-solitaire':
      return <PegSolitaireEngine {...props} />;
    case 'puzzles':
      return <PuzzlesEngine {...props} />;
    case 'game-of-life':
      return <GameOfLifeEngine {...props} />;
  }
}

export function EngineRouter(props: GameEngineProps) {
  return (
    <Suspense
      fallback={
        <div className="surface-card p-8 text-center text-sm text-[var(--ink-muted)]">
          Loading interactive board…
        </div>
      }
    >
      {renderEngine(props)}
    </Suspense>
  );
}
