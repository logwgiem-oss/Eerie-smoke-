# Put nearby Furnace Hosts into their dormant roaming state.
event entity @e[type=horror:furnace_host,r=64] facility:set_dormant
effect @e[type=horror:furnace_host,r=64] slowness 2 1 true
