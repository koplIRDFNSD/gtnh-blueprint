# NEXUS — GTNH mod integration research (phase 1)

Target: GT New Horizons 2.9.0, Minecraft 1.7.10.
Purpose: identify the actual block / TileEntity / multipart serialization needed for a navigable, technically credible NEXUS schematic.

## 1. Target mod versions

The GTNH 2.9.0 modpack README currently lists:
- GT5-Unofficial 5.09.54.265
- Applied-Energistics-2-Unofficial rv3-beta-1095-GTNH
- ArchitectureCraft 1.12.19
- ForgeMultipart 1.7.18
- Chisel 2.17.34-GTNH
- Catwalks-2 2.4.2-GTNH
- BuildCraft 7.1.65

Use the exact user's installed BlueprintDump / mod list as final authority where it differs from repository master.

## 2. GregTech: real machines, pipes and cables

Source repositories inspected:
- https://github.com/GTNewHorizons/GT5-Unofficial
- src/main/java/gregtech/common/blocks/BlockMachines.java
- src/main/java/gregtech/api/metatileentity/BaseMetaTileEntity.java
- src/main/java/gregtech/api/metatileentity/implementations/MTECable.java
- src/main/java/gregtech/api/metatileentity/implementations/MTEFluidPipe.java

Findings:
- gregtech:gt.blockmachines is a generic machine block. The visible machine identity is not represented by an ordinary block metadata variant alone.
- BlockMachines.createNewTileEntity(world, meta) delegates to createTileEntity; its block logic reads the placed GregTech TileEntity to obtain the MetaTileEntity.
- BlockMachines.getDamageValue(...) returns IGregTechTileEntity.getMetaTileID(). Item damage / machine ID and raw world block metadata must not be conflated.
- BaseMetaTileEntity.writeToNBT persists machine identity (mID), facing, stored energy/steam, covers, common state and machine-specific state via saveMetaTileNBT. Its read path restores the ID and recreates the MetaTileEntity.
- Actual GT cables and fluid pipes are MetaPipeEntity / MetaTileEntity implementations (MTECable, MTEFluidPipe), not casing blocks. Their connectivity and behavior are implemented in code and their TileEntity data is required.
- A valid GregTech machine placement needs the correct registry block, block metadata, TileEntity NBT (including correct mID), orientation/facing and machine-specific data. A casing block is not a machine.

## 3. Applied Energistics 2: cable buses and parts

Source repository inspected:
- https://github.com/GTNewHorizons/Applied-Energistics-2-Unofficial
- src/main/java/appeng/tile/networking/TileCableBus.java
- src/main/java/appeng/parts/CableBusContainer.java
- src/main/java/appeng/parts/networking/PartCable.java and related cable part classes exist in the source tree.

Findings:
- The GTNH 2.9.0 pack manifest points to Applied-Energistics-2-Unofficial (not the separate newer Applied-Energistics-2-NH rewrite).
- AE2 cable, smart cable, dense cable, interfaces, import/export buses and other parts can share the appliedenergistics2:tile.BlockCableBus host block.
- TileCableBus delegates world NBT read/write to its CableBusContainer.
- CableBusContainer.writeToNBT stores each part's item stack and part-specific NBT in side-indexed def:<side> and extra:<side> tags, as well as facade state. readFromNBT reconstructs the parts from those records.
- Writing only BlockCableBus plus metadata produces an empty host, not the intended cable / interface / bus. A correct schematic needs the host TileEntity and all part definitions plus each part's NBT.
- An AE2 network is not made functional merely by visually placing cables. The loaded world must rebuild valid grid nodes and connections; this must be verified in-game.

## 4. ForgeMultipart

Source repository inspected:
- https://github.com/GTNewHorizons/ForgeMultipart
- src/main/scala/codechicken/multipart/TileMultipart.java

Findings:
- ForgeMultipart stores multiple parts in one block space.
- TileMultipart.writeToNBT writes a parts list; each part record contains its registered part type (id) and its own serialized data (part.save(...)).
- Reconstructing the composite tile requires resolving each part type and loading its state. A generic full cube block record cannot represent this.
- This is separate from AE2's own TileCableBus / CableBusContainer serialization path. Do not treat every multipart-looking block as the same format.

## 5. ArchitectureCraft and Chisel

Source repositories inspected:
- https://github.com/GTNewHorizons/ArchitectureCraft
- src/main/java/gcewing/architecture/common/block/BlockShape.java
- src/main/java/gcewing/architecture/common/tile/TileShape.java
- https://github.com/GTNewHorizons/Chisel

Findings:
- ArchitectureCraft shape blocks use a TileEntity. TileShape.writeToNBT stores shape ID, base material, optional secondary material, disabled connections and offset data.
- The existing Blueprint library already has a dedicated ArchitectureCraft shape representation and NBT writer (core/architecture.js, core/architecture-nbt.js). This is the best-supported path for custom slopes, arches, windows, banisters and architectural detailing.
- Chisel is a decorative block family; its ordinary metadata variants are useful for a lower-cost palette. It is not a substitute for GT machine or AE2 network serialization.

## 6. Consequences for the Blueprint exporter

The current Blueprint project:
- Has a setTile(x,y,z,block,tile) primitive in library/src/core/schematic.js.
- Has dedicated serialization for ArchitectureCraft shapes and ForgeMultipart microblocks.
- Does not yet have a validated typed serializer for GregTech MetaTileEntities or AE2 CableBusContainer parts.
- The existing catalog builder omits most TileEntity blocks; the BlueprintDump inventory alone does not capture a usable machine's NBT.

Required implementation work before claiming functional machinery:
1. Extend BlueprintDump to capture a selected block's registry, raw metadata, item/meta-tile identity, TileEntity class and full NBT. The experimental /blueprintnbt command only does the generic first pass; verify it against representative blocks.
2. Add typed GregTech serializers / constructors for selected machines, hatches, cables and fluid pipes. Do not blindly paste player ownership, stored energy, inventories, covers or machine runtime state from a live source tile.
3. Add an AE2 cable-bus serializer that preserves host block, part item definitions, part NBT, side placement and facades. Then test network reconstruction after chunk load.
4. Keep ForgeMultipart's parts list path separate from AE2's cable bus.
5. Build small test schematics for one GT machine, one GT cable, one GT fluid pipe, one AE2 cable, one AE2 interface/bus and one ArchitectureCraft shape; load each in a disposable Creative world and verify orientation, interaction and network behavior.
6. Only then populate NEXUS production rooms with real machine and network blocks.

## 7. Architectural implications for NEXUS

- Corridors, stairs, catwalks and service walkways should use actual passable geometry, not shell fill. Catwalks-2, vanilla stairs/slabs/ladders, and ArchitectureCraft banisters/arches are candidates after registry/shape validation.
- Use one economical transparent layer or open structural ribs for the reactor sphere; avoid repeated glass shells.
- Keep service routes accessible: main spine from the core, branches to each industrial capsule, vertical stair/elevator shafts, and maintenance access to cable / pipe trunks.
- Separate visual cable/pipe dressing from confirmed functional GT/AE2 networks in both code and documentation.
- Use the exact block registry + metadata + typed NBT required by each mod; never infer functionality from a casing texture or block name.

## Status

Phase 1 source inspection is complete for the core serialization paths above. This is not yet a completed implementation and does not certify that the current NEXUS schematic contains working machines or ME networks. The next engineering milestone is a small, isolated serialization test set, followed by exporter support.
