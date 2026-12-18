# One Piece Mock Game

An unofficial 3D browser game prototype inspired by One Piece. Explore Little Garden as Luffy, from the harbor to a grove inhabited by dinosaurs. Wildlife reacts to predators, and encounters use real-time combat.

## Run locally

Clone or download this repository, then run this from its root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://127.0.0.1:8000) in a desktop browser with WebGL. Click the game to capture the mouse. Press Esc to release it.

| Input | Action |
| --- | --- |
| WASD / Shift / Space | Move / sprint / jump |
| R / F | Climb / swing |
| B / H / V | Dinosaur grove / harbor / map |
| Hold left click / Q | Three-hit combo / five-hit barrage |
| Right click / X | Guard / dodge |
| L / middle click | Toggle target lock |
| Tab / P | Change target / pause |
| G / T | Gear 2 / Gear 3 |
| Space + left click | Sky Hammer |
| Z / F + left click | Slingshot Smash / swing into a strike |

## Tech stack

HTML, CSS, and JavaScript with a local copy of Three.js. No package install, build step, or backend. Three.js is distributed under the [MIT License](LICENSE-three.txt).

This is a fan project, not affiliated with or endorsed by the creators or rights holders of One Piece.
