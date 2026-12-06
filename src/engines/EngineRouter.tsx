import { GameEngineProps } from '../types/game';
import { HackenbushEngine } from './HackenbushEngine';
import { StripGamesEngine } from './StripGamesEngine';
import { CakeAndGridPolyEngine } from './CakeAndGridPolyEngine';
import { GraphColoringEngine } from './GraphColoringEngine';
import { TakeAndBreakEngine } from './TakeAndBreakEngine';
import { CompoundAndHeatEngine } from './CompoundAndHeatEngine';
import { CoinTurningEngine } from './CoinTurningEngine';
import { DotsAndBoxesEngine } from './DotsAndBoxesEngine';
import { SproutsEngine } from './SproutsEngine';
import { SylverCoinageEngine } from './SylverCoinageEngine';
import { TrappingAndHuntEngine } from './TrappingAndHuntEngine';
import { LinesAndSquaresEngine } from './LinesAndSquaresEngine';
import { PegSolitaireEngine } from './PegSolitaireEngine';
import { PuzzlesEngine } from './PuzzlesEngine';
import { GameOfLifeEngine } from './GameOfLifeEngine';

export function EngineRouter(props: GameEngineProps) {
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
