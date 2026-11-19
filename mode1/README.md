# BEETLEBACK — Mode 1 / Atmospheric Water Engineering Laboratory

## Start in Visual Studio Code (Windows)
1. Extract the entire ZIP to a normal folder.
2. Open that folder in VS Code (`File > Open Folder`).
3. Open `Terminal > New Terminal`.
4. Run `npm install` (internet required for dependencies).
5. Run `npm run dev`, then open the localhost URL Vite prints.
6. For a production build: `npm run build`. For scientific unit tests: `npm test`.

## Scope
Mode 1 only: fog-interception roof with a wettable SiO₂-inspired bump pattern on a low-wetting PTFE-inspired field, adjustable slope, wind, temperature, RH, fog, rain, solar radiation, collection efficiency, water compartment flow, 3D gutter and pipe, transparent tank, selectable/tracked droplets, time controls, material inspector, stylised beetle comparison, high-density instanced geometry. No humidity-harvesting expansion and no performance graphs.

## Scientific integrity and assumptions
This is a **physics-informed interactive educational simulation**, NOT a CFD solver, calibrated fog-water yield prediction, or experimental validation of a prototype.
- Saturation vapour pressure / dew point: Magnus equation, approximate atmospheric range.
- Fog mass capture: η × fog liquid-water content × projected collection area × wind normal to the surface. Projected-area approximation for a sloped rooftop; does not model detailed 3D flow separation, turbulence, droplet-size spectra or splash.
- Rain: rainfall rate × horizontal projected area × 0.94 interception coefficient. Separate from fog.
- SiO₂/PTFE contact angles and hysteresis: illustrative values; surface state, contamination, roughness and real coating process change results. The Young relation is an ideal smooth-surface equation, not an exact law for patterned textured roofs.
- Droplet motion: approximate gravity/retention threshold; representative agents are visual/microscopic samples, **not individually reconciled** with the globally mass-conserving flow compartments.
- Water balance: conservation of collected fog and rain water in surface, gutter, pipe, tank and overflow. Flow residence times are simplified first-order transfer approximations, not fluid dynamics.
- Temperature and RH coupling: changes to temperature hold vapour pressure fixed and recompute RH. Changes to RH update vapour pressure. Fog can be overridden manually; RH alone cannot prove fog formation. Solar input is displayed as an experimental parameter and not used in a heat balance for Mode 1.
- The nature comparison is a **stylised beetle illustration**, not a verified morphology scan of a specific fog-basking species. Do not present the simplified wettable-bump mechanism as universal to all desert beetles.
- The very high triangle count comes from GPU instancing and LOD-friendly reusable meshes. It is not equivalent to a single 3D sculpted photogrammetry asset.

## Key source files
- `src/main.js` UI, control wiring, render loop
- `src/graphics/World.js` 3D assets, shaders, camera, droplet selection and comparison
- `src/physics/equations.js` scientific equations
- `src/physics/WaterEngine.js` mass balance and flow
- `src/physics/DropletEngine.js` representative droplet agents
- `src/physics/Clock.js` pause and time scaling
- `src/weather/WeatherEngine.js` atmospheric coupling
- `src/data/constants.js` material and parameter assumptions
- `tests/physics.test.js` conservation and equation checks

## Controls
Orbit: left drag. Pan: right drag. Zoom: mouse wheel. Click a droplet to inspect. Check “Follow drop” to track it. “Microscopic inspection” zooms close to the surface. Compare with nature toggles a separate beetle model in the same 3D scene (not a split-screen renderer). Pause keeps the camera interactive.

## Performance
The SiO₂ surface uses 12,544 instanced bump meshes, each 280 triangles, or ~3.5 million *instanced* triangles at maximum geometric detail. Hardware performance varies. Reduce the bump grid and sphere tessellation in `World.js` if your GPU struggles. Fog and rain use points, not a mesh per particle.

### Roof direction correction
The roof rotates by +slope around Z so the negative-X edge is lower and droplets travel toward the left gutter.
