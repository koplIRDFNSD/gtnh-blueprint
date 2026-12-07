package com.philipxjm.blueprintdump;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

import net.minecraft.block.Block;
import net.minecraft.client.Minecraft;
import net.minecraft.command.CommandBase;
import net.minecraft.command.ICommandSender;
import net.minecraft.nbt.NBTTagCompound;
import net.minecraft.tileentity.TileEntity;
import net.minecraft.util.ChatComponentText;
import net.minecraft.util.EnumChatFormatting;
import net.minecraft.util.MovingObjectPosition;
import net.minecraft.world.World;

import cpw.mods.fml.common.registry.GameData;

/**
 * Writes the persistent NBT of the block currently targeted by the client.
 * Intended for inspecting GTNH machines and multipart blocks such as AE2 cable buses.
 */
public class NbtDumpCommand extends CommandBase {

    @Override
    public String getCommandName() {
        return "blueprintnbt";
    }

    @Override
    public String getCommandUsage(ICommandSender sender) {
        return "/blueprintnbt - save NBT of the block you are looking at";
    }

    @Override
    public int getRequiredPermissionLevel() {
        return 0;
    }

    @Override
    public boolean canCommandSenderUseCommand(ICommandSender sender) {
        return true;
    }

    @Override
    public void processCommand(ICommandSender sender, String[] args) {
        Minecraft mc = Minecraft.getMinecraft();
        World world = mc.theWorld;
        MovingObjectPosition hit = mc.objectMouseOver;

        if (world == null || hit == null
            || hit.typeOfHit != MovingObjectPosition.MovingObjectType.BLOCK) {
            say(sender, EnumChatFormatting.RED + "Look directly at a block first.");
            return;
        }

        int x = hit.blockX;
        int y = hit.blockY;
        int z = hit.blockZ;
        Block block = world.getBlock(x, y, z);
        int meta = world.getBlockMetadata(x, y, z);
        TileEntity tile = world.getTileEntity(x, y, z);

        String registryName;
        try {
            registryName = String.valueOf(GameData.getBlockRegistry().getNameForObject(block));
        } catch (Throwable t) {
            registryName = "unavailable";
        }

        StringBuilder out = new StringBuilder(4096);
        out.append("BLUEPRINT NBT DIAGNOSTIC\n");
        out.append("dimension=").append(world.provider.dimensionId).append('\n');
        out.append("position=").append(x).append(',').append(y).append(',').append(z).append('\n');
        out.append("registry=").append(registryName).append('\n');
        out.append("metadata=").append(meta).append('\n');
        out.append("blockClass=").append(block.getClass().getName()).append('\n');
        out.append("unlocalizedName=").append(block.getUnlocalizedName()).append('\n');

        if (tile == null) {
            out.append("tileEntity=NONE\n");
            out.append("nbt=NONE\n");
        } else {
            out.append("tileEntityClass=").append(tile.getClass().getName()).append('\n');
            try {
                NBTTagCompound tag = new NBTTagCompound();
                tile.writeToNBT(tag);
                out.append("tileEntityNBT=").append(tag.toString()).append('\n');
            } catch (Throwable t) {
                out.append("nbtError=").append(t.getClass().getName()).append(": ")
                    .append(String.valueOf(t.getMessage())).append('\n');
            }
        }

        File file = new File(mc.mcDataDir, "blueprint-nbt-dump.txt");
        try (FileOutputStream stream = new FileOutputStream(file)) {
            stream.write(out.toString().getBytes(StandardCharsets.UTF_8));
            stream.flush();
            say(sender, EnumChatFormatting.GREEN + "NBT diagnostic saved: " + file.getAbsolutePath());
            say(sender, EnumChatFormatting.GRAY + "TileEntity: "
                + (tile == null ? "none" : tile.getClass().getSimpleName()));
        } catch (Exception e) {
            say(sender, EnumChatFormatting.RED + "Could not write diagnostic: " + e);
        }
    }

    private static void say(ICommandSender sender, String message) {
        sender.addChatMessage(new ChatComponentText(message));
    }
}
