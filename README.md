# ClydeWorld 0.8.1 • Robert & Rivet

A walkable, fictional Victorian version of downtown Clyde, Texas. The default scene opens on Oak Street at sunset. Robert Clyde is an imagined railroad guide inspired by local tradition. Rivet is his bulldog.

## Run on Windows

From the project root, start a server with Python 3.

```powershell
cd C:\websites\ClydeWorld
python.exe -m http.server 8000 --bind 127.0.0.1
```

Open [downtown](http://127.0.0.1:8000/) in a desktop browser with WebGL 2. Use Ctrl+F5 after installing an update over an older version. The [original demo](http://127.0.0.1:8000/?world=demo) is also available. No npm, CDN, model server or API key is required. Three.js r170 and PointerLockControls are bundled under their [MIT license](vendor/THREE-LICENSE.txt).

## Play

Choose a stop at the bottom of the menu, then select **Explore on foot**. Return to the menu with Esc to jump to another stop. Choose **Robert & Rivet** to bring the pair back to their starting point.

| Control | Action |
| --- | --- |
| W A S D | Walk |
| Shift while moving | Run |
| Mouse | Drag to look, or click the scene once for hands-free mouse look. |
| E near Robert | Start or end the conversation |
| 1, 2, 3, 4 | Ask about the railway, the town name, the pecan, or leave |
| T | Change the light preset |
| Y | Start or stop the automatic day cycle |
| M | Switch spatial sound on or off |
| P | Show or hide the available parcel outlines |
| Esc | Release the mouse and return to the menu |

Try the **Bandstand** stop at night, walk around the pavilion and look east. From **Bulldog**, follow the wall west to see the change in roof height. The two alley openings are opposite each other just north of Jitters. The train makes a continuous eastbound run. Listen near the tracks with sound enabled.

[Reference notes](docs/GEOGRAPHY.md) · [Code guide](docs/ARCHITECTURE.md) · [Build notes](docs/PROJECT_STATE.md)
