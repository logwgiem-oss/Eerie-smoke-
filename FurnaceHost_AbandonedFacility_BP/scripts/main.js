import { system, world } from "@minecraft/server";

const VALID = new Set(["dormant", "stalk", "escalate", "hunt", "disappear", "auto"]);
const PHASE_EVENT = {
  dormant: "facility:set_dormant",
  stalk: "facility:set_stalking",
  escalate: "facility:set_escalation",
  hunt: "facility:set_hunt",
  disappear: "facility:set_disappear"
};
const phaseById = new Map();
const flickerCooldown = new Map();
const autoStarted = new Map();

function setPhase(entity, phase) {
  if (phase === "auto") {
    phaseById.set(entity.id, "auto");
    autoStarted.set(entity.id, system.currentTick);
    entity.triggerEvent("facility:set_stalking");
    entity.removeEffect("invisibility");
    return;
  }
  entity.triggerEvent(PHASE_EVENT[phase]);
  phaseById.set(entity.id, phase);
  if (phase === "disappear") {
    entity.addEffect("invisibility", 5 * 20, { amplifier: 0, showParticles: false });
    entity.addEffect("speed", 5 * 20, { amplifier: 1, showParticles: false });
  } else {
    entity.removeEffect("invisibility");
    if (phase === "dormant") entity.addEffect("slowness", 2 * 20, { amplifier: 1, showParticles: false });
    if (phase === "stalk") entity.addEffect("speed", 2 * 20, { amplifier: 0, showParticles: false });
    if (phase === "escalate") entity.addEffect("speed", 2 * 20, { amplifier: 1, showParticles: false });
    if (phase === "hunt") entity.addEffect("speed", 2 * 20, { amplifier: 2, showParticles: false });
  }
}

world.afterEvents.scriptEventReceive.subscribe((ev) => {
  if (ev.id !== "furnace_host:phase") return;
  const phase = (ev.message || "auto").trim().toLowerCase();
  if (!VALID.has(phase)) {
    ev.sourceEntity?.sendMessage("Use: dormant, stalk, escalate, hunt, disappear, auto");
    return;
  }
  const entities = ev.sourceEntity
    ? ev.sourceEntity.dimension.getEntities({ type: "horror:furnace_host", location: ev.sourceEntity.location, maxDistance: 64 })
    : world.getDimension("overworld").getEntities({ type: "horror:furnace_host" });
  for (const entity of entities) setPhase(entity, phase);
  ev.sourceEntity?.sendMessage("Furnace Host: " + phase + " (" + entities.length + " mob(s))");
});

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

function disturbLights(entity, phase) {
  if (phase === "dormant" || phase === "disappear") return;
  const radius = phase === "hunt" ? 12 : phase === "escalate" ? 10 : 7;
  const chance = phase === "hunt" ? 0.85 : phase === "escalate" ? 0.62 : 0.32;
  const p = entity.location, dim = entity.dimension, now = system.currentTick;
  for (let x=-radius; x<=radius; x+=2) for (let y=-2; y<=4; y+=2) for (let z=-radius; z<=radius; z+=2) {
    if (Math.random() > chance) continue;
    const key = entity.id+":"+Math.floor(p.x+x)+":"+Math.floor(p.y+y)+":"+Math.floor(p.z+z);
    if ((flickerCooldown.get(key)||0)>now) continue;
    try {
      const b=dim.getBlock({x:Math.floor(p.x)+x,y:Math.floor(p.y)+y,z:Math.floor(p.z)+z});
      if (!b || !["facility:flickering_lamp","facility:cyan_flicker_lamp","facility:fluorescent_fixture"].includes(b.typeId)) continue;
      const lit=b.permutation.getState("facility:lit")===true;
      b.setPermutation(b.permutation.withState("facility:lit",!lit));
      flickerCooldown.set(key,now+10+Math.floor(Math.random()*18));
    } catch {}
  }
}

system.runInterval(() => {
  for (const dimId of ["overworld","nether","the_end"]) {
    let entities;
    try { entities=world.getDimension(dimId).getEntities({type:"horror:furnace_host"}); } catch { continue; }
    for (const entity of entities) {
      let phase=phaseById.get(entity.id) || "dormant";
      if (phase==="auto") {
        const elapsed=system.currentTick-(autoStarted.get(entity.id)||system.currentTick);
        const next=elapsed<20*20?"stalk":elapsed<35*20?"escalate":elapsed<55*20?"hunt":elapsed<65*20?"disappear":"stalk";
        if (phaseById.get(entity.id)!==next) { phaseById.set(entity.id,next); entity.triggerEvent(PHASE_EVENT[next]); }
        phase=next;
        if (next==="disappear") entity.addEffect("invisibility",25,{showParticles:false});
        else entity.removeEffect("invisibility");
        if (elapsed>=65*20) autoStarted.set(entity.id,system.currentTick);
      }
      disturbLights(entity,phase);
    }
  }
},10);
