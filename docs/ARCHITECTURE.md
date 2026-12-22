# Architecture
ES modules, Three.js pinned to 0.170.0 via import map. Coordinates: Y up, meters approximately. `src/main.js` orchestrates renderer, controls and world. Buildings return collision AABBs. Future GLB assets belong in assets/models. Keep geometry creation separate from input and rendering.
