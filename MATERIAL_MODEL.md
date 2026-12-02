# BeetleBack 2.0: material comparison
Run `npm ci`, then `npm run dev`; deploy with `npm run build`. Run `npm test` for numerical checks. Original visual architecture retained. Material selection resets trials; compare equal elapsed times and identical weather.

## Scientific status
This is a sensitivity model, NOT a validated material performance predictor. All exact coating angles and sorbent coefficients are illustrative assumptions, editable in mode1/src/data/constants.js and mode2/src/HumidityEngine.js. Baseline coating angles are inherited. No claim that the literature measured these exact coefficients. Surface preparation, roughness and coating formulation matter. The hydrophilic capture multiplier uses relative Young–Dupré work of adhesion as a proxy, not a measured fog collection law. Drainage times scale with area-weighted contact-angle hysteresis; long-duration fog yield differences may diminish as retained water drains. No evaporation model. The original interception efficiency slider supplies the baseline efficiency before the material proxy.

Mode 2 uses a simplified humidity-dependent isotherm, temperature dependence, relaxation times and sorption heat. During regeneration equilibrium depends on chamber vapour pressure. Activated alumina replaces the proposed calcium chloride because the latter can deliquesce and needs a different containment model. Initial water loading is 0.06 kg/kg for each material; initial inventory contributes to tank yield. The original compressed solar cycle and idealised assisted cooling remain; results are not literal daily outdoor performance. No potable-water certification.

Mode 3 now uses the two shared engines rather than the original arbitrary humidity cap. Area scaling assumes independent identical 9 m² equivalent modules, fixed 28.8 m² plan area, proportional sorbent/collector capacity and identical conditions. The geometry does not resize. This linear approximation cannot predict interactions or an interior optimum without further constraints. The Mode 2 reference area is assumed 9 m² for scaling. No independent validation.

## Background references (qualitative support, not exact coefficient sources)
- https://doi.org/10.1021/acs.langmuir.4c02950 — wetting and hysteresis.
- https://www.nature.com/articles/s41545-021-00117-2 — fog collection depends on surface composition and wettability.
- https://doi.org/10.1002/aesr.202500258 — sorbent performance measurement, isotherms and regeneration.
- https://pubs.rsc.org/en/content/articlehtml/2023/ta/d2ta09552a — differing sorption isotherms.
- https://www.mdpi.com/1996-1073/18/16/4250 — solid adsorbent candidates including activated alumina.

For a defensible material ranking, replace illustrative parameters with comparable coating measurements and sorption isotherms, and compare predictions with independent yield data.
