// Original campus mascots. The portrait and board piece share the same drawing.
const shared =
  '<path d="M13 62Q13 47 32 47T51 62" fill="currentColor" stroke="#443a33" stroke-width="2"/><path d="M26 51l6 8 6-8" fill="#fff6d6"/>'
const cheeks =
  '<g fill="#f1866b" opacity=".7"><ellipse cx="16" cy="39" rx="5" ry="2.7"/><ellipse cx="48" cy="39" rx="5" ry="2.7"/></g>'
const eyes =
  '<g fill="#322f31"><ellipse cx="22" cy="32.5" rx="3" ry="4.3"/><ellipse cx="42" cy="32.5" rx="3" ry="4.3"/></g><g fill="#fff"><circle cx="21.4" cy="31" r="1.15"/><circle cx="41.4" cy="31" r="1.15"/></g>'
const faces = [
  '<path d="M9 27L8 8Q8 4 13 6L25 14Q33 12 40 14L52 6Q57 4 56 10L55 27C64 42 51 54 32 54S0 42 9 27Z" fill="#ffae52"/>' +
    '<path d="M13 12l1 10 7-5zM51 12l-1 10-7-5z" fill="#ee7b68" stroke="none"/>' +
    '<path d="M26 15l1 6m5-7v8m6-7-1 6" stroke="#ce7333" stroke-width="3"/>' +
    '<path d="M9 38Q13 30 23 37L32 33L41 37Q51 30 55 38Q52 52 32 52T9 38Z" fill="#fff2cf" stroke="none"/>' +
    eyes +
    cheeks +
    '<path d="M30 36h4l-2 2z" fill="#7f4b39"/><path d="M25 39q3 5 7 0 4 5 7 0M12 36l-8-2m8 6-7 1m47-5 8-2m-8 6 7 1" fill="none" stroke-width="1.6"/>',
  '<path d="M9 33Q9 16 25 11L21 4Q31 4 34 10L40 5L40 11Q55 15 55 32L60 41L53 40Q48 54 32 54T11 40L4 41Z" fill="#4e91cf"/>' +
    '<path d="M12 34Q16 19 32 27Q48 19 52 34Q54 52 32 52T12 34Z" fill="#fcfaea" stroke="none"/>' +
    '<path d="M15 15Q29 21 49 14" stroke="#b0dcec" stroke-width="3" fill="none"/>' +
    eyes +
    cheeks +
    '<path d="M24 39L32 34L40 39L32 44Z" fill="#ffc444" stroke-width="1.6"/><path d="M26 39h12" stroke-width="1.2"/>',
  '<path d="M18 22C5-7 28-5 29 18L35 18C39-8 58-3 46 22Q57 28 55 39Q53 53 32 54T9 39Q7 28 18 22Z" fill="#fffaf1"/>' +
    '<path d="M20 8l4 11M44 8l-4 11" stroke="#f6b2b2" stroke-width="4"/>' +
    '<path d="M8 29Q30 25 53 29" fill="none" stroke="#bb83c2" stroke-width="4"/>' +
    '<path d="M46 26q-7-10-10-1l6 5q10 3 9-8z" fill="#f49ab7"/>' +
    eyes +
    cheeks +
    '<path d="M30 37l2 2 2-2M27 40q5 6 10 0" stroke-width="1.6" fill="none"/>',
  '<circle cx="13" cy="17" r="10" fill="#b47749"/><circle cx="51" cy="17" r="10" fill="#b47749"/>' +
    '<circle cx="13" cy="17" r="5" fill="#f8bc87" stroke="none"/><circle cx="51" cy="17" r="5" fill="#f8bc87" stroke="none"/>' +
    '<path d="M8 32Q8 10 32 10T56 32Q58 54 32 54T8 32Z" fill="#cb8b52"/>' +
    '<ellipse cx="32" cy="42" rx="12" ry="8" fill="#ffe6b5" stroke="none"/>' +
    eyes +
    cheeks +
    '<path d="M28 38Q32 36 36 38Q32 44 28 38Z" fill="#392f2a"/><path d="M32 41v2m-4 1q4 2 8 0" fill="none" stroke-width="1.4"/>' +
    '<path d="M12 22Q13 6 31 6T52 21Q34 16 12 22Z" fill="#469d7a"/><path d="M12 22Q33 15 52 21L56 24Q37 21 12 24Z" fill="#88c985"/>',
]
export function face(skin) {
  return (
    '<g stroke="#463b33" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    shared +
    faces[skin] +
    '</g>'
  )
}
export function avatar(skin, size = 44) {
  return (
    '<svg class="avatar" width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 64 64" aria-hidden="true">' +
    face(skin) +
    '</svg>'
  )
}
