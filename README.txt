CAPYBOUND — ANDROID STARTER PROJECT
===================================

This is a playable HTML5 platformer prototype with:
- Touch controls and keyboard controls
- Capybara player character
- Crocodile-style patrol enemies
- Spikes, fruit collectibles, checkpoints-by-respawn
- 99 generated levels across 9 themed worlds
- Level progression and completion screens

OPEN / TEST
-----------
Open www/index.html in a mobile browser, or use a local web server.

BUILD ON TERMUX
---------------
1. Extract this ZIP into ~/Capybound
2. In Termux:
   cd ~/Capybound
   pkg update -y
   pkg install nodejs-lts openjdk-21 -y
   npm install
   npx cap add android
   npx cap sync android

IMPORTANT ANDROID BUILD NOTE
----------------------------
Capacitor Android projects normally need Android SDK + Gradle to compile.
For a phone-only workflow, use GitHub Actions to build the Android APK/AAB
from this project. Do not expect "npx cap add android" alone to produce an APK.

GAMEPLAY
--------
Move with ◀ / ▶ and jump with JUMP. Reach the flag to finish each level.
The level layouts are procedurally generated from 99 level numbers. These are
a playable first-pass campaign, not 99 individually hand-crafted stages.

PUBLISHING
----------
Before Google Play release, add original art/audio, test all levels, provide
a privacy policy if required by your data practices, create store graphics,
and build a signed Android App Bundle (AAB). A parent/guardian must manage
the developer account and publishing if the developer is under 18.
