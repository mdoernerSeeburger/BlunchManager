import type { Theme } from './model';

const paths = {
  bowl: 'M2 12h20a10 10 0 0 1-20 0ZM8 22h8M7 9c3-3-3-3 0-6m5 6c3-3-3-4 0-8m5 8c3-3-3-3 0-6',
  plus: 'M12 5v14M5 12h14',
  cards: 'M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
  list: 'M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01',
  close: 'm6 6 12 12M18 6 6 18',
  calendar: 'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
  pin: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  down: 'm6 9 6 6 6-6',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2m3 6a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  refresh: 'M21 10A9 9 0 1 0 20 17M21 4v6h-6',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  cake: 'M3 20h18V9H3zM3 13q3-3 6 0t6 0t6 0M3 17h18M15 9a3 3 0 1 1 6 0M18 4l2-2',
  bread: 'M7 20a4 4 0 0 1-5-5C4 9 10 3 16 2a5 5 0 0 1 6 6C20 14 13 19 7 20ZM6 9l4 4m0-8 4 4m1-6 3 3',
  fish: 'M3 12c4-8 13-8 17 0-4 8-13 8-17 0Zm0 0L1 7v10Zm10-6 2-3 3 5m-5 10 2 3 3-5M16 10h.01',
  meat: 'M8 5c5-5 15 0 13 7s-9 10-13 6S1 10 8 5Zm4 2c-4 0-5 5-2 7s8-1 7-4-3-3-5-3ZM4 15l-2 3m3 0-2 3',
  vegetables: 'm8 7 9 9c2 2-1 6-4 4L4 11C1 7 5 4 8 7Zm-2 4 2-2m1 6 2-2m2 6 2-2M6 6V2m1 4 4-4M5 6 2 3',
  dip: 'M3 12h18c-1 6-4 9-9 9s-8-3-9-9Zm3 0c0-4 12-4 12 0M14 9l5-7 3 2-5 7M8 15h.01m5 2h.01',
  cheese: 'M3 10 15 3l6 7v11H3Zm0 0h18M8 14h.01M16 17h.01M5 19h.01M12 12a2 2 0 0 0 4 0',
  fruit: 'M12 8c-5-5-11 0-9 7s6 8 9 6c3 2 7 1 9-6s-4-12-9-7Zm0 0V3m0 3c0-4 4-5 7-4-1 3-3 5-7 4',
  pizza: 'm3 21 5-18c6 0 11 4 13 10L3 21Zm4-15c5 0 9 3 11 8M9 10h.01m4 3h.01m-6 3h.01',
  coffee: 'M3 8h13v7a6 6 0 0 1-12 0V8Zm13 1h2a3 3 0 0 1 0 6h-2M2 22h17M6 5V2m4 3V1m4 4V2',
  snack: 'm5 3 2 1 3-1 2 1 3-1 2 1 2-1-1 9 1 9-2-1-3 1-2-1-3 1-2-1-2 1 1-9Zm1 4h12M6 17h12m3-8-7 6H8l3-6Z',
  gift: 'M20 12v10H4V12m-2-5h20v5H2Zm10 0v15m0-15H7a3 3 0 1 1 3-3c0 3 2 3 2 3Zm0 0h5a3 3 0 1 0-3-3c0 3-2 3-2 3Z',
  glass: 'M5 7h14l-2 14H7zM6 12q3-2 6 0t6 0M13 10l2-7 6-1'
  ,edit: 'm16 3 5 5-12 12-6 1 1-6ZM13 6l5 5'
  ,users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 3a4 4 0 0 1 0 8m5 10v-2a4 4 0 0 0-3-3.87'
  ,arrow: 'M4 12h16m-6-6 6 6-6 6'
  ,lock: 'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4'
  ,logout: 'M9 21H3V3h6m5 5 4 4-4 4m-7-4h14'
};

export function icon(name: keyof typeof paths): string {
  return `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
}

function sprig(x: number, y: number, angle: number): string {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0L90 0" stroke="#bbab64" stroke-width="2"/>
    ${[0, 16, 32, 48, 64].map((p, i) => `<g transform="translate(${p} 0) scale(${1 - i * .1})">
      <path d="M0 0Q8-23 32-24Q25-3 0 0" fill="#86a95b"/>
      <path d="M0 0Q8 23 32 24Q25 3 0 0" fill="#538955"/></g>`).join('')}</g>`;
}

function cookie(x: number, y: number, angle: number): string {
  const star = 'M0-30 9-11 30-9 14 5 18 26 0 16-18 26-14 5-30-9-9-11Z';
  return `<g transform="translate(${x} ${y}) rotate(${angle})" stroke-linejoin="round">
    <path d="${star}" fill="#cf7536" stroke="#a5512f" stroke-width="6"/>
    <path d="${star}" fill="#eda754" stroke="#efa852" stroke-width="4" transform="translate(0 -3)"/>
    <path d="${star}" fill="none" stroke="#fff6ce" stroke-width="4" transform="translate(0 -3) scale(.72)"/></g>`;
}

