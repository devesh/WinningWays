import { useEffect, useMemo, useRef, useState } from 'react';
import { GameEngineProps } from '../types/game';
import { GameMakerPanel } from '../components/GameMakerPanel';
import { EngineToolbar } from './EngineToolbar';
import { playSound } from '../audio/soundEngine';
import { useMakerUndo } from '../hooks/useMakerUndo';

type Stone = 'L' | 'R' | null;

function checkLineWin(board: Stone[], n: number, k: number): Stone {
  const dirs = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1],
  ];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const p = board[r * n + c];
      if (!p) continue;
      for (const [dr, dc] of dirs) {
        let count = 1;
        for (let step = 1; step < k; step++) {
          const nr = r + dr * step;
          const nc = c + dc * step;
          if (nr < 0 || nr >= n || nc < 0 || nc >= n) break;
          if (board[nr * n + nc] === p) count++;
          else break;
        }
        if (count >= k) return p;
      }
    }
  }
  return null;
}

function checkHexWin(board: Stone[][], size: number, player: 'L' | 'R'): boolean {
  const visited = new Set<string>();
  const q: Array<[number, number]> = [];
  if (player === 'L') {
    for (let r = 0; r < size; r++) {
      if (board[r]?.[0] === 'L') {
        q.push([r, 0]);
        visited.add(`${r},0`);
      }
    }
  } else {
    for (let c = 0; c < size; c++) {
      if (board[0]?.[c] === 'R') {
        q.push([0, c]);
        visited.add(`0,${c}`);
      }
    }
  }
  const hexDirs = [
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
  ];
  while (q.length > 0) {
    const [r, c] = q.shift()!;
    if (player === 'L' && c === size - 1) return true;
    if (player === 'R' && r === size - 1) return true;
    for (const [dr, dc] of hexDirs) {
      const nr = r + dr;
      const nc = c + dc;
      const key = `${nr},${nc}`;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !visited.has(key) && board[nr]?.[nc] === player) {
        visited.add(key);
        q.push([nr, nc]);
      }
    }
  }
  return false;
}

