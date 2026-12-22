# Architecture
- src/main.js: scene initialization and animation loop
- src/engine/renderer.js: renderer, camera, lighting
- src/engine/controls.js: pointer lock, movement and collision
- src/world/buildings.js: procedural facades and rooftop machinery; returns building AABBs
- src/world/materials.js: generated masonry textures and material helpers
- src/world/streets.js: road, sidewalks and lamps
- src/effects/steam.js: animated billboard steam
All geometry is in meters. Building fronts face the central road. No build step.
