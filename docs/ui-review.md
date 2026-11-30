# UI / Workflow Review

## Findings

### P1 - Draft rerenders drop keyboard focus

`src/main.js:19-20,71-73` - `showDraft()` replaces all of `<main>`. Selecting a tile/filter explicitly restores focus, but confirming a pick/ban and the subsequent AI turn do not. The focused confirmation control is removed, focus falls back to the document, and keyboard/screen-reader users must rediscover their position after every turn. Move focus to a stable draft heading/status after confirmation and restore a logical grid/control target after the AI update; add a DOM-level focus regression test.

### P1 - Battle completion exposes the next action silently

`src/ui/views.js:76-77`, `src/presentation/BattleRenderer.js:104-111` - the battle-complete state changes plain text, replaces a region explicitly marked `aria-live="off"`, and unhides the only next-step button. Assistive technology receives no completion announcement or indication that "查看本局战报" is now available. Add a dedicated polite status region announcing the result and next action; preserve the non-live event stream so combat updates do not become noisy.

### P2 - Open-dialog rerenders remove the focused control

`src/main.js:46-53,70,74` - character details and codex filters replace `dialog.innerHTML` while the dialog remains open. `showModal()` focus placement only runs on the initial open, so the clicked control is removed without a deterministic replacement. Preserve/restore focus to the corresponding filter, search field, or dialog heading after each in-dialog view change, and return focus to the original page opener when the dialog closes.

### P2 - Replay redraws unchanged frames on every animation frame

`src/presentation/ReplayController.js:26-32`, `src/presentation/BattleRenderer.js:25-42` - `flush()` calls `onFrame` on every `requestAnimationFrame`, even when neither the 100 ms tick nor `frameIndex` changed. `render()` then repeats dozens of DOM queries, text assignments, class toggles, and style writes for all 10 units roughly six times per simulation frame. Gate `onFrame` on a changed frame/tick (or cache the last delivered values); keep clock/progress updates on the 10 Hz replay tick.

### P2 - Hash routes are written but cannot be restored

`src/main.js:14,89-91` - each page writes `#/draft`, `#/battle`, or `#/result`, but startup always calls `showLobby()` and there is no `hashchange`/`popstate` handling. Reloading or opening a copied battle/result URL silently returns to the lobby, so the URL advertises state it cannot represent. Either remove the pseudo-route hash or persist enough session state to restore supported routes and redirect unsupported routes explicitly.

## Motion Finding

| Before | After | Why |
| --- | --- | --- |
| `src/presentation/BattleRenderer.js:24,58,100-103` pauses Web Animations, but `setTimeout` cleanup continues and removes floating numbers/danmaku while playback or a modal is paused. | Remove transient nodes from `animation.finished`, or track remaining timer duration and pause/resume cleanup timers with the renderer. | Pause should freeze the complete visible presentation; currently paused effects disappear on wall-clock time. |

Reduced-motion handling otherwise passes review: `styles.css:88` removes CSS animation/transitions and `src/presentation/BattleRenderer.js:13,19-22,98` suppresses Web Animations and danmaku.

## Verification

`node --test tests/replay.test.js tests/integration.test.js` passes all 6 scoped tests. Engine outputs are deeply frozen before replay (`src/systems/BattleEngine.js:534-535`), and the scoped tests confirm speed, pause, skip, event order, BO3 flow, and result immutability. The full suite currently has engine-system failures during the separately owned systems restructure; those are intentionally excluded from this UI report.
