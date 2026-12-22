# ClydeWorld v0.8 • Robert & Rivet

This ZIP contains the entire playable web tree. It also overlays the supplied v0.7 files. The update leaves Git metadata, the local import utility, the project license and personal settings alone. Existing game files with matching paths will be replaced. Checkpoint local edits before applying it.

## What's changed

- New original 3D railroad guide and bulldog. Choose Talk to Robert or walk close and press E. Three short scripted conversations work offline.
- Eight arrival points, a sunset opening, gold and teal controls, opt-in sound and a separate link to the early demo.
- Restored 12221, 12162 and 12164. Separated 12224 from 12225, with CALLAHAN facing Oak. The existing dark corner stays at the sidewalk. The west passage is about 4.9 metres wide and the Jitters lane is about 4.7 metres wide.
- New pavilion on 12232 with a working local-time clock, a short footbridge and two framed mural panels to the east. The sky clock is independent of the dial.
- New storefront details, display windows, brass machinery, sky and shadows. Eight nearby lights cast warm pools. String lights and more distant lanterns use simpler glowing geometry.
- Original three mural textures retained. The three supplied photographs used by earlier releases are represented by those existing textures.
- Local Three.js and pointer controls. No external scripts, large source photographs or CAD screenshots are required to play.

## Checks and limits

The release work used all ten supplied update packages, two historical context exports, the earlier utility, and 71 visual references. See GEOGRAPHY.md for the photo log. Archive integrity, local module syntax and references, spawn clearance, both passages, selected building collisions, movement, guide choices, train travel, light selection, time states, audio switching and parcel toggling were checked. The eight downtown views and legacy demo were inspected in Chromium with software WebGL. Controlled frame stepping was used for rendering checks. Run the six structural checks again with `python tests/check_world.py`.

Windows-specific input, the actual speaker mix, GPU frame rate and full-route stability on the target computer still need a local play session. Locations and textures are interpretive. Many secondary buildings are simple shells. There is no live model call, enterable shop, economic system or construction gameplay yet.

## Earlier releases

The first two builds established the walkable test street. The 0.3 builds introduced the map, real shop references and Bulldog artwork. Versions 0.4 through 0.6 added the split-height wall, lighting, train and time controls. Version 0.7 relocated the pavilion to the west, added mural imagery, a small machine, spatial sound and night-sky elements. The 0.8 scene supersedes those earlier geographic implementations and retains the original demo.
