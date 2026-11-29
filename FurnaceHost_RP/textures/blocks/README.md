# Required Furnace Host block textures

Place the PNG files in this folder with these exact names:

- `glitch_block.png` — 16×16 neon cyan/magenta glitch.
- `dark_glitch_block.png` — 16×16 dark blue/purple glitch.
- `bright_glitch_block.png` — 16×16 bright cyan/magenta glitch.
- `static_block.png` — 16×16 monochrome static.
- `smoke_marker.png` — fully transparent 16×16 PNG.

The first four are visible block faces. The marker texture must be transparent because the marker block is intended to be invisible. Keep these filenames exactly as written; the resource-pack atlas already references them.

The smoke particle currently uses Minecraft's built-in particle atlas, so a custom `smoke_particles.png` is not required for the first version.
