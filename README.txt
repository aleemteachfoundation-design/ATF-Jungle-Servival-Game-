ATF JUNGLE SURVIVAL — PLAYABLE 3D PROTOTYPE

IMPORTANT — THIS ZIP IS NOT YET A ONE-CLICK, SELF-CONTAINED BUILD
The game source files are included, but the Three.js engine file (three.module.js) could not be bundled because external downloads are unavailable in this build environment. The game will show an import error until that one dependency is added.

PROJECT FILES
- index.html: game screen and menus
- styles.css: mobile layout and touch controls
- game.js: procedural 3D world and gameplay
- manifest.json: installable web app metadata
- sw.js: offline app-shell cache
- assets/: folder for future licensed models, textures and audio

REQUIRED DEPENDENCY
Download the official Three.js r160 module and save it in this same folder as exactly: three.module.js
https://raw.githubusercontent.com/mrdoob/three.js/r160/build/three.module.js
Official site: https://threejs.org/
Keep the MIT license notice included in the downloaded library.

RUN / PUBLISH
1. Add three.module.js to this folder.
2. Upload the complete folder contents to a static HTTPS host (for example GitHub Pages).
3. Do not open index.html using file://. JavaScript modules and service workers require HTTP/HTTPS.
4. Open once online; the service worker can then cache the app shell for later use.

CONTROLS
WASD / arrow keys: walk or drive
E: collect / interact / build / cook
R: enter or exit a nearby vehicle
C: switch active teammate
V: switch first-person / third-person camera
Escape: pause
Touch controls: on-screen directional buttons and action buttons

CURRENT PROTOTYPE FEATURES
- Procedural forest environment and dirt trails
- Four characters; switch active character; teammates follow
- Two SUV-style vehicles at the starting camp
- Three drivable ATV quad bikes with basic arcade off-road movement
- First-person and third-person camera modes
- Collect timber, fruit and vegetables
- Six-stage cabin construction mission
- Basic kitchen meal crafting
- Camper and sports-car-style reward props appear after cabin completion
- Local save/load and service-worker app-shell caching

NOT YET IMPLEMENTED / NOT CLAIMED AS COMPLETE
This is a small playable prototype, not a finished ultra-realistic open-world game. It does not yet include realistic licensed 3D vehicle/character models, advanced ATV suspension/physics, complete walk-in vehicle and camper interiors, functional vehicle joining/towing, ATV loading into the camper, the complete three-level mission storyline, full AI task schedules, all listed crops/recipes/appliances, detailed house construction/interiors, animal simulation, sound, multiplayer, or Android APK packaging. Those systems need separate development, assets and device testing. Hunting/weapon mechanics are not included; future animal gameplay should use non-violent animal care or resource gathering.

TEST STATUS
JavaScript syntax was checked, but this project has not been fully browser/device tested. Test on a staging URL before public release.
