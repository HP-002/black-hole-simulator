# Black Hole Simulator

A real-time, interactive black hole simulator written from scratch in **C++17 + OpenGL** — no game engine. Fly a camera around a black hole and watch light bend through curved spacetime.

This is a learning project.

## Tech stack
- **C++17**, built with **CMake** + **Ninja**
- **GLFW** (window/input), **GLEW** (GL loader), **GLM** (math)
- **GLSL** shaders (a compute shader handles the heavy geodesic math)
- Libraries installed via **MSYS2 pacman** (pre-built, MinGW-native)

## Project layout
```
src/core/      reusable plumbing (window, shader, camera, input)
src/render/    turning scene data into pixels
src/physics/   the relativity (CPU reference integrator + constants)
src/app/       wires it all together
assets/        shaders and textures (loaded at runtime)
docs/          physics notes
tests/         math verification
```

## Build & run
With the toolchain installed:
```sh
cmake --preset mingw-debug      # configures (finds GLFW/GLEW/GLM from MSYS2)
cmake --build --preset mingw-debug
./build/mingw-debug/BlackHoleSim.exe
```
An `OpenGL <version>` line on startup means the environment works.

Save one frame of the 3D view and quit:
```sh
./build/mingw-debug/BlackHoleSim.exe --screenshot out.png
```

Tests:
```sh
ctest --test-dir build/mingw-debug --output-on-failure
```

## Controls
| Key | Action |
|---|---|
| 1 / 2 | 3D view / 2D view |
| Up / Down | Grow / shrink the black hole |
| Esc | Quit |

3D view:
| Key | Action |
|---|---|
| W / A / S / D | Fly forward / left / back / right |
| Space / Left Shift | Fly up / down |
| Mouse | Look around |
| ] / [ | Spin the hole faster / slower (negative: against the disk) |
| 0 | Stop the spin |
| E / Q | Raise / lower exposure |
| R | Render scale 1x / 0.5x (faster) |
| P | Pause / resume the disk |

2D view:
| Key | Action |
|---|---|
| W / S | Move the light beam up / down |
| ] / [ | Spin the hole faster / slower (negative: clockwise) |
| 0 | Stop the spin |

## Status
Phase 6: volumetric disk. The disk is a layer of glowing gas instead of a flat
sheet. Each ray collects light and gets dimmed on its way through, using the
path length the moving gas sees. Turbulent clumps leave gaps you can look
through, both edges fade out, and the camera can fly into the gas.

Phase 5: spinning (Kerr) black hole. Rays follow Hamilton's equations in
Kerr–Schild coordinates on the GPU, and are checked against a double-precision
CPU reference. The camera is a zero-angular-momentum observer, which can
work even inside the ergosphere. With spin the shadow turns into a "D",
shifted to one side. The disk's inner edge follows the innermost stable orbit
(3 rs at spin 0, 0.62 rs at spin 0.998). Its temperature follows the
relativistic Novikov–Thorne profile, so spin makes the inner disk much hotter
and brighter: lower the exposure (Q) at high spin. Redshift includes frame
dragging. The window title shows the spin.

The 2D view looks down on the equator of the spinning hole, which turns
counterclockwise for positive spin. The beam comes in from far away with
exact impact parameters and is traced with the same Kerr equations. Light
passing with the spin (below the hole) gets closer before it is captured,
so the band of red rays shifts away from that side. Rings: horizon (orange),
ergosphere (purple) and the photon orbits with (cyan) and against (blue)
the spin.

Phase 4: rendering pipeline. A compute shader traces the rays into an HDR
(RGBA16F) image. Bloom (bright-pass plus a chain of half-size blurs) adds glow,
then an ACES filmic curve maps it to the screen. The window title shows FPS,
render scale and exposure. The disk's gas swirls at the Keplerian rate for each
radius, so the inner edge laps the outer. The physics is written up in
[docs/physics-notes.md](docs/physics-notes.md).

Phase 3: 3D view. One light ray per pixel is bent around the black hole on the
GPU (same integrator as the 2D view) against a procedural star-field skybox.
The camera is an observer hovering in place, so the shadow has the physical
size: sin(a) = (b_crit / r) sqrt(1 - rs / r), with b_crit ≈ 2.6 rs.

An accretion disk (3 to 12 rs) glows with the thin-disk temperature profile.
Its color and brightness include Doppler and gravitational shifts (brightness
~ g^4), so the side moving toward the camera is brighter. Lensing shows the far
side of the disk arching over the shadow.

Phase 2: 2D lensing. A beam of light rays bends around a Schwarzschild black
hole (top-down view). Yellow rays escape, red rays fall in. The blue ring is the
photon sphere (1.5 rs). White rays hit the step limit while orbiting.
