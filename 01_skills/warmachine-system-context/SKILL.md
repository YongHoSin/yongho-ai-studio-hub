---
name: warmachine-system-context
description: Stores and applies the WW2 mobile SLG Warmachine (워머신) system design context, including the aircraft carrier (항모) system, Pacific seamless map and city occupation rules, guild festival localization/tech keys and log definitions, and art/data table index inspection context. Use when discussing, planning, writing specs, checking consistency, creating tech keys or log entries, or reviewing design/art/data items for Warmachine (워머신), 항모, 태평양, 연맹 축제, or WWM system planning.
---
# warmachine-system-context

## Summary

Maintain and apply the shared design context, mechanics, UI/localization conventions, and log/data reference rules established for the WW2 mobile SLG project Warmachine (워머신) so specifications, reviews, and text keys stay consistent across turns.

## When to Use

* Plan, review, or write proposals for the aircraft carrier (항모) system, shipyard/dock, 2.5D cabins, unit embarkation, ocean-to-land transition, forced return, or Pacific endgame.
* Design or review Pacific seamless map zones, spawn ports, alliance bases, or city occupation schedules and rules.
* Draft or update UI tech keys (텍스트 키) or server log definitions (`REASON_GUILD_FESTIVAL_*`) for guild festival (연맹 축제) or related features.
* Check prefab, 3D art, or data table (NDT) index references and live-service SLG planning context.

## Steps

1. **Ground in Established System Rules**: Anchor new specs, tables, or reviews in the core mechanics defined for Warmachine:
   * **Home Dock and Shipyard**: Place naval/dock facilities opposite the station near headquarters; allow single concurrent production with shipyard level governing max carrier level; support multi-ship docking for passive/owned buffs while limiting active field deployment to 1 carrier; render build/launch stages and empty dock state when deployed.
   * **2.5D Cabins and Crew**: Support 2.5D cross-section cabin upgrades and character placement for buffs and growth, with matching traits granting bonus XP; keep escort carrier fleet (호위 함대) deferred for later milestones unless requested otherwise.
   * **MP, Durability, and Deployment**: Deduct MP by travel time in the seamless field; deplete durability (floored at 1) if MP runs out while moving; recover MP over time when returned home or via items; enforce minimum troop threshold for departure; separate movement and combat states (no attacking/deploying while moving; no moving while troops are deployed).
   * **Ocean-to-Land and Return**: Convert ground forces to tank/ground units upon reaching land for proxy combat while keeping the carrier fixed and vulnerable at sea; on 0 durability, trigger destruction effects and force return to the alliance base or designated port with distance-based timer (capped) and speed-up item support; count only carrier hull CP toward base CP to avoid rank inflation.
   * **Pacific Map and Endgame**: Use 4 Pacific zones (Central Pacific, North Pacific/Japan, Southeast Asia/Philippines, South Pacific) with spawn priority around alliance bases (5-tile radius) or fallback neutral ports; support naval monsters, island monsters, carrier attacks, and city occupation (1 naval capital on a 2-week/4-week alternating schedule with ground capital such as Berlin, 4 major cities, 8 minor cities with shields broken by carrier aircraft bombardment); support endgame resource tax and weather variables such as typhoons.
2. **Match Naming and Schema Conventions**:
   * Follow `UI_GUILD_FESTIVAL_*` (and `UI_BUTTON_GUILD_*` where already used) key conventions and `{0}`, `{1}` placeholders when writing or updating guild festival text keys.
   * Follow `REASON_GUILD_FESTIVAL_*` enum naming and `p0`–`p8` parameter descriptions when extending guild festival logs.
   * Treat prefab index checks (such as `To_Airfield_01` and `(id:val)` table entries) as row/ID reference verification against NDT data tables rather than file format checks.
3. **Verify Ambiguities and Structure Outputs Clearly**:
   * Surface open edge cases (such as multi-carrier visual rendering, proxy squad wipe behavior, or resource tax caps) and use clear tables or structured spec sections when requested.

## Gotchas

* Do not confuse in-progress/deferred items (such as escort fleets or unconfirmed caps) with finalized launch specs; flag open decisions clearly.
* Keep status labels distinct from action buttons when naming UI keys (for example, state indicators vs. buttons).
* Check exact row indices and key mappings in NDT tables rather than assuming adjacent rows match after art or slot changes.