export function LinesAndSquaresEngine({
  game,
  tutorialPreset,
  showAnalysis,
  onMoveMade,
  demoTrigger = 0,
}: GameEngineProps) {
  const variant = game.variant;

  // mnk state
  const [mnkMode, setMnkMode] = useState<'3x3' | '4x4' | 'qubic' | 'gomoku'>('3x3');
  const [mnkBoard, setMnkBoard] = useState<Stone[]>(Array(9).fill(null));
  const [qubicLayers, setQubicLayers] = useState<Stone[][]>([
    Array(9).fill(null),
    Array(9).fill(null),
    Array(9).fill(null),
  ]);

  // Hex state
  const [hexSize, setHexSize] = useState(5);
  const [hexBoard, setHexBoard] = useState<Stone[][]>(
    Array.from({ length: 5 }, () => Array(5).fill(null))
  );

  // Phutball state (configurable odd grid: default 9 cols x 11 rows)
  const [phutRows, setPhutRows] = useState(11);
  const [phutCols, setPhutCols] = useState(9);
  const [ball, setBall] = useState<{ r: number; c: number }>({ r: 5, c: 4 });
  const [men, setMen] = useState<Set<string>>(new Set());
  const [phutMode, setPhutMode] = useState<'place' | 'jump'>('place');
  const [jumping, setJumping] = useState(false);

  const [turn, setTurn] = useState<'L' | 'R'>('L');
  const [vsAI, setVsAI] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [makerOpen, setMakerOpen] = useState(false);
  const [preMoves, setPreMoves] = useState(4);
  const [manCount, setManCount] = useState(6);
  const [phutMakerTool, setPhutMakerTool] = useState<'man' | 'ball'>('man');
  const customStartRef = useRef<
    | { kind: 'mnk'; mode: '3x3' | '4x4' | 'qubic' | 'gomoku'; board: Stone[]; layers: Stone[][]; nextTurn: 'L' | 'R' }
    | { kind: 'hex'; size: number; board: Stone[][]; nextTurn: 'L' | 'R' }
    | { kind: 'phut'; rows: number; cols: number; ball: { r: number; c: number }; men: string[] }
    | null
  >(null);
  const [lastMnk, setLastMnk] = useState<{ idx: number; layer: number; seq: number } | null>(null);
  const [lastHex, setLastHex] = useState<{ r: number; c: number; seq: number } | null>(null);
  const [placedMan, setPlacedMan] = useState<{ r: number; c: number; seq: number } | null>(null);
  const [phutJumpAnim, setPhutJumpAnim] = useState<{
    from: { r: number; c: number };
    to: { r: number; c: number };
    jumped: string[];
    seq: number;
  } | null>(null);
  const lastDemoRef = useRef(demoTrigger);
  const moveSeqRef = useRef(0);
  const animTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    };
  }, []);

  const clearAnims = () => {
    if (animTimerRef.current !== null) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setLastMnk(null);
    setLastHex(null);
    setPlacedMan(null);
    setPhutJumpAnim(null);
  };

  const countMnkTurn = (stones: Stone[]): 'L' | 'R' => {
    const l = stones.filter((x) => x === 'L').length;
    const r = stones.filter((x) => x === 'R').length;
    return l > r ? 'R' : 'L';
  };

  const makerUndo = useMakerUndo<{
    mnkMode: '3x3' | '4x4' | 'qubic' | 'gomoku';
    mnkBoard: Stone[];
    qubicLayers: Stone[][];
    hexSize: number;
    hexBoard: Stone[][];
    phutRows: number;
    phutCols: number;
    ball: { r: number; c: number };
    men: string[];
    turn: 'L' | 'R';
    customStart: typeof customStartRef.current;
  }>({
    active: makerOpen,
    resetKey: `${game.id}:${variant}`,
    snapshotKey: makerOpen
      ? variant === 'mnk'
        ? JSON.stringify({ mnkMode, mnkBoard, qubicLayers, turn })
        : variant === 'hex-bridgit'
          ? JSON.stringify({ hexSize, hexBoard, turn })
          : JSON.stringify({ phutRows, phutCols, ball, men: Array.from(men).sort() })
      : '',
    getSnapshot: () => ({
      mnkMode,
      mnkBoard: [...mnkBoard],
      qubicLayers: qubicLayers.map((l) => [...l]),
      hexSize,
      hexBoard: hexBoard.map((r) => [...r]),
      phutRows,
      phutCols,
      ball: { ...ball },
      men: Array.from(men),
      turn,
      customStart:
        customStartRef.current === null
          ? null
          : customStartRef.current.kind === 'mnk'
            ? {
                kind: 'mnk',
                mode: customStartRef.current.mode,
                board: [...customStartRef.current.board],
                layers: customStartRef.current.layers.map((l) => [...l]),
                nextTurn: customStartRef.current.nextTurn,
              }
            : customStartRef.current.kind === 'hex'
              ? {
                  kind: 'hex',
                  size: customStartRef.current.size,
                  board: customStartRef.current.board.map((r) => [...r]),
                  nextTurn: customStartRef.current.nextTurn,
                }
              : {
                  kind: 'phut',
                  rows: customStartRef.current.rows,
                  cols: customStartRef.current.cols,
                  ball: { ...customStartRef.current.ball },
                  men: [...customStartRef.current.men],
                },
    }),
    applySnapshot: (snap) => {
      clearAnims();
      setWinner(null);
      setJumping(false);
      setPhutMode('place');
      setMnkMode(snap.mnkMode);
      setMnkBoard([...snap.mnkBoard]);
      setQubicLayers(snap.qubicLayers.map((l) => [...l]));
      setHexSize(snap.hexSize);
      setHexBoard(snap.hexBoard.map((r) => [...r]));
      setPhutRows(snap.phutRows);
      setPhutCols(snap.phutCols);
      setBall({ ...snap.ball });
      setMen(new Set(snap.men));
      setTurn(snap.turn);
      customStartRef.current =
        snap.customStart === null
          ? null
          : snap.customStart.kind === 'mnk'
            ? {
                kind: 'mnk',
                mode: snap.customStart.mode,
                board: [...snap.customStart.board],
                layers: snap.customStart.layers.map((l) => [...l]),
                nextTurn: snap.customStart.nextTurn,
              }
            : snap.customStart.kind === 'hex'
              ? {
                  kind: 'hex',
                  size: snap.customStart.size,
                  board: snap.customStart.board.map((r) => [...r]),
                  nextTurn: snap.customStart.nextTurn,
                }
              : {
                  kind: 'phut',
                  rows: snap.customStart.rows,
                  cols: snap.customStart.cols,
                  ball: { ...snap.customStart.ball },
                  men: [...snap.customStart.men],
                };
    },
  });

  const initVariant = (modeOverride?: '3x3' | '4x4' | 'qubic' | 'gomoku', useCustom = true) => {
    clearAnims();
    const cust = useCustom ? customStartRef.current : null;
    if (cust && variant === 'mnk' && cust.kind === 'mnk') {
      setMnkMode(cust.mode);
      setMnkBoard([...cust.board]);
      setQubicLayers(cust.layers.map((l) => [...l]));
      setTurn(cust.nextTurn);
      setWinner(null);
      return;
    }
    if (cust && variant === 'hex-bridgit' && cust.kind === 'hex') {
      setHexSize(cust.size);
      setHexBoard(cust.board.map((r) => [...r]));
      setTurn(cust.nextTurn);
      setWinner(null);
      return;
    }
    if (cust && variant === 'phutball' && cust.kind === 'phut') {
      setPhutRows(cust.rows);
      setPhutCols(cust.cols);
      setBall({ ...cust.ball });
      setMen(new Set(cust.men));
      setPhutMode('place');
      setJumping(false);
      setTurn('L');
      setWinner(null);
      return;
    }

    const m = modeOverride ?? mnkMode;
    setMnkMode(m);
    const sz = m === '3x3' ? 3 : m === '4x4' ? 4 : m === 'gomoku' ? 9 : 3;
    setMnkBoard(Array(sz * sz).fill(null));
    setQubicLayers([Array(9).fill(null), Array(9).fill(null), Array(9).fill(null)]);
    setHexBoard(Array.from({ length: hexSize }, () => Array(hexSize).fill(null)));
    setPhutRows(11);
    setPhutCols(9);
    setBall((tutorialPreset?.ball as { r: number; c: number }) ?? { r: 5, c: 4 });
    setMen(new Set((tutorialPreset?.men as string[]) ?? ['4,4', '6,4']));
    setPhutMode('place');
    setJumping(false);
    setTurn('L');
    setWinner(null);
  };

  useEffect(() => {
    setMakerOpen(false);
    customStartRef.current = null;
    setPhutMakerTool('man');
    initVariant((tutorialPreset?.mnkMode as '3x3' | '4x4' | 'qubic' | 'gomoku') ?? '3x3', false);
  }, [game.id, tutorialPreset]);

  // MNK move
  const playMnk = (idx: number, layer = 0, byUser = true) => {
    if (winner) return;
    if (mnkMode === 'qubic') {
      if (qubicLayers[layer][idx]) return;
      moveSeqRef.current += 1;
      setLastMnk({ idx, layer, seq: moveSeqRef.current });
      const nxt = qubicLayers.map((l, li) => (li === layer ? l.map((v, i) => (i === idx ? turn : v)) : l));
      setQubicLayers(nxt);
      playSound('stone', { actor: byUser ? 'user' : 'ai', pitch: turn === 'L' ? 1.06 : 0.92 });
      // Check 3-in-a-row in any layer or vertical/space diagonal
      const winL = nxt.some((l) => checkLineWin(l, 3, 3) === turn);
      let spaceWin = false;
      for (let i = 0; i < 9; i++) {
        if (nxt[0][i] === turn && nxt[1][i] === turn && nxt[2][i] === turn) spaceWin = true;
      }
      if (nxt[0][0] === turn && nxt[1][4] === turn && nxt[2][8] === turn) spaceWin = true;
      if (nxt[0][2] === turn && nxt[1][4] === turn && nxt[2][6] === turn) spaceWin = true;
      if (winL || spaceWin) {
        setWinner(`Player ${turn === 'L' ? '1 (X)' : '2 (O)'} wins Qubic!`);
      } else {
        setTurn((t) => (t === 'L' ? 'R' : 'L'));
      }
    } else {
      if (mnkBoard[idx]) return;
      moveSeqRef.current += 1;
      setLastMnk({ idx, layer: 0, seq: moveSeqRef.current });
      const n = mnkMode === '3x3' ? 3 : mnkMode === '4x4' ? 4 : 9;
      const k = mnkMode === 'gomoku' ? 5 : n;
      const nxt = [...mnkBoard];
      nxt[idx] = turn;
      setMnkBoard(nxt);
      playSound('stone', { actor: byUser ? 'user' : 'ai', pitch: turn === 'L' ? 1.06 : 0.92 });
      const w = checkLineWin(nxt, n, k);
      if (w) setWinner(`Player ${w === 'L' ? '1 (X)' : '2 (O)'} wins!`);
      else if (nxt.every((x) => x !== null)) setWinner('Draw (pairing strategy succeeded)!');
      else setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) onMoveMade({ action: 'place', valid: true, isOptimal: true });
  };

  // Hex move
  const playHex = (r: number, c: number, byUser: boolean) => {
    if (winner || hexBoard[r]?.[c]) return;
    moveSeqRef.current += 1;
    setLastHex({ r, c, seq: moveSeqRef.current });
    const nxt = hexBoard.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? turn : v)) : row));
    setHexBoard(nxt);
    playSound('stone', { actor: byUser ? 'user' : 'ai', pitch: turn === 'L' ? 1.06 : 0.92 });
    if (checkHexWin(nxt, hexSize, turn)) {
      setWinner(`${turn === 'L' ? 'Left (Blue West↔East)' : 'Right (Red North↔South)'} connects and wins!`);
    } else {
      setTurn((t) => (t === 'L' ? 'R' : 'L'));
    }
    if (byUser && onMoveMade) onMoveMade({ action: 'hex-place', valid: true, isOptimal: true });
  };

  // Phutball jump targets
  const phutJumpTargets = useMemo(() => {
    if (variant !== 'phutball' || winner) return [];
    const targets: Array<{ r: number; c: number; jumped: string[] }> = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue;
        let nr = ball.r + dr;
        let nc = ball.c + dc;
        const jumped: string[] = [];
        while (nr >= 0 && nr < phutRows && nc >= 0 && nc < phutCols && men.has(`${nr},${nc}`)) {
          jumped.push(`${nr},${nc}`);
          nr += dr;
          nc += dc;
        }
        if (jumped.length > 0 && nr >= 0 && nr < phutRows && nc >= 0 && nc < phutCols && !men.has(`${nr},${nc}`)) {
          targets.push({ r: nr, c: nc, jumped });
        }
      }
    }
    return targets;
  }, [variant, winner, ball, men, phutRows, phutCols]);

  const executePhutJump = (tgt: { r: number; c: number; jumped: string[] }, byUser: boolean) => {
    const nextMen = new Set(men);
    for (const key of tgt.jumped) nextMen.delete(key);
    moveSeqRef.current += 1;
    const seq = moveSeqRef.current;
    if (animTimerRef.current !== null) clearTimeout(animTimerRef.current);
    setPhutJumpAnim({
      from: { ...ball },
      to: { r: tgt.r, c: tgt.c },
      jumped: [...tgt.jumped],
      seq,
    });
    animTimerRef.current = window.setTimeout(() => setPhutJumpAnim(null), 440);
    setBall({ r: tgt.r, c: tgt.c });
    setMen(nextMen);
    setJumping(true);
    playSound('ball-jump', {
      actor: byUser ? 'user' : 'ai',
      count: tgt.jumped.length,
      pitch: 0.95 + Math.min(tgt.jumped.length, 4) * 0.08,
    });
    if (tgt.r === 0) setWinner('Left (Blue) kicks across Goal Line 0 and WINS!');
    else if (tgt.r === phutRows - 1) setWinner(`Right (Red) kicks across Goal Line ${phutRows - 1} and WINS!`);
    if (byUser && onMoveMade) onMoveMade({ action: 'jump', valid: true, isOptimal: true });
  };

  // AI response
  useEffect(() => {
    if (!vsAI || turn !== 'R' || winner || makerOpen) return;
    const timer = setTimeout(() => {
      if (variant === 'mnk') {
        if (mnkMode === 'qubic') {
          for (let l = 0; l < 3; l++) {
            const empty = qubicLayers[l].findIndex((x) => x === null);
            if (empty >= 0) {
              playMnk(empty, l, false);
              return;
            }
          }
        } else {
          const empty = mnkBoard
            .map((v, i) => (v === null ? i : -1))
            .filter((i) => i >= 0);
          if (empty.length > 0) playMnk(empty[Math.floor(Math.random() * empty.length)], 0, false);
        }
      } else if (variant === 'hex-bridgit') {
        const empties: Array<[number, number]> = [];
        hexBoard.forEach((row, r) => row.forEach((v, c) => !v && empties.push([r, c])));
        if (empties.length > 0) {
          const [r, c] = empties[Math.floor(Math.random() * empties.length)];
          playHex(r, c, false);
        }
      } else if (variant === 'phutball') {
        // Place a man one step south toward goal 10, or jump down
        const downJump = phutJumpTargets.find((t) => t.r > ball.r);
        if (downJump) {
          executePhutJump(downJump, false);
          setJumping(false);
          if (downJump.r < phutRows - 1) setTurn('L');
        } else {
          const nr = Math.min(phutRows - 1, ball.r + 1);
          const key = `${nr},${ball.c}`;
          if (!men.has(key)) {
            moveSeqRef.current += 1;
            setPlacedMan({ r: nr, c: ball.c, seq: moveSeqRef.current });
            const nxt = new Set(men);
            nxt.add(key);
            setMen(nxt);
            playSound('stone', { actor: 'ai' });
          }
          setTurn('L');
        }
      }
    }, 360);
    return () => clearTimeout(timer);
  }, [turn, vsAI, winner, mnkBoard, qubicLayers, hexBoard, ball, makerOpen]);

  useEffect(() => {
    if (demoTrigger > lastDemoRef.current) {
      lastDemoRef.current = demoTrigger;
      if (variant === 'mnk') {
        const empty = mnkBoard.findIndex((x) => x === null);
        if (empty >= 0) playMnk(empty, 0, true);
      } else if (variant === 'hex-bridgit') {
        outer: for (let r = 0; r < hexSize; r++) {
          for (let c = 0; c < hexSize; c++) {
            if (!hexBoard[r][c]) {
              playHex(r, c, true);
              break outer;
            }
          }
        }
      } else if (variant === 'phutball') {
        if (phutJumpTargets.length > 0) {
          executePhutJump(phutJumpTargets[0], true);
          setJumping(false);
          setTurn('R');
        } else {
          const pr = Math.max(0, ball.r - 1);
          const pc = ball.c;
          moveSeqRef.current += 1;
          setPlacedMan({ r: pr, c: pc, seq: moveSeqRef.current });
          const nxt = new Set(men);
          nxt.add(`${pr},${pc}`);
          setMen(nxt);
          setTurn('R');
          playSound('stone');
          if (onMoveMade) onMoveMade({ action: 'place-man', valid: true, isOptimal: true });
        }
      }
    }
  }, [demoTrigger]);

  return (
    <div className="panel-card p-4 sm:p-5 space-y-4">
      <EngineToolbar
        turnLabel={
          variant === 'hex-bridgit'
            ? `Turn: ${turn === 'L' ? 'Blue (Connect Left ↔ Right)' : 'Red (Connect Top ↔ Bottom)'}`
            : variant === 'phutball'
              ? `Turn: ${turn === 'L' ? 'Left (Goal: Top Row 0)' : `Right (Goal: Bottom Row ${phutRows - 1})`}`
              : `Turn: Player ${turn === 'L' ? '1 (X)' : '2 (O)'}`
        }
        turnColorClass={turn === 'L' ? 'text-[var(--left)]' : 'text-[var(--right)]'}
        winnerText={winner}
        vsAI={vsAI}
        onToggleAI={() => setVsAI((v) => !v)}
        onReset={() => initVariant(undefined, true)}
        makerOpen={makerOpen}
        onToggleMaker={() => {
          setPhutMode('place');
          setJumping(false);
          setMakerOpen((v) => !v);
        }}
        presets={
          variant === 'mnk'
            ? [
                { id: '3x3', label: '3×3 Tic-Tac-Toe' },
                { id: '4x4', label: '4×4 Draw' },
                { id: 'qubic', label: '3D Qubic (3×3×3)' },
                { id: 'gomoku', label: '9×9 Go-Moku' },
              ]
            : variant === 'hex-bridgit'
              ? [
                  { id: '5', label: '5×5 Hex' },
                  { id: '7', label: '7×7 Hex' },
                ]
              : undefined
        }
        selectedPreset={variant === 'mnk' ? mnkMode : String(hexSize)}
        onSelectPreset={(id) => {
          customStartRef.current = null;
          setMakerOpen(false);
          if (variant === 'mnk') initVariant(id as '3x3' | '4x4' | 'qubic' | 'gomoku', false);
          else {
            clearAnims();
            const s = Number(id);
            setHexSize(s);
            setHexBoard(Array.from({ length: s }, () => Array(s).fill(null)));
            setTurn('L');
            setWinner(null);
          }
        }}
      />

      {makerOpen && (
        <GameMakerPanel
          onUndo={makerUndo.undo}
          canUndo={makerUndo.canUndo}
          title={
            variant === 'mnk'
              ? 'MNK / Qubic Position Builder'
              : variant === 'hex-bridgit'
                ? 'Hex Board Builder'
                : 'Phutball Pitch Builder'
          }
          hint={
            variant === 'mnk'
              ? 'Click any cell below to cycle Empty → X → O → Empty, or scatter non-winning pre-moves.'
              : variant === 'hex-bridgit'
                ? 'Resize the rhombus or click any hex cell to cycle Empty → Blue → Red → Empty.'
                : 'Resize the pitch, click empty cells to toggle Men, or switch to Place Ball mode.'
          }
          onRandomize={() => {
            clearAnims();
            setWinner(null);
            if (variant === 'mnk') {
              if (mnkMode === 'qubic') {
                const layers = [Array(9).fill(null), Array(9).fill(null), Array(9).fill(null)] as Stone[][];
                let placed = 0;
                for (let tries = 0; tries < 200 && placed < preMoves; tries++) {
                  const l = Math.floor(Math.random() * 3);
                  const idx = Math.floor(Math.random() * 9);
                  if (layers[l][idx] !== null) continue;
                  const p: Stone = placed % 2 === 0 ? 'L' : 'R';
                  layers[l][idx] = p;
                  const winL = layers.some((ly) => checkLineWin(ly, 3, 3) !== null);
                  if (winL) {
                    layers[l][idx] = null;
                  } else {
                    placed++;
                  }
                }
                const nextT = countMnkTurn(layers.flat());
                customStartRef.current = { kind: 'mnk', mode: 'qubic', board: [], layers, nextTurn: nextT };
                setQubicLayers(layers);
                setTurn(nextT);
              } else {
                const n = mnkMode === '3x3' ? 3 : mnkMode === '4x4' ? 4 : 9;
                const k = mnkMode === 'gomoku' ? 5 : n;
                const b: Stone[] = Array(n * n).fill(null);
                const maxMoves = Math.min(preMoves, b.length - 1);
                let placed = 0;
                for (let tries = 0; tries < 300 && placed < maxMoves; tries++) {
                  const idx = Math.floor(Math.random() * b.length);
                  if (b[idx] !== null) continue;
                  b[idx] = placed % 2 === 0 ? 'L' : 'R';
                  if (checkLineWin(b, n, k)) {
                    b[idx] = null;
                  } else {
                    placed++;
                  }
                }
                const nextT = countMnkTurn(b);
                customStartRef.current = { kind: 'mnk', mode: mnkMode, board: b, layers: qubicLayers, nextTurn: nextT };
                setMnkBoard(b);
                setTurn(nextT);
              }
            } else if (variant === 'hex-bridgit') {
              const b: Stone[][] = Array.from({ length: hexSize }, () => Array(hexSize).fill(null));
              const maxM = Math.min(preMoves, hexSize * hexSize - 1);
              let placed = 0;
              for (let tries = 0; tries < 300 && placed < maxM; tries++) {
                const r = Math.floor(Math.random() * hexSize);
                const c = Math.floor(Math.random() * hexSize);
                if (b[r][c] !== null) continue;
                const p: Stone = placed % 2 === 0 ? 'L' : 'R';
                b[r][c] = p;
                if (checkHexWin(b, hexSize, p)) b[r][c] = null;
                else placed++;
              }
              const nextT = countMnkTurn(b.flat());
              customStartRef.current = { kind: 'hex', size: hexSize, board: b, nextTurn: nextT };
              setHexBoard(b);
              setTurn(nextT);
            } else {
              const nb = { r: 1 + Math.floor(Math.random() * (phutRows - 2)), c: Math.floor(Math.random() * phutCols) };
              const nextMen = new Set<string>();
              let tries = 0;
              while (nextMen.size < manCount && tries < 200) {
                tries++;
                const r = 1 + Math.floor(Math.random() * (phutRows - 2));
                const c = Math.floor(Math.random() * phutCols);
                if (r === nb.r && c === nb.c) continue;
                nextMen.add(`${r},${c}`);
              }
              const menArr = Array.from(nextMen);
              customStartRef.current = { kind: 'phut', rows: phutRows, cols: phutCols, ball: nb, men: menArr };
              setBall(nb);
              setMen(nextMen);
              setTurn('L');
            }
          }}
          onClear={() => {
            clearAnims();
            setWinner(null);
            setTurn('L');
            if (variant === 'mnk') {
              if (mnkMode === 'qubic') {
                const layers = [Array(9).fill(null), Array(9).fill(null), Array(9).fill(null)] as Stone[][];
                customStartRef.current = { kind: 'mnk', mode: 'qubic', board: [], layers, nextTurn: 'L' };
                setQubicLayers(layers);
              } else {
                const n = mnkMode === '3x3' ? 3 : mnkMode === '4x4' ? 4 : 9;
                const b: Stone[] = Array(n * n).fill(null);
                customStartRef.current = { kind: 'mnk', mode: mnkMode, board: b, layers: qubicLayers, nextTurn: 'L' };
                setMnkBoard(b);
              }
            } else if (variant === 'hex-bridgit') {
              const b: Stone[][] = Array.from({ length: hexSize }, () => Array(hexSize).fill(null));
              customStartRef.current = { kind: 'hex', size: hexSize, board: b, nextTurn: 'L' };
              setHexBoard(b);
            } else {
              const nb = { r: Math.floor(phutRows / 2), c: Math.floor(phutCols / 2) };
              customStartRef.current = { kind: 'phut', rows: phutRows, cols: phutCols, ball: nb, men: [] };
              setBall(nb);
              setMen(new Set());
            }
          }}
          onDone={() => {
            setWinner(null);
            setJumping(false);
            setPhutMode('place');
            if (variant === 'mnk') {
              const nextT = countMnkTurn(mnkMode === 'qubic' ? qubicLayers.flat() : mnkBoard);
              customStartRef.current = {
                kind: 'mnk',
                mode: mnkMode,
                board: [...mnkBoard],
                layers: qubicLayers.map((l) => [...l]),
                nextTurn: nextT,
              };
              setTurn(nextT);
            } else if (variant === 'hex-bridgit') {
              const nextT = countMnkTurn(hexBoard.flat());
              customStartRef.current = { kind: 'hex', size: hexSize, board: hexBoard.map((r) => [...r]), nextTurn: nextT };
              setTurn(nextT);
            } else {
              customStartRef.current = {
                kind: 'phut',
                rows: phutRows,
                cols: phutCols,
                ball: { ...ball },
                men: Array.from(men),
              };
              setTurn('L');
            }
            setMakerOpen(false);
          }}
        >
          <div className="flex flex-wrap items-center gap-4">
            {variant === 'mnk' && (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Board:</span>
                  <select
                    value={mnkMode}
                    onChange={(e) => {
                      customStartRef.current = null;
                      initVariant(e.target.value as '3x3' | '4x4' | 'qubic' | 'gomoku', false);
                    }}
                    className="px-2 py-0.5 rounded border border-[var(--border)] bg-[var(--surface)]"
                  >
                    <option value="3x3">3×3 Tic-Tac-Toe</option>
                    <option value="4x4">4×4 Draw</option>
                    <option value="qubic">3×3×3 Qubic</option>
                    <option value="gomoku">9×9 Go-Moku</option>
                  </select>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Random Pre-moves ({preMoves}):</span>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    value={preMoves}
                    onChange={(e) => setPreMoves(Number(e.target.value))}
                    className="w-24"
                  />
                </label>
              </>
            )}

            {variant === 'hex-bridgit' && (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Hex Size ({hexSize}×{hexSize}):</span>
                  <input
                    type="range"
                    min={3}
                    max={9}
                    value={hexSize}
                    onChange={(e) => {
                      const s = Number(e.target.value);
                      const resized: Stone[][] = Array.from({ length: s }, (_, r) =>
                        Array.from({ length: s }, (_, c) => hexBoard[r]?.[c] ?? null)
                      );
                      const nextT = countMnkTurn(resized.flat());
                      customStartRef.current = { kind: 'hex', size: s, board: resized, nextTurn: nextT };
                      setHexSize(s);
                      setHexBoard(resized);
                      setTurn(nextT);
                      setWinner(null);
                    }}
                    className="w-24"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Random Pre-moves ({preMoves}):</span>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    value={Math.min(10, preMoves)}
                    onChange={(e) => setPreMoves(Number(e.target.value))}
                    className="w-24"
                  />
                </label>
              </>
            )}

            {variant === 'phutball' && (
              <>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Rows ({phutRows}):</span>
                  <input
                    type="range"
                    min={7}
                    max={15}
                    step={2}
                    value={phutRows}
                    onChange={(e) => {
                      const nr = Number(e.target.value);
                      const nb = {
                        r: Math.max(1, Math.min(nr - 2, ball.r)),
                        c: Math.max(0, Math.min(phutCols - 1, ball.c)),
                      };
                      const keptMen = Array.from(men).filter((k) => {
                        const [mr, mc] = k.split(',').map(Number);
                        return mr >= 0 && mr < nr && mc >= 0 && mc < phutCols && !(mr === nb.r && mc === nb.c);
                      });
                      setPhutRows(nr);
                      setBall(nb);
                      setMen(new Set(keptMen));
                      customStartRef.current = { kind: 'phut', rows: nr, cols: phutCols, ball: nb, men: keptMen };
                    }}
                    className="w-20"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Cols ({phutCols}):</span>
                  <input
                    type="range"
                    min={5}
                    max={13}
                    step={2}
                    value={phutCols}
                    onChange={(e) => {
                      const nc = Number(e.target.value);
                      const nb = {
                        r: Math.max(1, Math.min(phutRows - 2, ball.r)),
                        c: Math.max(0, Math.min(nc - 1, ball.c)),
                      };
                      const keptMen = Array.from(men).filter((k) => {
                        const [mr, mc] = k.split(',').map(Number);
                        return mr >= 0 && mr < phutRows && mc >= 0 && mc < nc && !(mr === nb.r && mc === nb.c);
                      });
                      setPhutCols(nc);
                      setBall(nb);
                      setMen(new Set(keptMen));
                      customStartRef.current = { kind: 'phut', rows: phutRows, cols: nc, ball: nb, men: keptMen };
                    }}
                    className="w-20"
                  />
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <span className="text-[var(--ink-muted)]">Random Men ({manCount}):</span>
                  <input
                    type="range"
                    min={2}
                    max={12}
                    value={manCount}
                    onChange={(e) => setManCount(Number(e.target.value))}
                    className="w-20"
                  />
                </label>
                <div className="inline-flex rounded border border-[var(--border)] overflow-hidden">
                  {(['man', 'ball'] as const).map((tool) => (
                    <button
                      key={tool}
                      type="button"
                      onClick={() => setPhutMakerTool(tool)}
                      className={`px-2 py-0.5 capitalize ${
                        phutMakerTool === tool
                          ? 'bg-amber-600 text-white'
                          : 'bg-[var(--surface)] text-[var(--ink)]'
                      }`}
                    >
                      {tool === 'man' ? 'Toggle Men' : 'Place Ball'}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </GameMakerPanel>
      )}

      {variant === 'mnk' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-4">
          {mnkMode === 'qubic' ? (
            <div className="flex flex-wrap justify-center gap-6">
              {qubicLayers.map((layer, lIdx) => (
                <div key={lIdx} className="space-y-1 text-center">
                  <div className="text-xs font-mono text-[var(--ink-muted)]">Layer {lIdx + 1}</div>
                  <div className="grid grid-cols-3 gap-1">
                    {layer.map((v, idx) => {
                      const isRecent = lastMnk?.layer === lIdx && lastMnk.idx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            if (makerOpen) {
                              const nxt = qubicLayers.map((ly, li) =>
                                li === lIdx
                                  ? ly.map((c, i) => (i === idx ? (c === null ? 'L' : c === 'L' ? 'R' : null) : c))
                                  : [...ly]
                              );
                              const nextT = countMnkTurn(nxt.flat());
                              customStartRef.current = { kind: 'mnk', mode: 'qubic', board: [], layers: nxt, nextTurn: nextT };
                              setQubicLayers(nxt);
                              setTurn(nextT);
                              setWinner(null);
                              return;
                            }
                            playMnk(idx, lIdx, true);
                          }}
                          className={`w-11 h-11 rounded border font-bold text-base transition-colors ${
                            v === 'L'
                              ? 'bg-blue-600 text-white border-blue-800'
                              : v === 'R'
                                ? 'bg-red-600 text-white border-red-800'
                                : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)]'
                          }`}
                        >
                          {v ? (
                            <span
                              key={isRecent ? `q-${lIdx}-${idx}-${lastMnk?.seq}` : `q-${lIdx}-${idx}`}
                              className={isRecent ? 'inline-block animate-ww-stone-place' : undefined}
                            >
                              {v === 'L' ? 'X' : 'O'}
                            </span>
                          ) : (
                            ''
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            (() => {
              const n = mnkMode === '3x3' ? 3 : mnkMode === '4x4' ? 4 : 9;
              const cellSz = n === 9 ? 'w-8 h-8 text-xs' : 'w-14 h-14 text-xl';
              return (
                <div
                  className="grid gap-1.5"
                  style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
                >
                  {mnkBoard.map((v, idx) => {
                    const isRecent = lastMnk?.layer === 0 && lastMnk.idx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          if (makerOpen) {
                            const nxt = mnkBoard.map((c, i) =>
                              i === idx ? (c === null ? 'L' : c === 'L' ? 'R' : null) : c
                            );
                            const nextT = countMnkTurn(nxt);
                            customStartRef.current = { kind: 'mnk', mode: mnkMode, board: nxt, layers: qubicLayers, nextTurn: nextT };
                            setMnkBoard(nxt);
                            setTurn(nextT);
                            setWinner(null);
                            return;
                          }
                          playMnk(idx, 0, true);
                        }}
                        className={`${cellSz} rounded-lg border-2 font-bold flex items-center justify-center transition-colors ${
                          v === 'L'
                            ? 'bg-blue-600 text-white border-blue-800'
                            : v === 'R'
                              ? 'bg-red-600 text-white border-red-800'
                              : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--left)] cursor-pointer'
                        }`}
                      >
                        {v ? (
                          <span
                            key={isRecent ? `m-${idx}-${lastMnk?.seq}` : `m-${idx}`}
                            className={isRecent ? 'inline-block animate-ww-stone-place' : undefined}
                          >
                            {v === 'L' ? 'X' : 'O'}
                          </span>
                        ) : (
                          ''
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })()
          )}
        </div>
      )}

      {variant === 'hex-bridgit' && (
        <div className="panel-subtle p-3 flex justify-center overflow-x-auto">
          <svg
            viewBox={`0 0 ${hexSize * 54 + 80} ${hexSize * 34 + 60}`}
            className="w-full max-w-[440px] select-none"
          >
            {/* Top/Bottom Red Borders & Left/Right Blue Borders */}
            <text x={14} y={24} className="fill-red-600 text-[10px] font-bold">
              RED TOP ↔ BOTTOM
            </text>
            <text x={14} y={hexSize * 34 + 48} className="fill-blue-600 text-[10px] font-bold">
              BLUE LEFT ↔ RIGHT
            </text>
            {hexBoard.map((row, r) =>
              row.map((val, c) => {
                const cx = 42 + c * 34 + r * 17;
                const cy = 44 + r * 30;
                const pts = Array.from({ length: 6 }, (_, k) => {
                  const a = (Math.PI / 3) * k + Math.PI / 6;
                  return `${cx + 16 * Math.cos(a)},${cy + 16 * Math.sin(a)}`;
                }).join(' ');
                const isRecentHex = lastHex?.r === r && lastHex?.c === c;
                return (
                  <polygon
                    key={isRecentHex ? `hex-${r}-${c}-${lastHex?.seq}` : `hex-${r}-${c}`}
                    points={pts}
                    onClick={() => {
                      if (makerOpen) {
                        const nxt = hexBoard.map((rw, ri) =>
                          ri === r
                            ? rw.map((v, ci) => (ci === c ? (v === null ? 'L' : v === 'L' ? 'R' : null) : v))
                            : [...rw]
                        );
                        const nextT = countMnkTurn(nxt.flat());
                        customStartRef.current = { kind: 'hex', size: hexSize, board: nxt, nextTurn: nextT };
                        setHexBoard(nxt);
                        setTurn(nextT);
                        setWinner(null);
                        return;
                      }
                      playHex(r, c, true);
                    }}
                    fill={val === 'L' ? '#2563eb' : val === 'R' ? '#dc2626' : 'var(--surface)'}
                    stroke={
                      r === 0 || r === hexSize - 1
                        ? '#dc2626'
                        : c === 0 || c === hexSize - 1
                          ? '#2563eb'
                          : 'var(--border)'
                    }
                    strokeWidth={2}
                    style={{ transition: 'fill 180ms ease, opacity 180ms ease' }}
                    className={`${!val && !winner ? 'cursor-pointer hover:opacity-80' : ''} ${
                      isRecentHex ? 'animate-ww-node-bloom' : ''
                    }`}
                  />
                );
              })
            )}
          </svg>
        </div>
      )}

      {variant === 'phutball' && (
        <div className="panel-subtle p-4 flex flex-col items-center gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={jumping}
              onClick={() => setPhutMode('place')}
              className={`text-xs px-3 py-1 rounded border ${
                phutMode === 'place' ? 'bg-[var(--left)] text-white border-transparent' : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              Place Man
            </button>
            <button
              type="button"
              onClick={() => setPhutMode('jump')}
              className={`text-xs px-3 py-1 rounded border ${
                phutMode === 'jump' ? 'bg-amber-500 text-white border-transparent' : 'bg-[var(--surface)] border-[var(--border)]'
              }`}
            >
              Jump Ball ({phutJumpTargets.length} jumps)
            </button>
            {jumping && (
              <button
                type="button"
                onClick={() => {
                  setJumping(false);
                  setTurn((t) => (t === 'L' ? 'R' : 'L'));
                }}
                className="btn-primary text-xs px-3 py-1"
              >
                Finish Jump Chain
              </button>
            )}
          </div>

          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${phutCols}, 32px)` }}>
            {Array.from({ length: phutRows }, (_, r) =>
              Array.from({ length: phutCols }, (_, c) => {
                const isBall = ball.r === r && ball.c === c;
                const hasMan = men.has(`${r},${c}`);
                const jumpTgt = phutJumpTargets.find((t) => t.r === r && t.c === c);
                const isGoalL = r === 0;
                const isGoalR = r === phutRows - 1;
                const isJumpLanding =
                  phutJumpAnim !== null && phutJumpAnim.to.r === r && phutJumpAnim.to.c === c;
                const isBallOrigin =
                  phutJumpAnim !== null &&
                  phutJumpAnim.from.r === r &&
                  phutJumpAnim.from.c === c &&
                  !isBall &&
                  !hasMan;
                const isJumpedMan =
                  phutJumpAnim !== null &&
                  phutJumpAnim.jumped.includes(`${r},${c}`) &&
                  !isBall &&
                  !hasMan;
                const isNewMan = placedMan !== null && placedMan.r === r && placedMan.c === c;
                return (
                  <button
                    key={`${r}-${c}`}
                    type="button"
                    onClick={() => {
                      if (makerOpen) {
                        const key = `${r},${c}`;
                        if (phutMakerTool === 'ball') {
                          if (r === 0 || r === phutRows - 1) return;
                          const nextMen = new Set(men);
                          nextMen.delete(key);
                          const nb = { r, c };
                          customStartRef.current = {
                            kind: 'phut',
                            rows: phutRows,
                            cols: phutCols,
                            ball: nb,
                            men: Array.from(nextMen),
                          };
                          setBall(nb);
                          setMen(nextMen);
                        } else {
                          if (isBall) return;
                          const nextMen = new Set(men);
                          if (nextMen.has(key)) nextMen.delete(key);
                          else nextMen.add(key);
                          customStartRef.current = {
                            kind: 'phut',
                            rows: phutRows,
                            cols: phutCols,
                            ball: { ...ball },
                            men: Array.from(nextMen),
                          };
                          setMen(nextMen);
                        }
                        return;
                      }
                      if (winner) return;
                      if (phutMode === 'jump' && jumpTgt) {
                        executePhutJump(jumpTgt, true);
                      } else if (phutMode === 'place' && !jumping && !isBall && !hasMan) {
                        moveSeqRef.current += 1;
                        setPlacedMan({ r, c, seq: moveSeqRef.current });
                        const nxt = new Set(men);
                        nxt.add(`${r},${c}`);
                        setMen(nxt);
                        setTurn((t) => (t === 'L' ? 'R' : 'L'));
                        playSound('stone');
                        if (onMoveMade) onMoveMade({ action: 'place-man', valid: true, isOptimal: true });
                      }
                    }}
                    className={`w-8 h-8 rounded border flex items-center justify-center text-xs font-bold transition-colors ${
                      isBall
                        ? 'bg-amber-400 border-amber-800 text-amber-950'
                        : hasMan
                          ? 'bg-slate-800 text-white border-slate-900'
                          : jumpTgt && phutMode === 'jump'
                            ? 'bg-emerald-200 border-emerald-600 cursor-pointer'
                            : isGoalL
                              ? 'bg-blue-50 dark:bg-blue-950/40 border-blue-300'
                              : isGoalR
                                ? 'bg-red-50 dark:bg-red-950/40 border-red-300'
                                : 'bg-[var(--surface)] border-[var(--border)]'
                    }`}
                  >
                    {isBall ? (
                      <span
                        key={isJumpLanding ? `pb-${phutJumpAnim?.seq}` : 'pb'}
                        className={isJumpLanding ? 'inline-block animate-ww-hop-arc' : undefined}
                      >
                        ⚽
                      </span>
                    ) : hasMan ? (
                      <span
                        key={isNewMan ? `pm-${r}-${c}-${placedMan?.seq}` : `pm-${r}-${c}`}
                        className={isNewMan ? 'inline-block animate-ww-stone-place' : undefined}
                      >
                        ●
                      </span>
                    ) : isBallOrigin ? (
                      <span
                        key={`pbo-${phutJumpAnim?.seq}`}
                        className="inline-block animate-ww-trail-fade opacity-75"
                      >
                        ⚽
                      </span>
                    ) : isJumpedMan ? (
                      <span
                        key={`pmj-${r}-${c}-${phutJumpAnim?.seq}`}
                        className="relative inline-flex items-center justify-center"
                      >
                        <span className="animate-ww-trail-fade text-slate-600">●</span>
                        <span className="absolute -inset-1 rounded-full border-2 border-amber-500 animate-ww-peg-poof pointer-events-none" />
                      </span>
                    ) : (
                      ''
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {showAnalysis && (
        <div className="panel-subtle p-3.5 border-l-4 border-l-amber-500 text-xs font-mono">
          {variant === 'mnk' &&
            `Pairing & Strategy Stealing: On 4×4 or higher, 2nd player draws via Hales-Jewett pairing; on 3D Qubic (3×3×3), 1st player wins via center control!`}
          {variant === 'hex-bridgit' &&
            `Hex & Bridg-It Theorem: A draw is topologically impossible! By Nash’s strategy-stealing proof, Player 1 always has a winning strategy.`}
          {variant === 'phutball' &&
            `Phutball Strategy: Build multi-step diagonal/vertical bridges of men—removing jumped men changes the board dynamically!`}
        </div>
      )}
    </div>
  );
}
