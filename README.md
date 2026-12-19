<img src="icon.png" width="128" alt="Tower Link icon">

# Tower Link

Created by **Trust Muhau Mwendabai**.

An ad-free tower-conquest strategy game that runs in any browser, phone or desktop. One HTML file, no installs, no ads.

## What's in the game

- **40 hand-made levels** in four Zambian regions on a **world map**: Lusaka Plains, Copperbelt Mines, Victoria Falls and Luangwa Valley, then the endless **Frontier**.
- **Smarter rivals** that route through gates and around walls, gang up on your weakest tower, and use **Boost** (from Victoria Falls) and **Shield** (from Luangwa Valley).
- **Walls** block paths, but towers at **MAX** can send troops straight through them.
- **Troop battles**: troops of different colours fight when they meet. Soldiers have 1 HP, knights 3, trucks 8.
- Towers **don't grow on their own**: they grow only from troops they receive.
- **Tower types**: normal, Fort (half damage), Barracks (sends faster), **Armory** (armoured knights, 3x stronger), **Garage** (machine-gun trucks that shoot enemy troops), Sniper and Turret.
- **Speed pads** and **sliding gates**.
- A **bonus goal** on most levels: complete it for a gold medal and 25 coins.
- **Survival mode**: endless waves with a high score.
- **Home screen** with World map, Upgrades, Stats, How to play, Survival and Settings.
- **Abilities** (Freeze, Boost, Shield), **2x speed**, **stats dashboard**, **achievements**, **daily reward**, day/sunset/night lighting, music and vibration.

The full rules are on the in-game **How to play** page.

## Run it

Open `index.html` in a browser. To play it online, turn on GitHub Pages:
**Settings → Pages → Deploy from a branch → `main` / root**.

## Built with

3D graphics with [three.js](https://threejs.org) r149 (MIT licence), plus Canvas 2D and the Web Audio API. Everything is embedded in `index.html`, including three.js and the Fredoka font (SIL Open Font License), so the game and the APK work fully offline.

## Editing

Edit the files in `src/` (`game.js` is the game, `parts/levels.js` the 40 level maps, `template.html` the page), then run `python3 src/build.py` to rebuild `index.html`.

## Android app (APK)

Every push to `main` builds an APK with GitHub Actions and attaches it to a new release.
Latest download: https://github.com/Trust-Mwendabai/Tower-wall-conquest-/releases/latest/download/TowerLink.apk

Each build gets a new version number and is signed with the same sideloading key (`android/debug.keystore`), so new APKs install over old ones and keep your progress. That key is public: for the Play Store, sign with a private key kept in GitHub secrets instead.

The Android project lives in `android/` — a full-screen WebView that loads `index.html`.
