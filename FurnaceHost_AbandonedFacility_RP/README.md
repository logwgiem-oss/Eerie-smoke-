# Furnace Host — Abandoned Facility

The special lighting and screen props are separate custom blocks, not replacements for vanilla redstone lamps, sea lanterns, glowstone, or target blocks. Existing vanilla blocks retain their normal textures.

Enable both the Abandoned Facility resource pack and behaviour pack in world settings. Custom blocks include:

- `/give @s facility:flickering_lamp` — animated flicker lamp with changing block light
- `/give @s facility:cyan_flicker_lamp` — cyan animated lamp with changing block light
- `/give @s facility:hazard_glowstone` — hazard block with block light
- `/give @s facility:glitch_terminal` — animated glitch-screen block
- `/give @s facility:fluorescent_fixture`
- `/give @s facility:warning_panel`
- `/give @s facility:cctv_monitor`
- `/give @s facility:containment_sign`

The lamp blocks use a ticking custom component and permutations to change actual light emission, rather than relying only on animated textures. This implementation has not yet been verified inside Minecraft Education; confirm behaviour on the target Education version before relying on the flicker lighting in a world.
