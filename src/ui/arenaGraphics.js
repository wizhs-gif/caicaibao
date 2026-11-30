/** Original, code-drawn symbols. No external icon font or proprietary game branding. */
export function arenaIcon(name,size=24){
  const geometry={
    attack:'<path d="m8 25 17-17 1-5-5 1L4 21M6 16l10 10M5 27l3-3"/><path d="m13 19 9-9" opacity=".45"/>',
    shield:'<path d="M16 3 27 7v9c0 7-11 13-11 13S5 23 5 16V7Z"/><path d="m16 7 7 3v6c0 4-7 9-7 9s-7-5-7-9v-6Z" opacity=".4"/><path d="M16 10v11m-4-5 4 5 4-5"/>',
    combo:'<path d="m11 4 6 6-6 6-6-6Zm10 12 6 6-6 6-6-6Z"/><path d="M18 6h8v8M6 18v8h8M13 19l6-6"/><path d="M2 16h3m22 0h3" opacity=".4"/>',
    ban:'<path d="m11 3-8 8v10l8 8h10l8-8V11l-8-8Z"/><path d="m9 23 14-14M9 8l15 15M6 12v8m20-8v8"/><path d="m10 4 18 18" opacity=".3"/>',
    check:'<path d="M22 4H9L4 9v14l5 5h14l5-5V12" opacity=".5"/><path d="m9 16 5 5L27 7" stroke-width="2.5"/><path d="M9 25h11M7 8h9" opacity=".3"/>',
    bolt:'<path d="m19 2-14 17h10l-2 11L28 12H17Z"/><path d="m10 16 6-7m3 13 4-5" opacity=".4"/>',
    trophy:'<path d="M10 4h12v10a6 6 0 0 1-12 0ZM10 7H4v5c0 5 6 6 6 6M22 7h6v5c0 5-6 6-6 6M16 20v7M10 28h12"/><path d="m16 7 1.5 3 3.5.5-2.5 2.5.5 3.5-3-1.5-3 1.5.5-3.5-2.5-2.5 3.5-.5Z" fill="currentColor" stroke="none"/>',
    carry:'<path d="m16 3 4 8 9 2-7 6 1 10-7-5-7 5 1-10-7-6 9-2Z"/><path d="m16 9 3 7-3 6-3-6Z" fill="currentColor" opacity=".5"/>',
    tank:'<path d="m16 3 12 6-3 15-9 5-9-5L4 9Z"/><path d="m10 11 6-3 6 3-1 9-5 4-5-4ZM16 9v14" opacity=".6"/>',
    support:'<path d="m16 3 5 8 8 5-8 5-5 8-5-8-8-5 8-5Z"/><path d="M16 10v12M10 16h12" stroke-width="3"/><path d="M7 5 4 8m24-3-3 3M7 27l-3-3m24 3-3-3" opacity=".4"/>',
    assassin:'<path d="m24 3-4 14-9 7-3-3 7-9ZM6 18l8 8M4 29l5-5"/><path d="m18 10 3-2-2 5M5 10l4 1M7 5l2 3M25 22l4 2" opacity=".5"/>',
    play:'<path d="m11 7 15 9-15 9Z"/><path d="M5 5v22" opacity=".35"/>',
    pause:'<path d="M10 6v20M22 6v20" stroke-width="4"/>',
    close:'<path d="m8 8 16 16M8 24 24 8"/><path d="M3 10V3h7m12 26h7v-7" opacity=".35"/>',
    chevron:'<path d="m12 6 10 10-10 10"/><path d="m5 6 10 10L5 26" opacity=".3"/>',
    search:'<circle cx="14" cy="13" r="9"/><path d="m21 20 8 9M8 13a6 6 0 0 1 6-6"/>',
    refresh:'<path d="M27 12A12 12 0 0 0 6 8L3 12m0-8v8h8M5 20a12 12 0 0 0 21 4l3-4m0 8v-8h-8"/>',
  };
  return `<svg class="arena-icon" width="${size}" height="${size}" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="miter" aria-hidden="true">${geometry[name]||geometry.bolt}</svg>`;
}
export function teamCrest(team,size=50){return `<svg class="team-crest ${team}" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" fill="none"><path d="M32 3 58 15v23L32 61 6 38V15Z" fill="currentColor" opacity=".08"/><path d="M32 4 57 16v21L32 59 7 37V16Z" stroke="currentColor" stroke-width="2"/><path d="M32 9 51 19v16L32 52 13 35V19Z" stroke="currentColor" opacity=".35"/>${team==='blue'?'<path d="m17 23 15 7 15-7-5 15-10 9-10-9Zm0-8 15 8 15-8v7l-15 8-15-8Z" fill="currentColor"/><path d="M32 33v10" stroke="#07131c" stroke-width="3"/>':'<path d="m34 14-17 18h13l-6 17 23-24H33Z" fill="currentColor"/><path d="m16 19 4-3m24 31 4-4" stroke="currentColor" stroke-width="3"/>'}<path d="M3 26v9m58-9v9M26 62h12" stroke="currentColor" opacity=".5"/></svg>`;}
export function timerGraphic(){return `<svg class="timer-graphic" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" opacity=".2" stroke-dasharray="1 4"/><path d="M14 23 23 14M77 14l9 9M86 77l-9 9M23 86l-9-9" fill="none" stroke="currentColor" stroke-width="3"/><circle class="timer-progress" cx="50" cy="50" r="38" pathLength="100" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="100"/></svg>`;}
export function stageGraphic(){return `<svg class="stage-graphic" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><pattern id="stage-dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".7" fill="currentColor" opacity=".3"/></pattern></defs><path d="M410 20 730 20 790 80v280l-70 75H360l-70-75V100Z" fill="url(#stage-dots)" stroke="currentColor" opacity=".16"/><g fill="none" stroke="currentColor"><circle cx="565" cy="225" r="175" opacity=".14"/><circle cx="565" cy="225" r="161" stroke-dasharray="2 8" opacity=".35"/><path d="M409 225a156 156 0 0 1 265-112M721 225a156 156 0 0 1-265 112" opacity=".6" stroke-width="2"/><path d="M300 225h45M785 225h-40M565 25v35m0 330v40" opacity=".6"/><ellipse cx="565" cy="430" rx="210" ry="34" opacity=".5"/><ellipse cx="565" cy="430" rx="183" ry="24" opacity=".2"/><path d="m360 430-90 70m190-70-40 70m250-70 55 70m-460-25h510" opacity=".15"/></g></svg>`;}
