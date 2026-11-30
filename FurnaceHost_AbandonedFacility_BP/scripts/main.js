import { system, world } from "@minecraft/server";

const PHASES = new Set(["dormant", "stalk", "escalate", "hunt", "disappear", "auto"]);
const phaseByEntity = new Map();
const lastFlicker = new Map();

function setPhase(entity, phase) {
  phaseByEntity.set(entity.id, phase);
  try {
    entity.addTag("facility_host_active");
    if (phase === "dormant") entity.addEffect("slowness", 80, { amplifier: 3, showParticles: false });
    if (phase === "stalk") entity.addEffect("slowness", 80, { amplifier: 1, showParticles: false });
    if (phase === "escalate") entity.addEffect("speed", 80, { amplifier: 0, showParticles: false });
    if (phase === "hunt") entity.addEffect("speed", 80, { amplifier: 1, showParticles: false });
    if (phase === "disappear") entity.addEffect("invisibility", 60, { amplifier: 0, showParticles: false });
  } catch {}
}

world.afterEvents.scriptEventReceive.subscribe((ev) => {
  if (ev.id !== "furnace_host:phase") return;
  const phase = (ev.message || "auto").trim().toLowerCase();
  if (!PHASES.has(phase)) {
    ev.sourceEntity?.sendMessage("Use: dormant, stalk, escalate, hunt, disappear, auto");
    return;
  }
  const entities = ev.sourceEntity
    ? ev.sourceEntity.dimension.getEntities({ type: "horror:furnace_host", location: ev.sourceEntity.location, maxDistance: 64 })
    : world.getDimension("overworld").getEntities({ type: "horror:furnace_host" });
  for (const entity of entities) {
    setPhase(entity, phase);
    if (phase === "auto") phaseByEntity.delete(entity.id);
  }
  ev.sourceEntity?.sendMessage("Furnace Host phase set to " + phase + " (" + entities.length + " mob(s)).");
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

function disturbNearbyLights(entity, phase) {
  if (phase === "dormant" || phase === "disappear") return;
  const dim = entity.dimension, p = entity.location;
  const radius = phase === "hunt" ? 12 : 8;
  const chance = phase === "hunt" ? 0.72 : phase === "escalate" ? 0.48 : 0.22;
  for (let x = -radius; x <= radius; x += 2) {
    for (let y = -2; y <= 3; y += 2) {
      for (let z = -radius; z <= radius; z += 2) {
        if (Math.random() > chance) continue;
        try {
          const b = dim.getBlock({ x: Math.floor(p.x) + x, y: Math.floor(p.y) + y, z: Math.floor(p.z) + z });
          if (!b) continue;
          const id = b.typeId;
          if (!["facility:flickering_lamp", "facility:cyan_flicker_lamp", "facility:fluorescent_fixture"].includes(id)) continue;
          const now = system.currentTick;
          const key = entity.id + ":" + x + ":" + y + ":" + z;
          if ((lastFlicker.get(key) || 0) > now) continue;
          const current = b.permutation.getState("facility:lit") === true;
          b.setPermutation(b.permutation.withState("facility:lit", !current));
          lastFlicker.set(key, now + 8 + Math.floor(Math.random() * 16));
        } catch {}
      }
    }
  }
}

system.runInterval(() => {
  for (const dimId of ["overworld", "nether", "the_end"]) {
    let entities;
    try { entities = world.getDimension(dimId).getEntities({ type: "horror:furnace_host" }); } catch { continue; }
    for (const entity of entities) {
      let phase = phaseByEntity.get(entity.id) || "stalk";
      if (phase === "auto") phase = "stalk";
      if (phase !== "disappear") disturbNearbyLights(entity, phase);
      if (phase === "stalk" || phase === "escalate" || phase === "hunt") {
        try { entity.removeEffect("invisibility"); } catch {}
      }
    }
  }
}, 20);
