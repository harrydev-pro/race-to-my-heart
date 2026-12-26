# Race to My Heart ❤️

*"Every heart brings you closer to mine."*

A personalised 3D romantic running game for **Elizabeth**. It's built mobile-first and runs in the browser, front end only (no backend).

Built with React, Vite, Tailwind CSS, Three.js, React Three Fiber, Drei and Zustand. Progress is saved in `localStorage`.

## Run it

```powershell
npm install
npm run dev
```

Open the URL Vite prints. To play on a phone on the same Wi-Fi, use the **Network** address. To make a production build in `dist/`, run `npm run build`. Any static host will serve it.

## What's in the game (full story: Chapters 1–4)

- **Elizabeth**, a human-proportioned 3D character modelled on her photo. She has a sculpted head and face (eyes that blink, lashes, brows, nose, lips, ears), a curved torso, tapered limbs and hands with fingers. She has deep brown skin, sleek slicked-back hair in a high ponytail, the black-and-white maze-print bodycon midi dress with thin straps and a side slit (it is skinned, so it moves with her legs), gold necklace and studs, and the red-and-gold bracelet. Her animations are procedural and blend smoothly: idle (hand across her waist, as in the photo), run, jump, slide, stumble, victory and a "hands to heart" romantic pose.
- **Four worlds**, each a three-lane runner level with its own scenery, lighting and music:
  - **Love Garden** (Chapter 1). The scenery borrows from the photo: ixora hedges, white walls with grey pillars, and a black-and-white kerb. It also has paved paths, trees, rose arches, lamps, butterflies and clouds.
  - **Blossom Valley** (Chapter 2): cherry blossom trees, a wooden boardwalk with rails, rivers, waterfalls and falling petals.
  - **Moonlight City** (Chapter 3): a night city with lit skyscrapers, stars and moon, street lamps, neon hearts and billboards with romantic messages.
  - **Heart Kingdom** (Chapter 4): castle walls and towers, a marble-and-gold path, rose hedges, glowing heart lanterns, waterfalls and banners.
- **Third-person chase camera** with a cinematic swing-in at the start and a close-up at the finish.
- **Controls**: swipe, tap or on-screen buttons on a phone. On a keyboard, use the arrows or WASD, Space to jump and Esc to pause.
- **Eight obstacles**: fence (jump; styled per world as picket fence, wooden rail, street barrier or stone balustrade), blossom beam (slide), fountain (dodge), hedge wall (dodge), rolling flower ball (moving), puddle (jump), swinging gate (timing) and water gaps on the heart bridge (jump).
- **Collectibles**: hearts, golden hearts (+5), Memory Hearts, the Giant Heart (+25), roses, butterflies, hidden love letters, hidden gift boxes, the Secret Garden gate and the Last Rose. There are no coins.
- **Special events**: the Rose Trail (Ch 1), the Butterfly Route, the Heart Bridge and a heart-shaped path of hearts (Ch 2), the Giant Heart Chase (Ch 3 and Ch 4).
- **Power-ups**: Heart Magnet, Love Shield, Heart ×2 and Love Dash.
- **The story**: 4 chapters, each with an intro, a level (900–1,260 m, getting faster and harder), 5 missions (20 in total), an ending letter and rewards. Finishing a chapter unlocks the next one.
  1. **The Beginning of Us**: First Steps, Collect My Heart (20), The Rose Trail, Don't Stop Running, The First Letter.
  2. **Closer to You**: Heart Collector (50), Bridge of Love, Follow the Butterflies, The Gift Hunt, A Memory to Keep. Reward: White Dress.
  3. **Under the Stars**: Midnight Runner, Starry Hearts (75), The Lost Letter, No Turning Back (at most 1 stumble), The Secret Garden. Rewards: Starlight Gown and the Dance animation.
  4. **Forever Begins**: The Final Run, All the Hearts (120), The Last Rose, The Final Memory, Race to My Heart (catch the Giant Heart and finish). Rewards: Queen of Hearts outfit and the final surprise.
- **Modes**: Story, Endless Love Run, Heart Hunt (60 s) and Free Run.
- **Screens**: loading, welcome, main menu, chapter select, mission board, wardrobe and outfits, HUD, pause, results, letter, memory gallery, gift collection, achievements, settings and the final ending.
- **Final ending**: a cinematic Heart Kingdom scene with falling petals, the final message and her photo. It unlocks when Chapter 4 is completed.
- **Audio** is synthesised in the browser, so there are no audio files. Music and sound effects have separate volume controls.
- **Performance**: graphics quality can be set to Low or High. Resolution and shadows drop automatically on slow devices, and the physics runs in fixed steps so the game stays fair at low frame rates. If the browser can't start 3D graphics, a friendly "Reload" screen appears instead of a blank page.

## Personalise it (no engine code needed)

| What | File |
|---|---|
| Her name, your signature, welcome text, final messages, final photo | `src/data/personal.js` |
| Memory Gallery entries (photos and messages) | `src/data/memories.js` (put images in `public/memories/`) |
| Chapter story text, ending letters, rewards, where specials appear | `src/data/chapters.js` |
| Billboard and banner messages | `src/data/messages.js` |
| Missions | `src/data/missions.js` |
| Gifts | `src/data/gifts.js` |
| Outfits | `src/data/outfits.js` |
| Achievements | `src/data/achievements.js` |

Her photo is at `public/memories/elizabeth.jpg`. It's used in the Memory Gallery and on the final screen. Most memories have `image: null`: add your own photos of the two of you to `public/memories/` and point each memory at one.

## Project structure

```
src/
├── components/  ui · menus · hud · missions · romantic · character
├── scenes/      LoveGarden · BlossomValley · MoonlightCity · HeartKingdomRun
│                RunWorld (shared) · HeartKingdom (final cinematic)
├── game/        engine.js (run simulation) · levelGen.js · constants.js
│                character/ (Elizabeth, poses, dress texture, Player)
│                camera/ · obstacles/ · collectibles/ · world/
├── systems/     audio · saveManager · missionManager · rewardManager
├── data/        all personal + game content
├── store/       gameStore.js (Zustand)
├── hooks/       useControls.js
└── pages/       GamePage.jsx
```

## Ideas for later

- Romantic Challenge mode (heart bridge, butterfly trail and gift run as standalone challenges).
- Let Endless Love Run use any world she has unlocked.
- A sculpted or rigged 3D model of Elizabeth to replace the procedural one, if one is made later. Swap it in at `src/game/character/Elizabeth.jsx`.
