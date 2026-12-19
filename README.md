# Tower Link

An ad-free tower-conquest strategy game that runs in any browser, phone or desktop. One HTML file, no installs, no ads.

## How to play

- **Drag** from one of your blue towers to another tower, or **tap** your tower then tap the target.
  - Grey (neutral) or enemy tower: your troops attack it.
  - Your own tower: your troops reinforce it.
- **Swipe** across one of your lines to cut it.
- Towers level up at **10** and **25** troops. Higher levels produce faster and can run more lines (dots under each tower).
- From level 3 a second rival joins, and from level 4 a turret in the middle shoots troops in its range — capture it to make it yours.
- Capture every enemy tower to win. Levels never end and get harder as you go.
- Tap **♪** to mute or unmute sound.
- Earn **coins** for captures, combos and wins. Win fast without losing a tower for **3 stars**, keep a **win streak** for bonus coins, and beat a **boss level** every 5th level for double rewards.
- Spend coins in the **Upgrades** shop: bigger starting army, faster training, faster troops and stronger captured towers.

## Run it

Open `index.html` in a browser. To play it online, turn on GitHub Pages:
**Settings → Pages → Deploy from a branch → `main` / root**.

## Built with

Plain HTML, Canvas 2D and the Web Audio API. No libraries, and nothing loads from the internet: the Fredoka font (SIL Open Font License) is embedded, so the game and the APK work fully offline.

## Android app (APK)

Every push to `main` builds an APK with GitHub Actions and attaches it to a new release.
Latest download: https://github.com/Trust-Mwendabai/Tower-wall-conquest-/releases/latest/download/TowerLink.apk

The Android project lives in `android/` — a full-screen WebView that loads `index.html`.
