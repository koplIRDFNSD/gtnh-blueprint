# NEXUS — AZURE SINGULARITY: implementation audit

Branch: `nexus-development`
Design: `shell/design.jsx`
Target pack stated by the project owner: GT New Horizons 2.9.0
Catalog currently bundled: BlueprintDump for GTNH 2.9.0-beta-3

## Verified design state

- The current design is a declarative, stateless JSX structure sized 192 × 80 × 192.
- All 16 distinct block references currently declared in `shell/design.jsx` were found in the bundled catalog.
- The six industrial capsule roles and their current casing accents are architectural staging only. A casing block is not a formed GregTech multiblock and does not create a working machine.
- The current file includes floors, balconies, capsule fit-outs, plinths and walkways. It does not yet include a functional power grid, AE2 network, machine controllers, hatches, buses or configured processing lines.

## Catalog audit

The generated catalog contains 6,362 entries (the README's 6,360 count is stale). It includes 513 GregTech variants and 36 Applied Energistics 2 variants.

Relevant verified entries include:
- GregTech MV Machine Casing: `gregtech:gt.blockcasings@2`
- GregTech Assembler Machine Casing: `gregtech:gt.blockcasings2@9`
- GregTech Processor Machine Casing: `gregtech:gt.blockcasings2@6`
- GregTech Chemically Inert Machine Casing: `gregtech:gt.blockcasings8@0`
- GregTech Data Drive Machine Casing: `gregtech:gt.blockcasings2@7`
- GregTech Pump Machine Casing: `gregtech:gt.blockcasings2@10`
- GregTech Cable Casing: `gregtech:gt.blockcasings13@0`
- GregTech Insulated Fluid Pipe Casing: `gregtech:gt.blockcasings13@2`
- GregTech Long Distance Fluid Pipeline Pipe: `gregtech:gt.block.longdistancepipe@0`
- GregTech Long Distance Item Pipeline Pipe: `gregtech:gt.block.longdistancepipe@1`
- AE2 Fluix Block: `appliedenergistics2:tile.BlockFluix@0`
- AE2 Quartz Glass: `appliedenergistics2:tile.BlockQuartzGlass@0`

The catalog does not contain AE2 cable, ME interface, terminal, controller or bus entries. The GregTech entries named Cable Casing and Pipe Casing are casings, not proof of actual cable or pipe network support. The catalog has no GT wire variants or machine hatch entries.

## Why the current exporter cannot produce a complete functional factory

The catalog builder explicitly excludes blocks with TileEntities (except doors), fluids and redstone parts. The schematic writer can serialize ordinary block IDs and metadata, plus its dedicated Forge Multipart and ArchitectureCraft paths. It does not currently have a generic, validated serializer for GregTech machine TileEntities or AE2 network TileEntities.

Consequently, adding guessed registry names or placing casing blocks in the shape of machines would produce a misleading blueprint. Even if a block ID were known, the machine's required NBT, orientation, controller structure, hatch configuration and network state would still need validation in the target GTNH installation.

## Validation still required before calling the project build-ready

1. Generate a fresh BlueprintDump from the exact installed GTNH 2.9.0 instance and compare its version and registry names with the bundled beta-3 catalog.
2. Extend the catalog pipeline deliberately for the required machine, cable, pipe and hatch block families; do not indiscriminately include all TileEntities.
3. Implement and test a typed TileEntity export path for the exact GregTech and AE2 block classes that are actually selected.
4. Verify a small test schematic in-game: one machine, its orientation and NBT, one cable segment, one fluid pipe segment, and one AE2 cable/network component.
5. Only after those tests pass, place production machines and route power, item, fluid and ME networks through the six capsules.
6. Run the headless exporter, record the exact material counts, verify the 255-distinct-block limit, and inspect the resulting hologram in-game.

## Geometry and material accounting

The design's authored curves and ellipsoids are intended to remain within the 192 × 80 × 192 envelope, but this is not a substitute for the headless exporter's coordinate validation. Exact block counts and overwrite-adjusted material quantities must come from `node shell/export.mjs`, not estimates based on JSX operation counts.

No final schematic is certified by this audit. The file is an implementation record, not a claim that the functional machinery or logistics are complete.
