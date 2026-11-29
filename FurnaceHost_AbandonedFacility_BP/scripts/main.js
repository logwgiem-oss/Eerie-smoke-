import { system } from "@minecraft/server";

system.beforeEvents.startup.subscribe((event) => {
  event.blockComponentRegistry.registerCustomComponent("facility:flicker_light", {
    onTick(e) {
      const block = e.block;
      try {
        const current = block.permutation.getState("facility:lit") === true;
        // Irregular short outages: the block's actual light-emission level changes,
        // not just its texture. Bedrock updates nearby block lighting from the permutation.
        const next = Math.random() < (current ? 0.28 : 0.82);
        block.setPermutation(block.permutation.withState("facility:lit", next));
      } catch {}
    }
  });
});
