import { Link, useParams, useSearchParams } from 'react-router-dom';
import { GAME_BY_ID } from '../data/catalog';
import { getTutorialsForGame } from '../data/tutorials';
import { GameStudio } from '../components/GameStudio';

export function GamePage() {
  const { gameId } = useParams<{ gameId: string }>();
  const [searchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const initialMode =
    tabParam === 'learn' ? 'learn' : tabParam === 'analyze' ? 'analyze' : 'play';

  const game = gameId ? GAME_BY_ID[gameId] : undefined;
  if (!game) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif-title text-3xl font-bold text-[var(--ink)]">
          Game Not Found
        </h1>
        <p className="text-sm text-[var(--ink-muted)]">
          Could not locate game ID &ldquo;{gameId}&rdquo; in the Winning Ways atlas.
        </p>
        <Link to="/" className="btn-primary inline-block px-4 py-2 text-sm">
          Return to Atlas
        </Link>
      </div>
    );
  }

  const tutorials = getTutorialsForGame(game.id);
  return <GameStudio game={game} tutorials={tutorials} initialMode={initialMode} />;
}
