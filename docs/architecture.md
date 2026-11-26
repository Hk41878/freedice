# Foundation source layout

The existing temporary `src/index.ts` entry and build configuration remain intact. Module directories contain only `.gitkeep` files so Git can preserve them; no public API or behavior is defined.

| Directory | Intended responsibility |
|---|---|
| src/core | Library coordination and lifecycle |
| src/physics | Rapier integration |
| src/rendering | Three.js rendering |
| src/input | Pointer and gesture input |
| src/camera | Camera behavior |
| src/audio | Procedural audio |
| src/ui | Overlay interface |
| src/results | Result detection and presentation coordination |
| src/fallback | Non-3D fallback |
| src/types | Shared TypeScript declarations |
| src/utils | Focused shared utilities |
| demo | Demonstration application, separate from the library |
| tests | Routine automated tests, separate from future expensive extended tests |
| docs | Project and integration documentation |

These are organizational boundaries from Phase 19, not finalized interfaces or implementations.
