package com.philipxjm.blueprintdump;

import net.minecraftforge.client.ClientCommandHandler;

import cpw.mods.fml.common.FMLCommonHandler;
import cpw.mods.fml.common.Mod;
import cpw.mods.fml.common.event.FMLInitializationEvent;

/**
 * Client-side helper for the GTNH Blueprint tool. Provides commands to dump
 * the block registry and inspect the persistent NBT of a targeted block.
 *
 * <p>
 * Both commands run only when explicitly invoked by the player. No data is
 * sent to a server.
 */
@Mod(
    modid = BlueprintDump.MODID,
    version = Tags.VERSION,
    name = "BlueprintDump",
    acceptedMinecraftVersions = "[1.7.10]",
    acceptableRemoteVersions = "*")
public class BlueprintDump {

    public static final String MODID = "blueprintdump";

    @Mod.EventHandler
    public void init(FMLInitializationEvent event) {
        if (FMLCommonHandler.instance()
            .getSide()
            .isClient()) {
            ClientCommandHandler.instance.registerCommand(new DumpCommand());
            ClientCommandHandler.instance.registerCommand(new NbtDumpCommand());
        }
    }
}
