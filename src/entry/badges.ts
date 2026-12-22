// Gilded inlay and line work share a 48-unit grid at both HUD and menu sizes.
const emblems = {
  characters: [
    'M16 14a8 8 0 1 0 16 0 8 8 0 1 0-16 0M8 42q0-15 16-15t16 15z',
    'M24 31l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM5 12l2 4 4 2-4 2-2 4M43 12l-2 4-4 2 4 2 2 4',
  ],
  compass: [
    'M24 3l4 13 12-8-8 12 13 4-13 4 8 12-12-8-4 13-4-13-12 8 8-12-13-4 13-4L8 8l12 8z',
    'M24 3v42M3 24h42M20 24l4-7 4 7-4 7z',
  ],
  map: [
    'M3 10l14-6 14 6 14-6v34l-14 6-14-6-14 6z',
    'M17 4v34m14-28v34M8 34q-1-7 7-8t9-5m-3-7 6 6m0-6-6 6m14 13 6-9m-4 3 3 6',
  ],
  gates: [
    'M6 41h36l-3-5V19a15 15 0 0 0-30 0v17zm9-5V19a9 9 0 0 1 18 0v17z',
    'M24 2l4 5-4 5-4-5zM5 18h11m16 0h11M24 18l2 6 5 2-5 2-2 6-2-6-5-2 5-2zM4 45h40',
  ],
  journal: [
    'M11 6h26v34H11a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z',
    'M12 6v30m-5 4q0-4 4-4h26l-1 8H11q-4 0-4-4zM26 11l2 6 5 3-5 3-2 6-3-6-5-3 5-3zM19 37v9l3-2 3 2v-9',
  ],
  rings: [
    'M7 27a17 17 0 1 0 34 0 17 17 0 1 0-34 0m5 0a12 12 0 1 0 24 0 12 12 0 1 0-24 0',
    'M24 18 13 7l5-5h12l5 5zM13 7h22M20 7l4 11 4-11-4-5zM6 4l4 4m32-4-4 4M3 13l5 1m37-1-5 1',
  ],
  arts: [
    'M5 38l28-28L45 4l-6 12L11 44zM8 8l9 4 22 22-5 5-22-22z',
    'M8 27l13 13m19-13L27 40M6 6l6 6m12-2V3m-4 4h8M12 36l23-23',
  ],
  forms: [
    'M6 9q7 4 18-4 11 8 18 4l-2 22-16 13L8 31z',
    'M24 6v37m-13-25 10 6-8 2zm26 0-10 6 8 2zM17 12l7 6 7-6M20 35h8',
  ],
  camera: [
    'M3 14h10l3-6h16l3 6h10v25H3zM14 26a10 10 0 1 0 20 0 10 10 0 1 0-20 0',
    'M18 26a6 6 0 1 1 6 6M37 19h3M6 10h4',
  ],
  controls: [
    'M10 12h28c8 0 11 27 4 27-4 0-7-8-10-8H16c-3 0-6 8-10 8-7 0-4-27 4-27z',
    'M10 22h9m-4.5-4.5v9m16-3.5h.5m4.5-4h.5M24 12q-1-7 6-7h3',
  ],
  settings: [
    'M20 4h8l2 5 5 2 5-1 4 7-4 4v6l4 4-4 7-5-1-5 2-2 5h-8l-2-5-5-2-5 1-4-7 4-4v-6l-4-4 4-7 5 1 5-2zM16 24a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
    'M22 24l2-2 2 2-2 2z',
  ],
  display: ['M4 4h40v40H4zM8 8h32v32H8z', 'M13 20v-7h7m8 0h7v7m0 8v7h-7m-8 0h-7v-7'],
  back: ['M4 21 22 6v10c14-1 22 7 22 23-7-11-15-11-22-11v9z', ''],
  leave: ['M6 4h24v8h-5V9H11v30h14v-3h5v8H6z', 'M18 24h26L34 14m10 10L34 34'],
}
export type Badge = keyof typeof emblems
export function badge(name: Badge) {
  const [fill, detail] = emblems[name]
  return `<svg class="badge" viewBox="0 0 48 48" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="${fill}" fill="currentColor" fill-opacity=".22" fill-rule="evenodd"/><path d="${detail}" fill="none" stroke-width="2.5"/></svg>`
}
