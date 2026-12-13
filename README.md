# Clash of Indus

Clash of Indus is a browser-based, turn-based card battle game set in the Early Age. Two players compete using clan cards, special abilities, Time Crystals, and educational quizzes.

## Features

- Local two-player battles
- Six Early Age clan cards and the Kaal Chakra relic
- Shields, dodge effects, healing, damage, and resource-stealing abilities
- Quiz-based rewards and lifelines
- Character portraits, animations, and combat sound effects
- Responsive desktop and mobile interface

## Technology

- React
- Vite
- JavaScript
- CSS

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm

### Installation

```bash
git clone https://github.com/ishika3561agrawal-alt/clash-of-indus.git
cd clash-of-indus/clash-of-indus
npm install
```

### Run

```bash
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`.

### Production Build

```bash
npm run build
npm run preview
```

## How to Play

1. Start a match and take turns selecting cards.
2. Reduce your rival's 100 HP to zero.
3. Spend Time Crystals on shields, extra draws, or rerolls.
4. Answer quizzes to earn rewards and restore health.
5. Use Kaal Chakra once per match to copy another ability at reduced power.

## Project Structure

```text
public/assets/  Character images and sound effects
src/audio/      Browser audio helpers
src/data/       Card definitions and quiz questions
src/game/       Match state and game rules
src/styles/     Responsive visual styles
src/world/      Early Age environment
src/main.jsx    React screens and interaction
```

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create the production build |
| `npm run preview` | Preview the production build |
