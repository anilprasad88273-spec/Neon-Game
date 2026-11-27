# 🐾 Neon Wildlife — Memory Arcade

**Match • Explore • Win**

Neon Wildlife is a browser-based memory matching game that combines colorful wildlife cards with a futuristic cyberpunk interface. Flip cards, discover matching animals, build combo streaks, and compete against your own high scores.

**Version:** 5.0  
**Platform:** Desktop and mobile web browsers  
**Technologies:** HTML5, CSS3, Vanilla JavaScript

## ✨ Features

- 22 unique animal card designs and a shared neon paw-print card back.
- Three selectable levels with randomly shuffled cards.
- Animated 3D card flips, glowing match effects, and mismatch animations.
- Live timer, move counter, score, combo multiplier, and matching progress bar.
- Level-specific high scores and Top 5 leaderboard saved using localStorage.
- Web Audio API sound effects with a sound on/off toggle.
- Victory screen with star ratings, confetti, and Play Again / Next Level buttons.
- Responsive layout for desktop and mobile, including landscape mode.
- Offline gameplay with local WebP images and no external libraries.

## 🎮 Game levels

| Level | Difficulty | Grid | Cards | Pairs | Maximum score |
| :--- | :--- | :---: | ---: | ---: | ---: |
| 1 | Easy | 4 × 3 | 12 | 6 | 2,100 |
| 2 | Medium | 4 × 4 | 16 | 8 | 3,600 |
| 3 | Hard | 5 × 4 | 20 | 10 | 5,500 |

Each new game randomly selects animals from the full collection.

## 🕹️ How to play

1. Select a level.
2. Click or tap any card to reveal an animal.
3. Flip a second card to find its matching pair.
4. Matching cards remain face up; non-matching cards turn back over.
5. Match every pair to complete the level and save your result.
6. Select **Top Scores** to view the best five completed games for any level.

### Scoring and rankings

A successful match earns `100 × current combo` points. Consecutive matches increase the combo, while a mismatch resets it to zero. One move is counted for each attempt to match two cards. The timer starts on the first flip.

The leaderboard ranks completed games by highest score, then fewest moves, then shortest time. Records are local to the browser or app storage; this is not a global online leaderboard.

| Rating | Performance |
| :--- | :--- |
| ★★★ | Moves ≤ 1.5 × total pairs |
| ★★☆ | Moves ≤ 2.5 × total pairs |
| ★☆☆ | More than 2.5 × total pairs |

## 📁 Project structure

```text
neon game/
├── index.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── back.webp
    ├── bear.webp
    ├── buffalo.webp
    ├── deer.webp
    ├── eagle.webp
    ├── elephant.webp
    ├── fox.webp
    ├── giraffe.webp
    ├── hippopotamus.webp
    ├── kangaroo.webp
    ├── leopard.webp
    ├── lion.webp
    ├── monkey.webp
    ├── owl.webp
    ├── panda.webp
    ├── peacock.webp
    ├── polar-bear.webp
    ├── rabbit.webp
    ├── rhino.webp
    ├── snow-leopard.webp
    ├── tiger.webp
    ├── wolf.webp
    └── zebra.webp
```

## 🚀 Getting started

### Open in a browser

Extract the project ZIP, keep all files together, and open `index.html` in a modern browser such as Chrome, Edge, or Firefox.

### Run with VS Code

1. Open the project folder in VS Code.
2. Install the Live Server extension if needed.
3. Right-click `index.html` and select **Open with Live Server**.
4. The game will open in your browser.

No npm install, backend server, API key, or database is required for the web game.

## 🌐 Deploy online

The game is a static website and can be hosted on GitHub Pages or Vercel. Upload `index.html`, `style.css`, `script.js`, and the entire `assets` folder. No framework or build command is necessary. For GitHub Pages, configure Pages to publish the root of your chosen branch. For Vercel, use the static site / Other preset and the project root as the site output.

## 📱 Android APK (optional)

The V5 web project does not include a native Android project or Capacitor configuration. To package it as an Android app, install Node.js, Android Studio, and the Android SDK, and set up Capacitor separately.

For a new wrapper, create a `www` folder and copy `index.html`, `style.css`, `script.js`, and `assets/` into it. From the parent project folder, run:

```bash
npm init -y
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli
npx cap init "Neon Wildlife" "com.neonwildlife.game" --web-dir www
npx cap add android
npx cap sync android
npx cap open android
```

After Gradle sync, use Android Studio's Generate APKs option, or run the following in the Android project directory on Windows:

```powershell
.\gradlew.bat assembleDebug
```

The debug APK normally appears at `android/app/build/outputs/apk/debug/app-debug.apk`. Choose your own unique app ID before publishing. For an existing Capacitor project, copy the updated game files into its configured web directory, run `npx cap sync android`, and rebuild the APK. Android packaging has not been verified for this V5 project.

## 🛠️ Troubleshooting

| Problem | Solution |
| :--- | :--- |
| Animal images missing | Check that the folder is named exactly `assets`, not `assest`, and that image filenames match the project structure. |
| Cards not appearing | Use the matching V5 versions of all three code files, then check the browser console (F12). |
| Changes not visible | Save the files and hard-refresh the browser (`Ctrl + F5`). |
| High scores missing | Use the same browser profile and site address. Clearing site data or using private browsing may remove or prevent saved records. |
| No sound | Check the sound toggle and interact with the game to enable browser audio. |

## 🔧 Customization

- **HTML:** Interface, controls, victory dialog, and leaderboard layout.
- **CSS:** Neon colors, background, responsive layout, and animations.
- **JavaScript:** Levels, animal list, scoring, sounds, and game mechanics.
- **Assets:** Replace card artwork while keeping the corresponding WebP filenames.

## 📄 License and credits

No specific software or artwork license has been declared for this project. Add your preferred license and appropriate artwork credits before distributing or publishing it for reuse.

---

**NEON WILDLIFE — Match • Explore • Win**
