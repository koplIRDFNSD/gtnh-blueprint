# Iron Citadel — Phase 1 plan

## Fixed design decisions
- Footprint: 128 × 128 blocks (8 × 8 chunks), flat ground.
- Orientation: north at Z=0, south at Z=127, west at X=0, east at X=127.
- Style: hybrid industrial / sci-fi fortress.
- Palette: obsidian, nether brick, iron blocks, black stained glass, blue stained glass, glowstone.
- Interior: mixed-use buildings (open factory halls + enclosed technical rooms).
- Phase 1 schematic height: 16 blocks.

## Phase 1 coordinate plan
All coordinates are local schematic coordinates, inclusive.

| Element | X range | Z range | Notes |
|---|---:|---:|---|
| Outer wall footprint | 2–125 | 2–125 | Three-block wall thickness |
| North wall | 14–113 | 2–4 | North midpoint tower interrupts the run |
| West wall | 2–4 | 14–113 | West midpoint tower interrupts the run |
| East wall | 123–125 | 14–113 | East midpoint tower interrupts the run |
| South wall | 14–51, 76–113 | 123–125 | Gate passage at X=60–67 |
| Corner towers | 2–13 / 114–125 | 2–13 / 114–125 | Four 12×12 towers |
| North midpoint tower | 58–69 | 2–13 | 12×12 |
| West midpoint tower | 2–13 | 58–69 | 12×12 |
| East midpoint tower | 114–125 | 58–69 | 12×12 |
| South gatehouse wings | 52–59, 68–75 | 112–125 | Two 8×14 fortified wings |
| Gate passage | 60–67 | 112–125 | 8-block gate throat; 2-wide iron pedestrian doors with iron-bar sidelights |
| South auxiliary towers | 30–40, 88–98 | 114–124 | Two 11×11 towers |
| Main factory reserve | 45–82 | 45–82 | Keep clear in Phase 1 |
| Central ring road | 40–43 / 84–87 | 40–87 | 4-block circulation ring |
| Main access roads | see design.jsx | see design.jsx | Blue glass inlay |

## Phase 1 construction contents
1. Road axes and central circulation ring.
2. Outer wall with steel reinforcement, observation slits and lower-slab coping.
3. Seven principal watchtowers, gatehouse, two south auxiliary towers, and a closed iron-bar / iron-door gate plane.
4. Blue light markers along the perimeter.
5. Yard lighting poles as temporary infrastructure; remove or relocate where future buildings occupy their positions.
6. Corner markers for the future central factory.

## Safety and verification notes
- The iron doors are unpowered by default; add buttons or another controlled redstone trigger on both sides in-world before using the gate. Keep the gate closed when unattended.\n- This is a structural perimeter and lighting pass, not a certified mob-proof build. The yard is not fully spawn-proof until the in-game light map is checked and every future roof, ledge, stair and interior surface is treated.
- Lower slabs are used for exposed tower and wall caps where practical. Validate the selected block metadata and slab orientation in the 3D viewer.
- Verify all block references in the viewer (magenta blocks indicate an unknown registry reference).
- Before exporting, inspect the schematic in the viewer and then test a Schematica hologram in the GTNH world.
- This phase intentionally does not build the main factory, storage, energy or process buildings.
