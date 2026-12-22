# ClydeWorld 0.8 developer guide

The game uses native ES modules and a local import map. Run the server from the folder containing index.html. Keep the vendor license beside the two bundled Three.js r170 files.

| Module | Responsibility |
| --- | --- |
| src/main.js | Load the geography once, create the scene, select arrival views and run the shared animation loop |
| src/engine/renderer.js | Camera, WebGL renderer, resolution cap and light setup |
| src/engine/controls.js | Pointer lock, drag fallback, input, movement, obstacle checks and conversation state |
| src/characters/guide.js | Articulated guide and dog, short walking route, proximity stop, head turns and idle poses |
| src/characters/stories.js | Local text choices. A future model adapter can supply replies here. |
| src/world/kit.js | Shared shapes, metal finishes, canvas art and instancing of rigid parts by material and region |
| src/world/geographic.js | Ground and track surfaces, footprint extrusion, obstacle boxes and partial parcel overlay |
| src/world/facades.js | Front and rear treatments, decorative steam machinery, window displays and signs |
| src/world/living.js | Murals, pavilion, clock, footbridge and water tower |
| src/world/enrichment.js | Lamps and light pool, benches, planters, trees and festoon lighting |
| src/world/atmosphere.js | Time presets, automatic cycle, moving sky, reflections and camera-centered shadow region |
| src/world/revival.js | Train movement, wheel rotation, connecting rods and smoke |
| src/world/immersion.js | Plaza machinery and opt-in synthesized spatial sound |
| src/effects/steam.js | Rooftop steam particles |
| src/world/buildings.js, materials.js and streets.js | Legacy demo |
| tests/check_world.py | Offline regression checks with the Python standard library |

## Editing buildings

The four corners run NW, NE, SE, SW in local street coordinates. The frontEdge value indexes the starting corner of the public wall, with 0 north, 1 east, 2 south and 3 west. The face helper builds a coordinate frame where +Z faces out and +X is the viewer's right. This matters for signs and the order of the train and pecan murals. Give a new building a unique id. Keep parcelId as a string so multiple sections can share one parcel. The west block of 12218 intentionally has no frontEdge.

World units are metres. The camera has a fixed walking height. Bounding boxes include a small clearance margin. The terrain, curbs, pavilion floor and short bridge are visual surfaces. They do not change eye height. The train is scenery and does not block or damage the player.

Mark a moving subtree with userData.moving before batching the town. The stationary pieces of a rotor can then be batched within its own local frame. All characters and the train remain independent of the town batches.
