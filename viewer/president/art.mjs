const icons={
 eye:'M2 12Q12-3 22 12 12 27 2 12Z M15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0',
 person:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-3q0-5 8-5t8 5v3Z',
 walk:'M14 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M6 13l1-4 5-1 3 4h4M12 8l-2 6 4 3v5m-4-8-2 5-4 3',
 press:'M3 5h14v14a2 2 0 0 0 4 0V8h-4M3 5v14a2 2 0 0 0 2 2h14M6 9h8M6 13h3m3 0h2M6 17h8',
 medal:'M4 3h5l3 6-4 2ZM20 3h-5l-3 6 4 2ZM18 15a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 13v4m-2-2h4',
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5M19 5l-1.5 1.5M5 19 6.5 17.5M19 19l-1.5-1.5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 moon:'M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z M18 3v6m-3-3h6',
 sunset:'M2 17h20M6 20h12M6 17a6 6 0 0 1 12 0M12 4v3M4 8l2 2M20 8l-2 2',
 camera:'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 school:'M2 9h20L12 3z M5 12v6m5-6v6m4-6v6m5-6v6M3 21h18',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
 flask:'M9 3h6m-5 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
 cap:'m2 9 10-5 10 5-10 5ZM6 12v5q6 4 12 0v-5m4-3v7',
 bed:'M2 5v15m20 0v-7q0-2-2-2h-9v5m-9 0h20M8.7 11.3a2.1 2.1 0 1 1-4.2 0 2.1 2.1 0 1 1 4.2 0',
 food:'M4 3v5q0 4 3 4t3-4V3M7 3v18M20 21V3q-6 2-5 11h5',
 flower:'M12 3Q4 10 12 17 20 10 12 3ZM7 11 2 9q0 10 10 11 10-1 10-11l-5 2',
 flag:'M5 22V4Q9 1 13 4t7 0v11q-3 3-7 0t-8 0',
 ball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M5 5l14 14M5 19 19 5M2 13q9 0 9 9M13 2q0 9 9 9',
 gear:'M10 2h4l.8 2.8 1.6.9 2.9-.7 2 3.5-2.1 2.1v2.8l2.1 2.1-2 3.5-2.9-.7-1.6.9L14 22h-4l-.8-2.8-1.6-.9-2.9.7-2-3.5 2.1-2.1v-2.8L2.7 8.5l2-3.5 2.9.7 1.6-.9z M15.3 12a3.3 3.3 0 1 1-6.6 0 3.3 3.3 0 1 1 6.6 0',
 sound:'M11 4 6 9H3v6h3l5 5z M15 8q4 4 0 8m3-11q7 7 0 14',
 mute:'M11 4 6 9H3v6h3l5 5z M16 10l5 5m0-5-5 5',
 expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
 close:'M6 6l12 12M6 18 18 6',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',
 reset:'M19.5 12a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M12 2v5m0 10v5M2 12h5m10 0h5M13 12a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 turn:'M3.5 12q0-5 8.5-5t9 5-9 5H5m3-3-4 3 4 3M12 3v9',
 labels:'m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 flat:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
 build:'M14 3q-4-1-8 2l4 4-8 9 4 4 8-9 2 2 5-5-2-2-2 1-3-3z',
 wallet:'M20 8V5q0-2-2-2L5 6Q3 6 3 8v10q0 2 2 2h15V8H4m17 4h-5v4h5z',
 chart:'M4 20V10h4v10M10 20V4h4v16m2 0V13h4v7M2 20h20',
 history:'M4 12a8.5 8.5 0 1 1 2 6M4 6v6h5m3-5v6l3 2',
 arrow:'M5 12h14m-6-6 6 6-6 6',chev:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
 check:'m4 12 5 5L20 6',
 next:'m5 5 7 7-7 7m8-14 7 7-7 7',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 trophy:'M7 3h10v6q0 6-5 6t-5-6ZM7 5H3q0 6 5 6m9-6h4q0 6-5 6m-4 4v5m-5 1h10',
 smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 6 8 0M9 9v1m6-1v1',
 users:'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 20q1-6 8-6t8 6m-1-15q4 3 0 6m1 3q3 1 3 5',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.3',
 undo:'M5 10h10a6 6 0 0 1 0 12h-4M9 4l-6 6 6 6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M8 3v4m8-4v4M3 10h18M8 15h2m4 0h2',
 save:'M3 4h14l4 4v12H3z M8 4v6h8V4M8 20v-6h8v6',
 leaf:'M5 16Q0 3 21 3q0 19-13 15M3 21 15 9',
 up:'m5 14 7-7 7 7m-14 5 7-7 7 7'
}
export const icon=(name,n=20)=>'<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[name]+'"/></svg>'
export const crest=`<svg class="crest" viewBox="0 0 58 64" aria-hidden="true">
<path fill="#16524d" stroke="#ac8037" d="M2 7Q14 7 29 1Q44 7 56 7V33Q55 52 29 63Q3 52 2 33Z"/>
<path fill="none" stroke="#ffdc82" stroke-width="1.5" d="M6 11 29 5 52 11V32Q51 49 29 58Q7 49 6 32Z"/>
<g fill="#ffe5a0"><path d="m29 9 1 3 3 .1-2.5 2 .9 3-2.4-1.6-2.4 1.6.9-3-2.5-2 3-.1zM11 25l18-8 18 8ZM14 27h30v2H14zM16 30h4v10h-4zm8 0h3v11h-3zm7 0h3v11h-3zm7 0h4v10h-4zM11 40q12 0 18 5 6-5 18-5l-2 3q-10 0-16 6-6-6-16-6z"/></g>
<path d="M17 46q6 1 12 6 6-5 12-6" fill="none" stroke="#ffe5a0" stroke-width="1.6"/></svg>`
const tokens={
 money:'<g stroke="#a87225" stroke-width="1.7"><path fill="#e6a135" d="M5 16v16c0 8 27 8 27 0V16z"/><path fill="none" d="M5 22c0 7 27 7 27 0M5 27c0 7 27 7 27 0"/><ellipse cx="18" cy="16" rx="13" ry="6" fill="#ffdd73"/><circle cx="29" cy="27" r="13" fill="#ffc144"/><circle cx="29" cy="27" r="10" fill="#ffdd6f" stroke="#ffeaa3"/><path d="M24 21l5 6 5-6m-10 6h10m-10 4h10m-5-4v8" stroke-width="2.6" fill="none"/></g>',
 cap:'<g stroke="#255588" stroke-width="1.7"><path d="M11 20v14q13 8 25 0V20" fill="#437dc8"/><path d="m2 17 22-10 22 10-22 11Z" fill="#659fed"/><path d="m24 17 17 4v10" fill="none" stroke="#fecc52" stroke-width="2.8"/><path d="M38 36l2-7h2l2 7z" fill="#ffd553" stroke="#d49232"/></g>',
 smile:'<circle cx="24" cy="25" r="19" fill="#69c88c" stroke="#368c65" stroke-width="1.8"/><path stroke="#bcf3ae" fill="none" stroke-width="3" d="M10 20q3-9 12-10"/><path d="M17 20v3m14-3v3m-15 5q8 11 16 0" stroke="#1d674f" stroke-width="3.2" fill="none"/><path d="M10 27h3m22 0h3" stroke="#faab73" stroke-width="3"/>',
 trophy:'<g stroke="#ac6c26" stroke-width="1.7"><path d="M14 13H4q0 13 13 13m18-13h9q0 13-13 13" fill="none" stroke="#d59831" stroke-width="4"/><path fill="#eaae38" d="M26 28h-4l-1 9h-5v4h16v-4h-5z"/><path fill="#ffcb55" d="M11 8h26q-1 22-13 22T11 8Z"/><path fill="#9b6130" d="M14 40h20v4H14z"/><path fill="#fff0a3" stroke="none" d="m24 11 2 5 6 .3-4.6 3.6 1.4 5-4.8-2.7-4.8 2.7 1.4-5-4.6-3.6 6-.3Z"/></g>',
 fall:'<path fill="#efac36" stroke="#da8321" stroke-width="1.2" d="m24 42-4-8Q-2 34 4 20l6 1-1-7 7 3 1-11 7 4 6-5 2 9 7-3-1 8 6-2q-1 13-16 17z"/><path fill="none" stroke="#a9601b" stroke-width="2" d="m24 45-1-30m0 16 12-10M23 31 12 23"/>',
 spring:'<g fill="#fcaaae" stroke="#ffc7c5" stroke-width="2">'+Array.from({length:5},(_,i)=>'<ellipse cx="24" cy="13" rx="8" ry="11" transform="rotate('+i*72+' 24 24)"/>').join('')+'<circle fill="#ffd45e" stroke="none" cx="24" cy="24" r="7"/></g>'
}
export const token=k=>'<svg aria-hidden="true" class="token" viewBox="0 0 48 48" stroke-linejoin="round" stroke-linecap="round">'+tokens[k]+'</svg>'
