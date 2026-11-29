# Furnace Host — Minecraft Bedrock Add-on

Furnace Host is a Bedrock add-on project with four decorative glitch blocks and an invisible smoke marker block.

## Included source

- Behaviour pack: custom block definitions and a small Script API component.
- Resource pack: block texture atlas mappings and a faint drifting smoke particle effect.
- No portal or entrance mechanic.

## Blocks

| Identifier | Purpose |
|---|---|
| `furnace_host:glitch_block` | Standard neon glitch block |
| `furnace_host:glitch_block_dark` | Dark glitch block |
| `furnace_host:glitch_block_bright` | Bright glitch block |
| `furnace_host:glitch_block_static` | Monochrome static block |
| `furnace_host:faint_smoke_marker` | Invisible solid marker that periodically emits faint smoke |

## Give commands

Run these in a world with cheats enabled:

```mcfunction
/give @s furnace_host:glitch_block
/give @s furnace_host:glitch_block_dark
/give @s furnace_host:glitch_block_bright
/give @s furnace_host:glitch_block_static
/give @s furnace_host:faint_smoke_marker
```

## Texture files still required

Add these PNG files to `FurnaceHost_RP/textures/blocks/`:

- `glitch_block.png`
- `dark_glitch_block.png`
- `bright_glitch_block.png`
- `static_block.png`
- `smoke_marker.png` (fully transparent PNG)

The four visible block textures should be square PNGs (16×16 is the intended classic pixel-art size). The marker texture must be fully transparent. The particle currently uses Minecraft's built-in particle atlas, so `smoke_particles.png` is optional and is not referenced by the effect.

## Installation notes

The repository contains source folders, not an imported `.mcaddon` file. On iPhone, the behaviour and resource pack folders must ultimately be packaged as Bedrock packs or imported using a compatible pack workflow. Enable both packs in the world. The behaviour pack includes a Script API dependency; use a Bedrock version that supports the manifest dependency and block custom components.

## Compatibility and testing

Minimum engine version is set to 1.21.90 to match the Script API 2.0.0 dependency and custom component implementation. This project has not yet been tested in a live Minecraft world. Validate it in the target Bedrock version and check the Content Log if a pack fails to load.
