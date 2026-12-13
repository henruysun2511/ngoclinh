export function decorationSvg(type: string, color: string) {
  const c = /^#[0-9a-f]{6}$/i.test(color) ? color : '#e88ec6';
  let svg = '';
  const path = (d: string, fill = c, extra = '') =>
    `<path d="${d}" fill="${fill}" stroke="#4d3b52" stroke-width="1.1" stroke-linejoin="round" ${extra}/>`;
  if (type === 'pin')
    svg = `<svg viewBox="0 0 40 42"><path d="M22 20 17 38" stroke="#77737a" stroke-width="2" stroke-linecap="round"/><ellipse cx="23" cy="22" rx="9" ry="4" fill="#473a501c"/>${path('M13 12h18l-5 6 5 7c-4 4-13 4-17 0l5-7z')}<ellipse cx="22" cy="10" rx="9" ry="6" fill="${c}" stroke="#4d3b52" stroke-width="1.1"/><ellipse cx="20" cy="8" rx="4" ry="2" fill="#fff" opacity=".48"/></svg>`;
  if (type === 'bow')
    svg = `<svg viewBox="0 0 76 54">${path('M36 25 23 50 31 47 36 53 40 31')}${path('M40 26 53 50 45 46 40 52 36 31')}${path('M34 23Q4 2 5 18Q0 41 34 29Z')}${path('M42 23Q72 2 71 18Q76 41 42 29Z')}<path d="M31 24 15 18m16 9-17 5m31-8 16-6m-16 9 17 5" stroke="#4d3b5260" fill="none"/><rect x="31" y="20" width="14" height="13" rx="5" fill="${c}" stroke="#4d3b52" stroke-width="1.1"/></svg>`;
  if (type === 'clip')
    svg = `<svg viewBox="0 0 40 52"><path d="M14 38V10a7 7 0 0 1 14 0v32a9 9 0 0 1-18 0V15a5 5 0 0 1 10 0v22" fill="none" stroke="#4d3b52" stroke-width="4" stroke-linecap="round"/><path d="M14 38V10a7 7 0 0 1 14 0v32a9 9 0 0 1-18 0V15a5 5 0 0 1 10 0v22" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  if (type === 'binder')
    svg = `<svg viewBox="0 0 40 52"><path d="m12 23 2-17q6-7 12 0l2 17" fill="none" stroke="#77727e" stroke-width="2.5"/><path d="m5 24 4 18h22l4-18z" fill="${c}" stroke="#4d3b52" stroke-width="1.2"/><path d="M8 40h24" stroke="#fff8" stroke-width="2"/></svg>`;
  if (type === 'heart')
    svg = `<svg viewBox="0 0 40 42">${path('M20 35 5 20C-1 7 13 3 20 13 27 3 41 7 35 20Z')}<path d="M8 14q4-5 8-1" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
  if (type === 'star')
    svg = `<svg viewBox="0 0 40 42">${path('M20 3 25 15 38 16 28 25 31 39 20 31 9 39 12 25 2 16 15 15Z')}<path d="m20 8-4 10-8 1" fill="none" stroke="#fff9" stroke-width="2" stroke-linecap="round"/></svg>`;
  if (type === 'magnet')
    svg = `<svg viewBox="0 0 40 42"><circle cx="20" cy="20" r="14" fill="${c}" stroke="#4d3b52" stroke-width="1.2"/><circle cx="20" cy="20" r="9" fill="none" stroke="#ffffff65"/><path d="M12 14q4-6 10-4" fill="none" stroke="#fff9" stroke-width="2" stroke-linecap="round"/></svg>`;
  if (type === 'woodclip')
    svg = `<svg viewBox="0 0 28 48"><rect x="7" y="4" width="14" height="38" rx="3" fill="#d9aa73" stroke="#4d3b52" stroke-width="1.3"/><path d="M14 5v36" stroke="#b98349" stroke-width="1.2"/><rect x="6" y="19" width="16" height="6" rx="1.5" fill="#9ea3b0" stroke="#4d3b52" stroke-width="1.1"/><path d="M9 9h4m-4 28h4" stroke="#fff8" stroke-width="1.4" stroke-linecap="round"/></svg>`;
  return svg;
}
