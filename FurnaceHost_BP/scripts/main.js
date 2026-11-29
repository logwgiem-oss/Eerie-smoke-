import { system } from "@minecraft/server";

system.beforeEvents.startup.subscribe((event) => {
  event.blockComponentRegistry.registerCustomComponent(
    "furnace_host:smoke_emitter",
    {
      onTick(blockEvent) {
        const block = blockEvent.block;
        const p = block.location;
        try {
          block.dimension.spawnParticle("furnace_host:faint_smoke", {
            x: p.x + 0.5,
            y: p.y + 0.65,
            z: p.z + 0.5
          });
        } catch {
          // A particle may not spawn while its chunk is unloading.
        }
      }
    }
  );
});