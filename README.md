# BeetleBack — Original Mode 1 + Independent Mode 2

Run `npm install` and `npm run dev` from this directory, then open the URL Vite prints.

Mode 1 is copied byte-for-byte from `BeetleBack-Mode1-Nature-Beetle-Animated.zip` and lives under `mode1/`. The switcher does not modify its scripts, CSS, or physics. Mode 2 lives separately under `mode2/`. Each mode stays mounted when switching, preserving its in-memory state.

Mode 2 is an illustrative thermodynamic simulation, not an experimentally calibrated water-harvesting device. Condensate visuals depend on the model's calculated water quantities.


Mode 1 iframe fix: mode1/index.html uses ./src/main.js, not /src/main.js. This keeps Vite resolving the original Mode 1 module from the mode1 directory.
