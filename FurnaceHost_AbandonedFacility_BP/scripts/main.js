import {
  CommandPermissionLevel,
  CustomCommandParamType,
  CustomCommandStatus,
  system,
  world
} from "@minecraft/server";

const PHASES = ["dormant", "stalk", "escalate", "hunt", "disappear", "auto"];
const EVENTS = {
  dormant: "facility:set_dormant",
  stalk: "facility:set_stalking",
  escalate: "facility:set_escalation",
  hunt: "facility:set_hunt",
  disappear: "facility:set_disappear"
};
const phaseById = new Map();
const autoStarted = new Map();
const lightCooldown = new Map();

function applyPhase(entity, phase) {
  if (phase === "auto") {
    autoStarted.set(entity.id, system.currentTick);
    phaseById.set(entity.id, "auto");
    entity.triggerEvent(EVENTS.stalk);
    entity.removeEffect("invisibility");
    return;
  }

  phaseById.set(entity.id, phase);
  entity.triggerEvent(EVENTS[phase]);
  if (phase === "disappear") {
    entity.addEffect("invisibility", 5 * 20, { amplifier: 0, showParticles: false });
    entity.addEffect("speed", 5 * 20, { amplifier: 1, showParticles: false });
  } else {
    entity.removeEffect("invisibility");
    if (phase === "dormant") entity.addEffect("slowness", 40, { amplifier: 1, showParticles: false });
    if (phase === "stalk") entity.addEffect("speed", 40, { amplifier: 0, showParticles: false });
    if (phase === "escalate") entity.addEffect("speed", 40, { amplifier: 1, showParticles: false });
    if (phase === "hunt") entity.addEffect("speed", 40, { amplifier: 2, showParticles: false });
  }
}

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
  customCommandRegistry.registerEnum("facility:furnace_host_phase", PHASES);
  customCommandRegistry.registerCommand(
    {
      name: "facility:furnacehost",
      description: "Change the nearby Furnace Host's behaviour phase.",
      permissionLevel: CommandPermissionLevel.GameDirectors,
      mandatoryParameters: [
        { name: "facility:furnace_host_phase", type: CustomCommandParamType.Enum }
      ]
    },
    (origin, phase) => {
      const source = origin.sourceEntity;
      if (!source) {
        return { status: CustomCommandStatus.Failure, message: "Run /furnacehost from in-game chat." };
      }
      if (!PHASES.includes(phase)) {
        return { status: CustomCommandStatus.Failure, message: "Choose dormant, stalk, escalate, hunt, disappear, or auto." };
      }

      system.run(() => {
        const hosts = source.dimension.getEntities({
          type: "horror:furnace_host",
          location: source.location,
          maxDistance: 64
        });
        for (const host of hosts) applyPhase(host, phase);
        source.sendMessage("§6Furnace Host§r: set " + hosts.length + " nearby host(s) to §e" + phase + "§r.");
      });
      return { status: CustomCommandStatus.Success, message: "Furnace Host phase command queued." };
    }
  );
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
  const chance = phase === "hunt" ? 0.72 : phase === "escalate" ? 0.48 : 0.25;
  const p = entity.location, dim = entity.dimension, now = system.currentTick;
  for (let x=-radius; x<=radius; x+=3) for (let y=-1; y<=4; y+=2) for (let z=-radius; z<=radius; z+=3) {
    if (Math.random() > chance) continue;
    const bx=Math.floor(p.x+x), by=Math.floor(p.y+y), bz=Math.floor(p.z+z);
    const key=entity.id+":"+bx+":"+by+":"+bz;
    if ((lightCooldown.get(key)||0)>now) continue;
    try {
      const b=dim.getBlock({x:bx,y:by,z:bz});
      if (!b || !["facility:flickering_lamp","facility:cyan_flicker_lamp","facility:fluorescent_fixture"].includes(b.typeId)) continue;
      b.setPermutation(b.permutation.withState("facility:lit",b.permutation.getState("facility:lit")!==true));
      lightCooldown.set(key,now+30+Math.floor(Math.random()*30));
    } catch {}
  }
}

system.runInterval(() => {
  for (const dimId of ["overworld","nether","the_end"]) {
    let hosts;
    try { hosts=world.getDimension(dimId).getEntities({type:"horror:furnace_host"}); } catch { continue; }
    for (const host of hosts) {
      let phase=phaseById.get(host.id) || "dormant";
      if (phase === "auto") {
        const elapsed=system.currentTick-(autoStarted.get(host.id) ?? system.currentTick);
        const cycle=elapsed%(65*20);
        const next=cycle<20*20?"stalk":cycle<35*20?"escalate":cycle<55*20?"hunt":"disappear";
        const previous=host.__furnaceHostAutoPhase;
        if (previous!==next) {
          host.__furnaceHostAutoPhase=next;
          host.triggerEvent(EVENTS[next]);
          if(next==="disappear") host.addEffect("invisibility",25,{showParticles:false});
          else host.removeEffect("invisibility");
        }
        phase=next;
      }
      disturbLights(host,phase);
    }
  }
  if (lightCooldown.size>1500) {
    const now=system.currentTick;
    for(const [key,until] of lightCooldown) if(until<=now) lightCooldown.delete(key);
  }
},20);
