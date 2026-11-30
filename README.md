# Bingo

A real-time multiplayer bingo game for 2–5 players. Players join a shared room, set up their own 5×5 bingo grids, and take turns calling numbers. The game tracks progress live across all players and ends when everyone has completed their BINGO lines.

## Features

- **Room-based multiplayer** — create or join a room with a 6-character code, or share a direct link
- **Turn-based gameplay** — players take turns clicking a number on their own grid to call it; a 20-second timer auto-advances the turn if no number is called
- **Live BINGO tracking** — completed lines are highlighted instantly; B/I/N/G/O progress shown per player
- **Live chat** — in-lobby and in-game chat with right-aligned own messages
- **Scoreboard** — players are ranked as they complete all 5 lines; final standings shown at game end
- **Duplicate tab prevention** — opening the same room in a second tab shows a warning screen instead of creating a ghost player

## Tech Stack

| Layer | Technology |
|---|---|
| UI framework | React 19 |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 + inline styles |
| Routing | React Router v7 |
| Real-time sync | Ably (`@ably/pubsub-device`) |
| Linting | Oxlint |

## Running Locally

### Prerequisites

- Node.js 18+
- An [Ably](https://ably.com) account — you'll need an API key

### Setup

1. **Clone the repo**
   ```bash
   git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
   cd bingo
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Add your Ably API key**

   Create a `.env` file in the project root:
   ```
   VITE_ABLY_KEY=your_ably_api_key_here
   ```
   > Get your key from the Ably dashboard under **Apps → API Keys**. Use a key with `subscribe` and `publish` capabilities.

4. **Start the dev server**
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

### Other Scripts

```bash
npm run build     # Production build (output in /dist)
npm run preview   # Preview the production build locally
npm run lint      # Run Oxlint
```

## Project Structure

```
src/
├── components/
│   ├── BingoGrid.jsx     # 5×5 grid with clickable cells
│   ├── Chat.jsx          # Shared chat component (lobby + game)
│   ├── Game.jsx          # Main game screen
│   ├── GridSetup.jsx     # Number selection before game starts
│   ├── Lobby.jsx         # Pre-game waiting room
│   └── Scoreboard.jsx    # End-of-game rankings
├── hooks/
│   └── useAbly.js        # Ably presence + pub/sub hook
├── pages/
│   ├── Home.jsx          # Name entry + create/join flow
│   └── Room.jsx          # Room orchestrator (state machine)
└── utils/
    ├── bingo.js          # Line detection logic
    ├── roomCode.js       # Random room code generator
    └── tabId.js          # Per-tab UUID for duplicate tab detection
```
