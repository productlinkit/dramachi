// Inline SVG icons. Stroke and fill come from CSS, as in the original markup.
const S = (children) => function Svg() {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{children}</svg>;
};
const solid = { fill: "currentColor", stroke: "none" };
const label10 = { fontSize: 7, textAnchor: "middle", fill: "currentColor", stroke: "none", fontFamily: "sans-serif", fontWeight: 700 };

export const Icon = {
  play: S(<path d="M7 4.5v15l12-7.5z" />),
  save: S(<path d="M7 4h10v16l-5-3.5L7 20z" />),
  back: S(<path d="M15 5l-7 7 7 7" />),
  search: S(<><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></>),
  home: S(<path d="M4 10.5 12 4l8 6.5V20h-5v-6H9v6H4z" />),
  grid: S(<><rect x="4" y="4" width="7" height="7" rx="2" /><rect x="13" y="4" width="7" height="7" rx="2" /><rect x="4" y="13" width="7" height="7" rx="2" /><rect x="13" y="13" width="7" height="7" rx="2" /></>),
  lock: S(<><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>),
  unlock: S(<><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 7.6-1.7" /></>),
  plus: S(<path d="M12 5v14M5 12h14" />),
  addList: S(<path d="M4 7h10M4 12h10M4 17h6M18 13v8M14 17h8" />),
  list: S(<path d="M8 7h12M8 12h12M8 17h12M4 7h.01M4 12h.01M4 17h.01" />),
  globe: S(<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.6 3.5 5.4 3.5 8.5s-1.1 5.9-3.5 8.5c-2.4-2.6-3.5-5.4-3.5-8.5s1.1-5.9 3.5-8.5z" /></>),
  crown: S(<path d="M4 8.5l4 3.5 4-6 4 6 4-3.5-1.6 10H5.6z" />),
  coin: S(<><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="4.6" /><path d="M12 9.6v4.8" /></>),
  epUp: S(<path d="m6 14.5 6-6 6 6" />),
  epDown: S(<path d="m6 9.5 6 6 6-6" />),
  swipe: S(<><path d="M12 19V5" /><path d="m7.5 9.5 4.5-4.5 4.5 4.5" /></>),
  close: S(<path d="M6 6l12 12M18 6L6 18" />),
  check: S(<path d="M5 12.5l4.5 4.5L19 7.5" />),
  recap: S(<><path d="M12 8v4.5l3 1.8" /><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 4.5v4h4" /></>),
  chat: S(<path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z" />),
  branch: S(<><circle cx="6" cy="6" r="2" /><circle cx="6" cy="18" r="2" /><circle cx="18" cy="8" r="2" /><path d="M6 8v8M6 13c0-3 3-5 10-5" /></>),
  cloud: S(<path d="M7 18h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.1 4.5 4.5 0 0 0 7 18z" />),
  device: S(<><rect x="7" y="3.5" width="10" height="17" rx="2.5" /><path d="M11 17.5h2" /></>),
  noads: S(<><rect x="3.5" y="6" width="17" height="12" rx="2.5" /><path d="M5 19.5 19 4.5" /></>),
  hd: S(<><rect x="3.5" y="6" width="17" height="12" rx="2.5" /><path d="M7.5 9.5v5M10.5 9.5v5M7.5 12h3M13.5 9.5v5h1.5a2.5 2.5 0 0 0 0-5z" /></>),
  clock: S(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  spark: S(<path d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z" />),
  gem: S(<><path d="M7 4.5h10l3.5 5L12 20 3.5 9.5z" /><path d="M3.5 9.5h17M9.5 4.5 12 9.5l2.5-5M12 9.5V20" /></>),
  fire: S(<path d="M12 21c3.6 0 6-2.4 6-5.8 0-3.7-2.8-5.6-3.6-9.7-2.4 1.6-3.4 3.9-3.4 5.8-1-.6-1.7-1.8-1.8-3.1C7.4 10 6 12.4 6 15.2 6 18.6 8.4 21 12 21z" />),
  // Player
  pPlay: S(<path d="M7 4.5v15l12-7.5z" {...solid} />),
  pPause: S(<><rect x="6.5" y="5" width="3.5" height="14" rx="1" {...solid} /><rect x="14" y="5" width="3.5" height="14" rx="1" {...solid} /></>),
  back10: S(<><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 4.5v4h4" /><text x="12.5" y="15.2" {...label10}>10</text></>),
  fwd10: S(<><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" /><path d="M19.5 4.5v4h-4" /><text x="11.5" y="15.2" {...label10}>10</text></>),
  next: S(<><path d="M6 5v14l9.5-7z" {...solid} /><path d="M18 5v14" /></>),
  danmaku: S(<path d="M4 7h9M7 12h13M4 17h8" />),
};
