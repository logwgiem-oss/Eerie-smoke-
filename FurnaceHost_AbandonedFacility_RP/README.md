# Furnace Host — Abandoned Facility

Standalone visual pack for Minecraft Bedrock/Education, paired with `FurnaceHost_AbandonedFacility_BP` for the placeable props. The pack includes animated facility lighting and the textures used by the custom props.

## Placeable props
Use these commands in a world with both packs enabled:

- `/give @s facility:warning_panel` — red warning panel
- `/give @s facility:cctv_monitor` — animated interference monitor
- `/give @s facility:fluorescent_fixture` — flickering ceiling fixture
- `/give @s facility:containment_sign` — containment warning sign

The props currently use full-block geometry; the texture is applied to all six faces. This keeps the first version simple and reliable for Bedrock-based Education builds. The CCTV and fluorescent textures animate through the resource-pack flipbook.

## Existing visual overrides
Powered redstone lamps flicker with red warning pulses, sea lanterns pulse cyan, and hazard blocks retain the industrial look. These are resource-pack overrides, not new vanilla block behaviours.

Enable both the Abandoned Facility resource pack and behaviour pack in world settings. Compatibility depends on the Minecraft Education version and device; this pack has not been verified in a live Education world yet.