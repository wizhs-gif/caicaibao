# Engine review

Scope: pure game implementation in `src/data`, `src/systems`, and `src/ai`, checked against the original V1 specification and `docs/engine-brief.md`. This report omits fixes already in progress for ultimate timing/recharge, normalized energy grants, combo charging, passive and interaction hooks, AoE taunt selection, result stories, and system extraction.

## Important findings

### 1. DOT cadence over-applies damage and death side effects are not simultaneous

`src/systems/BattleEngine.js:402-424` drives DOT from the global tick modulus and also applies it whenever `remainingTicks <= 2`. A four-second DOT with a ten-tick interval, applied at tick 3, dealt damage at ticks `10, 20, 30, 40, 42, 43`: six ticks instead of four. The last condition fires on both final ticks. Because each hit calls `applyDamage` immediately (`BattleEngine.js:407-410`) and death processing runs inside `applyDamage` (`BattleEngine.js:203`), same-phase fatal DOTs also execute death, interaction, and synergy side effects in team iteration order. Adding `on_ally_death` effects can therefore modify later DOT victims before their nominally simultaneous hit resolves.

Remediation: store a per-status `nextTriggerTick` relative to application time and advance it by `intervalTicks` after exactly one proc. For each tick, collect all due DOT hits from a start-of-phase snapshot, apply shield/HP changes in stable order without dispatching deaths, then process all newly dead characters and their hooks in a second stable pass. Add a cadence test for an off-grid application and a multi-unit simultaneous-DOT test whose death hooks cannot change peer damage.

### 2. Reusable skill and ultimate entry points do not enforce execution guards

`src/systems/BattleEngine.js:303-318` executes a skill without checking `isAlive`, silence, stun, or the existing cooldown. `BattleEngine.js:321-336` similarly executes an ultimate without checking life, control state, charge, or recast cooldown. Those checks currently exist only in the caller at `BattleEngine.js:358-370`, so direct use of the reusable boundary bypasses the rules required by the specification's unified skill executor. A targeted call let a silenced actor with five seconds of cooldown cast and reset its cooldown; another let a dead, uncharged, silenced actor cast an ultimate and deal damage. Calling the dead healer path can also crash because `TargetAI.js:19` returns `[undefined]` for an empty ally set and `performSkill` then dereferences it at `BattleEngine.js:307`.

Remediation: make the extracted `SkillSystem.performSkill` and `UltimateSystem.performUltimate` authoritative guarded operations returning a rejected result without mutation. Validate alive, blockers, silence, cooldown/charge, target legality, and recast cooldown inside those functions; have `BattleEngine.act` call the same guarded API. Make every target strategy return `[]` for an empty candidate set. Tests should invoke the system functions directly for dead, controlled, silenced, cooling-down, uncharged, and targetless actors.

### 3. Retaliation can create actions by a dead caster later in the same tick

`src/systems/BattleEngine.js:250-295` continues the target loop and later effects after `applyDamage` returns, even when retaliation at `BattleEngine.js:204-205` killed the actor. With deterministic retaliation, Nova emitted `character_death` and `kill`, then emitted another `damage` event against the second AoE target with dead `blue_nova` as actor. Bin likewise died to Kai's retaliation and then emitted the skill's stun `control` event. The existing no-post-death test only checks events at a greater tick, so both violations pass.

Remediation: define one action-resolution rule and enforce it consistently. The least order-biased approach is to snapshot primary action targets, resolve the skill atomically, queue reactions such as retaliation until primary effects finish, and then resolve queued reactions/deaths in stable order. A simpler stop-on-death rule is valid if explicitly chosen, but makes AoE results depend on target order. Add an action sequence or `actionId` to internal resolution and assert that no new primary effect from an actor appears after its death event; cover both a multi-target damage skill and a damage-then-control skill.

### 4. Autonomous action selection ignores skill conditions and most tactic semantics

`src/ai/CombatAI.js:1-4` only computes action interval. `src/systems/BattleEngine.js:358-370` always chooses ready ultimate, else any off-cooldown skill, else an attack. There is no skill-value or release-condition decision even though the specification requires checking release conditions and asks combat AI to consider HP, available skills, statuses, synergies, and tactics. In a targeted full-health `Lily` turn, the engine emitted `skill_cast`, produced no healing, and consumed the full six-second cooldown. Defensive and balanced/offensive tactics mostly affect fallback enemy selection in `src/ai/TargetAI.js:42-44`; they cannot make defensive AI preserve a heal/shield for need or prioritize protecting a core.

Remediation: add a data-driven `conditions`/action-score layer and a `chooseAction` function. Healing and cleanse skills should require missing HP or a removable status; shields and defensive buffs should score team danger and current coverage; offensive skills should score legal target value. Apply tactic weights to these action scores, not only normal-attack target choice, and fall back to an attack when a ready skill has no useful effect. Cover a full-health healer hold, cleanse with no debuff, defensive low-core response, and offensive focus case.

### 5. Cleanse does not actually release a unit from taunt targeting

`src/systems/BattleEngine.js:287-288` removes the target's negative `taunted` status, but `src/ai/TargetAI.js:27-28` independently forces every actor to target any enemy carrying the positive `taunt` stance. A probe removed all statuses from the cleansed actor and its next normal target was still the taunter. This makes cleanse ineffective against taunt and duplicates two conflicting models: target-specific compulsion through `sourceId` and a global taunt aura. In addition, status refresh at `BattleEngine.js:128-134` does not replace `sourceId`, so a second taunter cannot become the source of an existing taunted status.

Remediation: use one target-specific model for single-target overrides. Consult only the actor's active `taunted` status, validate its current `sourceId`, and let cleanse remove it. When refreshing taunt, update `sourceId` along with duration. Keep the separate AoE rule already being fixed: taunt must not collapse `all_enemies`. Add tests for cleanse releasing taunt and a second taunter replacing the first source.

## Scope distinction

Revive and summon handlers remain explicitly deferred by the implementation brief and are not findings. Additional character content, more interaction definitions, and richer commentary are optional extensions once the required event hooks and event-derived result story are complete.
