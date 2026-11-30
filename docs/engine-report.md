# Engine report

## Public modules

- `src/data/characters.js`: exports `characters` and `characterById`. The pool contains the required 16 IDs in portrait order. Definitions and nested configuration are deeply frozen; passive, skill, and ultimate descriptions are embedded.
- `src/data/synergies.js`: exports `synergies` and `getSynergies(ids)`.
- `src/data/counters.js`: exports `counters`.
- `src/data/interactions.js`: exports the frozen interaction definitions used by the engine.
- `src/systems/Random.js`: exports deterministic `createRandom(seed)` and `deriveSeed(seed, ...parts)`.
- `src/systems/DraftSystem.js`: exports `DraftSystem`.
- `src/systems/SeriesSystem.js`: exports `SeriesSystem`.
- `src/systems/BattleEngine.js`: exports `BattleEngine`.

## Contract behavior

`DraftSystem` uses the fixed 14-turn sequence: two bans per team followed by five alternating picks per team. `select(id)` rejects unknown, unavailable, and post-completion selections. `autoTurn()` deterministically scores role coverage, completed synergies, counters, and base combat value.

`SeriesSystem` preserves rosters, derives a new deterministic seed for every attempt, replays draws without advancing the round, swaps first team after decisive unfinished rounds, ends at two wins, and ignores duplicate result objects or IDs. `battleOptions(tactics)` includes teams, seed, tactics, first team, and accumulated series interaction counts.

`BattleEngine` uses 100 ms ticks and never calls `Math.random`. `step()` returns `null` while active and the settled result when the battle ends. `run()` returns `{events, frames, result}`. Frame zero is captured after battle-start synergies and interactions; every later tick has one frame. `shield` is always numeric, skill and ultimate cooldowns in frames/state are seconds, and event ability/combination names are in `data.name`. Damage, healing, and shield events provide `data.amount`.

Battle state is mutable only while simulation is active. Settled events, frames, result, and engine state are deeply frozen. Result IDs include seed, teams, tactics, initiative, tick, winner, and reason so different battle configurations do not collide. All character definitions use generic effect execution and differentiated passives, skills, ultimates, targeting, and charge rules. The pool covers `damage_taken`, `damage_dealt`, `kill`, `low_hp`, `comeback`, `time`, `resource`, `ally_event`, and `combo` charging.

Implemented effects include damage, healing, shields, buffs, debuffs, control, percentage-normalized energy, special resources, taunt, cleanse, damage over time, stealth, and invincibility. Damage applies modifiers, critical hits, shields, HP loss, and one-time death/kill processing in order. Units cannot act after death. Stun blocks actions; silence blocks skills and ultimates; taunt overrides only single-target selection; stealth and invincibility remove illegal enemy targets. Active synergy modifiers are removed when a required participant dies. Interactions support battle/series caps and cooldowns plus battle-start, attack, skill, ultimate, kill, ally-death, low-health, and synergy-activation hooks.

Ultimate release uses role, effect type, team need, enemy vulnerability, comeback state, resources, target count, and match urgency. Fully charged units may hold for a useful window. Casting resets energy and starts a bounded ultimate cooldown, allowing later recharge and repeat casts without same-tick duplicates. Combo charge advances through live coordinated skill use rather than passive time gain.

Engine responsibilities are split into reusable `StatusSystem`, `DamageSystem`, `SkillSystem`, `UltimateSystem`, `InteractionSystem`, `ResultSystem`, and registry-driven `PassiveSystem` modules. `BattleEngine` retains the external UI contract and orchestrates those systems.

## Verification

Tests were expanded for score-based ultimate holds, cooldown/recharge, normalized energy, recurring combo charge, all nine charge routes, modular systems, passive registry coverage, interaction hooks, AoE taunt behavior, effective-stat targeting, absolute-HP ally targeting, and event-driven result stories.

The last executed battle test run completed 22 of 23 tests. The remaining failure was a resource-ultimate fixture that filled the energy meter without filling the required special resource; the fixture was corrected afterward. Per the user's instruction to leave final checks to them, that final adjustment and the complete suite have not been rerun.

## Explicit exclusions

Revive and summon effect handlers are not implemented and no launch character config uses them. Replay pause/speed behavior and UI rendering are owned outside this engine package.
