# Winning Ways — Interactive Mathematical Plays

Live site: [https://winningways.devesh.uk](https://winningways.devesh.uk)

An interactive web companion for playing, learning, and mathematically analyzing **every game across all 4 volumes and 25 chapters** of Elwyn R. Berlekamp, John H. Conway, and Richard K. Guy's *Winning Ways for Your Mathematical Plays* (Second Edition).

## Features

- **All 4 Volumes & 25 Chapters (71 Playable Games & Puzzles)** spanning 15 interactive visual game engines:
  - **Volume 1 (*Spade-Work*, Ch. 1–8):** Hackenbush (Blue-Red, Childish, Green, Hotchpotch, Flowers), Ski-Jumps, Toads-and-Frogs, Domineering, Cutcake, Maundy Cake, Col, Snort, Seating Boys & Girls / Couples, Toppling Dominoes, Nim, Poker-Nim, Subtraction Games, Kayles, Dawson's Kayles & Chess, Grundy's Game, Lasker's Nim, Guiles, Treblecross, Rims & Rayles, Octal Games Lab, Wythoff's Game, Hot Battles & Thermograph Arena, Cram, and Atomic Weights.
  - **Volume 2 (*Change of Heart*, Ch. 9–13):** All the King's Horses (Conjunctive Join), Eatcake (Bynum's Game), Moore's Nim$_k$, Hot Bottles & Selective Unions, Loopy & Infinite Hackenbush, Backsliding Toads-and-Frogs, Traffic Jams, Baked Alaska, and Misère Play & Genus Lab.
  - **Volume 3 (*Games in Clubs*, Ch. 14–22):** Coin-Turning Games (Turning Turtles, Mock Turtles, Twins & Triplets, Ruler Game, Mogul & Moebius, Acrostic Twins & Turning Corners), Silver Dollar, Welter's Game, Northcott's Game, Push & Shove, Nimble, Staircase Nim, Dim & Prim, Dots-and-Boxes & Nimstring, Sprouts & Brussels Sprouts, Sylver Coinage, Quadraphage / Angel & Devil, Fox and Geese, Hare and Hounds, $m,n,k$-Games & 3D Qubic, Hex & Bridg-It, and Phutball.
  - **Volume 4 (*A Diamond of a Find*, Ch. 23–25):** Peg Solitaire (English & European boards with Reiss & Pagoda overlays), Conway's Soldiers (Golden Ratio Pagoda proof), The 15-Puzzle & Sam Loyd's Swap, Rubik's Cube (with Commutators & Invariants), Soma Cube (with Corner Parity), Tower of Hanoi & Chinese Rings (Gray Codes), and Conway's Game of Life (Gosper Glider Gun & Logic Gates).
- **Three Modes for Every Game:**
  1. **Play Mode:** Human vs. Optimal/Strong AI, 2-Player Local or Solitaire, curated book presets, undo/reset, move log, and toggleable live Combinatorial Game Theory (CGT) analysis HUD.
  2. **How to Play (Guided Interactive Tutorials):** Step-by-step walkthroughs right on the live board with visual cues, live move verification, and "Demonstrate Move".
  3. **How to Analyze (Guided CGT Masterclasses):** Deep interactive mathematical lessons teaching Conway's surreal numbers, Simplicity Rule, Sprague-Grundy nimbers, octal periodicity, thermography, nim-multiplication, Long-Chain Rule, and Pagoda invariants—with live overlays, quiz checkpoints, and optimal-move tactical challenges.
- **CGT Workbench Lab (`#/lab`):** Standalone Surreal & Thermograph Calculator, Octal & Nim-Arithmetic Lab ($\oplus$ and $\otimes$), and Live Disjunctive Sum Arena.
- **Installable Offline Web App (PWA):** Includes a web app manifest, app icons, in-app install button, and automatic offline service worker caching for desktop and mobile installation.

## Local Development

```bash
bun install
bun run dev
```

## Testing & Production Build

```bash
bun test
bun run build
```
