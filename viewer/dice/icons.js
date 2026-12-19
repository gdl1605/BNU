// Hand-drawn 24-unit symbols. They are decorative; buttons supply visible or ARIA text.
const lines = {
  repair: 'M13 6a5 5 0 0 0-1 5L3 19l2 2 9-8a5 5 0 0 0 7-6l-4 3-3-3 3-4q-2-1-4 3',
  compass: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-3 6-5 2 3-6z',
  bus: 'M5 4q7-3 14 0v15H5zM5 12h14M8 15v1m8-1v1M7 19v3m10-3v3',
  shield: 'M12 2l9 3v6q0 7-9 11-9-4-9-11V5zM8 11l3 3 5-5',
  hand: 'M4 12l5 5L20 6',
  medal: 'M9 10 5 3h4l3 5 3-5h4l-4 7M18 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0',
  sound: 'M4 9h4l5-4v14l-5-4H4z M16 9q3 3 0 6 M19 6q6 6 0 12',
  muted: 'M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6',
  book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  home: 'M3 11L12 3L21 11M5 10v11h5v-7h4v7h5V10',
  close: 'M6 6l12 12M6 18 18 6',
  add: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  zoom: 'M16 16l5 5M6 10h8M10 6v8 M18 10a8 8 0 1 1-16 0a8 8 0 1 1 16 0',
  center: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  star: 'M12 2l3.1 6.4 7 1-5.1 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5.1-5 7-1Z',
  coin: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M9 8l3 4 3-4 M9 12h6M9 15h6M12 12v5',
  ticket: 'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6z M14 6v2m0 3v2m0 3v2',
  bike: 'M9 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M22 16a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5.5 16L9 9h7L12 16H5.5M12 16 8 6H6M18.5 16 15 5h4',
  friends:
    'M11 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M1 20v-1a6.5 6.5 0 0 1 13 0v1M15 5a3.5 3.5 0 1 1 0 7m2 2q5 0 5 6',
  solo: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0',
  flag: 'M5 22V3q4-2 8 0t8 0v11q-4 2-8 0t-8 0',
  pin: 'M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  club: 'M4 10v10h16V10 M3 10L6 4h12l3 6M3 10q3 5 6 0 3 5 6 0 3 5 6 0M10 20v-5h4v5',
  trophy: 'M6 4h12v5c0 10-12 10-12 0V4M6 6H2q0 8 6 7M18 6h4q0 8-6 7M12 16v4M7 21h10',
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',
  copy: 'M9 9h11v12H9ZM5 16H3V3h12v2',
  caps: 'M2 9l10-5 10 5-10 5zM6 12v5q6 4 12 0v-5M22 9v7',
  check: 'M4 12l5 5L20 6',
  rewind: 'M8 5L3 10l5 5M3 10h11q7 0 7 8',
  location:
    'M12 2v4M2 12h4M12 22v-4M22 12h-4M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  share: 'M9 6l3-3 3 3M12 3v11M7 10H4v11h16V10h-3',
  menu: 'M3 5h18M3 12h18M3 19h18',
  link: 'M10 14l4-4M8 12l-3 3a4 4 0 0 0 6 6l4-4M16 12l3-3a4 4 0 0 0-6-6L9 7',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M19 19l-1-1M5 19l1-1M19 5l-1 1',
  badge: 'M18 9a6 6 0 1 1-12 0 6 6 0 1 1 12 0M8 14 6 22l6-3 6 3-2-8',
  bot: 'M5 7h14q2 0 2 2v10H3V9q0-2 2-2M12 3v4M8 12v2M16 12v2M1 12v3M23 12v3',
  backpack: 'M8 6V4q4-3 8 0v2M4 12a8 7 0 1 1 16 0v9H4zM8 21v-7h8v7M9 10h6',
}
export const icon = (name, size = 19) =>
  '<svg class="ico" aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  lines[name] +
  '"/></svg>'
const dots = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
export function die(n = 5, size = 32, ink) {
  const pip = (i) =>
    '<circle cx="' +
    (8 + 8 * (i % 3)) +
    '" cy="' +
    (8 + 8 * Math.floor(i / 3)) +
    '" r="' +
    (n === 1 ? 4 : 2.35) +
    '" fill="' +
    (ink || (n === 1 ? '#d85440' : '#244b40')) +
    '"/>'
  return (
    '<svg class="dice-face" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 32 36" aria-hidden="true"><rect width="32" height="32" rx="7" y="3" fill="#bf8b43"/><rect x="1" y="1" width="30" height="30" rx="7" stroke="#584738" stroke-width="1.4" fill="#fff6d7"/>' +
    dots[n].map(pip).join('') +
    '</svg>'
  )
}
