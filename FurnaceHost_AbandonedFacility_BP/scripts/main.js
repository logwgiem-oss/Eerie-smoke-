import { system, world } from "@minecraft/server";

// The phase controls are Bedrock function commands in functions/furnace_host/.
// This script is retained only for the custom flickering-light block component
// and nearby environmental light disturbances. No /scriptevent command is used.

system.beforeEvents.startup.subscribe((event) => {
  event.blockComponentRegistry.registerCustomComponent("facility:flicker_light", {
    onTick(e) {
      const block = e.block;
      try {
        const lit = block.permutation.getState("facility:lit") === true;
        block.setPermutation(block.permutation.withState("facility:lit", Math.random() < (lit ? 0.28 : 0.82)));
      } catch {}
    }
  });
});

const cooldown = new Map();
function disturbNearbyLights(entity) {
  const radius = 9;
  const p = entity.location, dim = entity.dimension, now = system.currentTick;
  for (let x=-radius; x<=radius; x+=3) for (let y=-1; y<=4; y+=2) for (let z=-radius; z<=radius; z+=3) {
    if (Math.random() > 0.28) continue;
    const key = entity.id+":"+Math.floor(p.x+x)+":"+Math.floor(p.y+y)+":"+Math.floor(p.z+z);
    if ((cooldown.get(key)||0)>now) continue;
    try {
      const b=dim.getBlock({x:Math.floor(p.x+x),y:Math.floor(p.y+y),z:Math.floor(p.z+z)});
      if (!b || !["facility:flickering_lamp","facility:cyan_flicker_lamp","facility:fluorescent_fixture"].includes(b.typeId)) continue;
      const lit=b.permutation.getState("facility:lit")===true;
      b.setPermutation(b.permutation.withState("facility:lit",!lit));
      cooldown.set(key,now+20+Math.floor(Math.random()*30));
    } catch {}
  }
}

system.runInterval(() => {
  for (const dimId of ["overworld","nether","the_end"]) {
    let entities;
    try { entities=world.getDimension(dimId).getEntities({type:"horror:furnace_host"}); } catch { continue; }
    for (const entity of entities) disturbNearbyLights(entity);
  }
  if (cooldown.size > 1200) {
    const now=system.currentTick;
    for (const [key,until] of cooldown) if (until<=now) cooldown.delete(key);
  }
},20);
