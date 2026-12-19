# Tower Link

An ad-free tower-conquest strategy game that runs in any browser, phone or desktop. One HTML file, no installs, no ads.

## How to play

- **Drag** from one of your blue towers to another tower, or **tap** your tower then tap the target.
  - Grey (neutral) or enemy tower: your troops attack it. Your own tower: they reinforce it.
- Sending troops is free: towers **keep their count** while they send. Towers grow up to **50** troops (MAX).
- Troops that reach one of your towers are **passed on** along that tower's paths, on top of what it sends itself.
- The **bar at the top** shows each colour's share of all troops.
- **Swipe** across one of your paths to cut it.
- **Gates (x2, x3):** troops that march through a gate are multiplied.
- **Curved paths (from level 3):** draw your path with your finger to steer troops through gates and around **walls** (from level 5). Redraw an existing path to reshape it.
- Towers level up at **10** and **25** troops: they train faster and can run more paths.
- A second rival joins at level 4, and a **turret** from level 6 shoots troops near it. Capture it to make it yours.
- Earn **coins** for captures and **combos**. Win fast without losing a tower for **3 stars**, keep a **win streak**, and beat a **boss** every 5th level for double coins.
- Spend coins in **Upgrades**: bigger starting army, faster training, faster troops, stronger captured towers.
- Tap **♪** to mute or unmute.

## Run it

Open `index.html` in a browser. To play it online, turn on GitHub Pages:
**Settings → Pages → Deploy from a branch → `main` / root**.

## Built with

3D graphics with [three.js](https://threejs.org) r149 (MIT licence), plus Canvas 2D and the Web Audio API. Everything is embedded in `index.html`, including three.js and the Fredoka font (SIL Open Font License), so the game and the APK work fully offline.

## Editing

Edit the files in `src/` (`game.js` is the game, `template.html` the page), then run `python3 src/build.py` to rebuild `index.html`.

## Android app (APK)

Every push to `main` builds an APK with GitHub Actions and attaches it to a new release.
Latest download: https://github.com/Trust-Mwendabai/Tower-wall-conquest-/releases/latest/download/TowerLink.apk

The Android project lives in `android/` — a full-screen WebView that loads `index.html`.
