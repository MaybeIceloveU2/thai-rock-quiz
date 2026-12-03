# ทายเพลง Encore 🎸

A party music quiz for friends, in Thai or English. Guess Thai rock & pop (Bodyslam, Big Ass, Silly Fools, Tattoo Colour, The Parkinson and more) and international hits (Queen, Coldplay, Taylor Swift, Linkin Park and more), or mix them.

## How to play
1. Open the site on a big screen (laptop/TV) and click **สร้างห้อง**. Pick bands, number of songs and time per question.
2. Friends open the site on their phones and type the 6-digit PIN, or scan the QR code.
3. Press **Start**. Each song plays on the big screen and, if you choose, on every phone too. Everyone answers on their phone. The game moves on by itself, or the host can click through. Faster correct answers score more, and answering several in a row adds a streak bonus.
4. Space or Enter on the host screen moves to the next step.

## How it works
- No backend and no accounts. The host browser runs the game, and phones connect to it directly over WebRTC ([PeerJS](https://peerjs.com) free signaling server).
- Music comes from Apple Music's official 30-second previews, loaded fresh each game.
- The song list is in `src/data/songs.ts`. Add a song with its iTunes track ID and title.

## Develop
```bash
npm install
npm run dev
```

## Deploy to Vercel
Import this repo at https://vercel.com/new. Vercel detects Vite, so no extra settings are needed.