function citrus(x: number, y: number, size: number): string {
  return `<g transform="translate(${x} ${y}) scale(${size})">
    <circle r="36" fill="#fff4c0" stroke="#ffa322" stroke-width="5"/>
    ${Array.from({ length: 9 }, (_, i) => `<path d="M2 -4L2 -31Q12 -33 19 -25Z" fill="#ffaf21" transform="rotate(${i * 40})"/>`).join('')}</g>`;
}

export function table(theme: Theme): string {
  if (theme === 'grill' || theme === 'pizza' || theme === 'pool') return party(theme);
  const summer = theme === 'summer';
  const cloth = summer ? '#318f98' : theme === 'festive' ? '#a16d9d' : '#be4235';
  return `<svg class="feast" viewBox="0 0 500 300" aria-hidden="true">
    <g transform="rotate(28 283 156)">
      <rect x="179" y="-60" width="218" height="430" fill="${cloth}"/>
      <path d="M197-60v430M210-60v430M367-60v430M380-60v430" stroke="#fff2cb" stroke-width="5"/>
      <path d="M179 0h218M179 65h218M179 130h218M179 195h218M179 260h218M255-60v430M320-60v430"
        stroke="#fff9df" opacity=".19" stroke-width="22"/>
    </g>
    ${sprig(505, 182, 145)}${sprig(383, 0, 200)}${sprig(50, 319, -64)}${sprig(30, 300, -12)}
    <g transform="translate(225 155) rotate(-18)">
      <circle cy="9" r="121" fill="#18261b" opacity=".26"/>
      <circle r="120" fill="#fff5d9" stroke="#d3a550" stroke-width="4"/>
      <circle r="110" fill="none" stroke="${cloth}" stroke-width="2"/>
      <circle r="94" fill="#f2dfbc"/>
      <circle r="91" cy="3" fill="#fff0cf"/>
      ${[21, 11, 1].map(y => `<ellipse cy="${y}" rx="74" ry="68" fill="#c3732f" stroke="#a34e21" stroke-width="2"/>
        <ellipse cy="${y - 5}" rx="74" ry="67" fill="#ffce72"/>`).join('')}
      <ellipse cy="-6" rx="66" ry="60" fill="#ee9d44"/>
      <path d="M-57 8Q-70-18-30-31T25-51Q83-33 46-5T38 46Q30 74 23 46T-24 32Q-49 63-47 25Z" fill="#b85b21" opacity=".8"/>
      <path d="M-46-9q4-12 19-13M29 26q-8-17 7-29" stroke="#ffca73" fill="none" stroke-width="4" stroke-linecap="round"/>
      <rect x="-17" y="-22" width="36" height="31" rx="6" fill="#ffd254" transform="rotate(43)"/>
      <rect x="-19" y="-26" width="36" height="31" rx="6" fill="#fff1a2" transform="rotate(43)"/>
      ${sprig(-88, -24, -40)}
      ${[[-68,-22],[-48,-45],[-30,-56],[57,37],[72,20],[49,54],[-66,-46]].map(([x,y],i) =>
        `<g transform="translate(${x} ${y})"><circle r="12" fill="${i%3 ? '#bd3137' : '#384361'}"/>
        <circle cx="-3" cy="-4" r="4" fill="#fff" opacity=".35"/></g>`).join('')}
    </g>
    <g transform="translate(402 77) rotate(30)">
      <circle r="68" cy="6" fill="#112218" opacity=".3"/>
      <circle r="67" fill="#f4d9a6" stroke="#fff7e4" stroke-width="7"/>
      <rect x="37" y="-12" width="34" height="24" rx="12" fill="none" stroke="#fff8dd" stroke-width="10"/>
      <circle r="51" fill="${summer ? '#f6af36' : '#884631'}" stroke="#fffaed" stroke-width="8"/>
      ${summer ? citrus(-4, 5, .95) : `<circle r="41" fill="#b97044"/>
        <path d="M0 31C-4 20-39 9-31-9Q-25-20-15-10C-28-31-4-32 0-18C4-32 28-31 15-10Q25-20 31-9C39 9 4 20 0 31Z" fill="#fff0c7"/>
        <path d="M0 25Q-3 9-19 2Q-7 5 0 13Q7 5 19 2Q3 9 0 25" fill="#b97044"/>`}
    </g>
    ${summer ? citrus(83, 69, .93)+citrus(417, 233, 1.2) : cookie(79, 69, -19)+cookie(397, 235, 18)+citrus(332, 298, 1)}
    ${[[29,145],[131,17],[68,191],[455,270],[356,174],[480,37],[13,40],[283,288],[137,269]].map(([x,y],i)=>
      `<path transform="translate(${x} ${y}) scale(${i%2 ? .6 : 1})" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#ffdc83"/>`).join('')}
  </svg>`;
}

function party(theme: 'grill' | 'pizza' | 'pool'): string {
  const cloth = `<g transform="rotate(29 290 150)"><rect x="203" y="-80" width="157" height="470" fill="#c9543c"/>
    ${[220,243,266,289,312,335].map(x => `<path d="M${x}-80v470" stroke="#fff1cd" opacity=".3" stroke-width="8"/>`).join('')}
    ${[0,35,70,105,140,175,210,245,280].map(y => `<path d="M203 ${y}h157" stroke="#fff1cd" opacity=".3" stroke-width="9"/>`).join('')}</g>`;
  const grill = `${cloth}
    <ellipse cx="273" cy="266" rx="120" ry="15" fill="#222b24" opacity=".35"/>
    <path d="m239 180-45 100m102-100 45 100m-139-20h131" stroke="#ced5b9" stroke-width="9" stroke-linecap="round"/>
    <circle cx="343" cy="277" r="13" fill="#142e29"/><circle cx="343" cy="277" r="5" fill="#d2c998"/>
    <path d="M158 121a117 92 0 0 0 234 0" fill="#b63f2e"/><path d="M166 135a109 81 0 0 0 218 0" fill="#ed7640"/>
    <ellipse cx="275" cy="122" rx="120" ry="44" fill="#182c24" stroke="#7b8063" stroke-width="5"/>
    ${Array.from({length:13},(_,i) => `<path d="m${169+i*17} 98 18 46" stroke="#a9b293" stroke-width="2"/>`).join('')}
    ${[216,269,322].map(x => `<g transform="rotate(-15 ${x} 117)"><ellipse cx="${x}" cy="120" rx="23" ry="15" fill="#783821"/>
      <ellipse cx="${x}" cy="114" rx="23" ry="15" fill="#d98f3f"/><path d="m${x-10} 104 5 17m3-18 5 17" stroke="#7e3a1c" stroke-width="3"/></g>`).join('')}
    <g fill="none" stroke="#f8e6b9" stroke-width="3" stroke-linecap="round" opacity=".8">
      <path d="M220 80c-28-25 16-32-3-57m55 57c-28-25 16-32-3-57m55 57c-28-25 16-32-3-57"/></g>
    ${sprig(115,255,-45)}${citrus(420,211,1.05)}`;
  const pizza = `${cloth}${sprig(450,265,215)}${sprig(114,39,-10)}
    <g transform="translate(265 157) rotate(-17)">
      <ellipse cy="9" rx="133" ry="118" fill="#30261b" opacity=".4"/>
      <ellipse rx="133" ry="118" fill="#fff0cf" stroke="#c99b59" stroke-width="5"/>
      <ellipse rx="121" ry="107" fill="#d88a3a"/><ellipse rx="112" ry="98" fill="#eaa94c"/>
      <ellipse rx="103" ry="91" fill="#af3426"/><ellipse rx="96" ry="85" fill="#ffce71"/>
      ${Array.from({length:8},(_,i) => {const a=i*Math.PI/4; const x=Math.cos(a)*63,y=Math.sin(a)*55;
        return `<ellipse cx="${x}" cy="${y}" rx="16" ry="14" fill="#d14f30"/><ellipse cx="${x-4}" cy="${y-3}" rx="5" ry="4" fill="#ee8350"/>`}).join('')}
      ${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0 0 101 0" stroke="#c58d3b" stroke-width="2" transform="rotate(${a})"/>`).join('')}
      <path d="M-25-30q-37-22-9-44q38 14 9 44m50 41q5-42 37-30q-2 36-37 30M-25 51q-31-29 1-46q26 20-1 46" fill="#55944e"/>
    </g><circle cx="88" cy="238" r="20" fill="#dc4f37"/><path d="m74 221 15 10-1-25 5 22 17-11-14 17" stroke="#64994d" stroke-width="3" fill="none"/>`;
  const pool = `${Array.from({length:7},(_,i)=>`<path d="M0 ${i*47}q60-30 120 0t120 0t120 0t120 0" stroke="#55aaba" opacity=".45" stroke-width="3" fill="none"/>`).join('')}
    <g transform="translate(264 158) rotate(-22)">
      <ellipse cy="13" rx="116" ry="83" fill="#003f59" opacity=".5"/>
      <ellipse rx="116" ry="83" fill="#f3a18a" stroke="#ffd0b6" stroke-width="8"/>
      <ellipse rx="91" ry="60" fill="none" stroke="#fff2cb" stroke-width="40" stroke-dasharray="95 90"/>
      <ellipse rx="58" ry="36" fill="#086981"/><ellipse cy="-3" rx="54" ry="29" fill="#349aaf"/>
    </g><g transform="translate(111 66)"><circle r="37" fill="#ffe2a9"/>
    <path d="M0 0-26-26a37 37 0 0 1 52 0ZM0 0-26 26a37 37 0 0 0 52 0Z" fill="#ef9459"/><circle r="6" fill="#fff4cc"/></g>
    ${citrus(416,226,1.1)}${sprig(407,201,-80)}`;
  return `<svg class="feast" viewBox="0 0 500 300" aria-hidden="true">
    ${theme==='grill'?grill:theme==='pizza'?pizza:pool}
    ${[[60,132],[146,270],[400,35],[465,137],[94,20]].map(([x,y])=>`<path d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2Z" fill="#ffdd91" transform="translate(${x} ${y})"/>`).join('')}
  </svg>`;
}
