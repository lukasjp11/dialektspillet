(function () {
  'use strict';

  // One colour for each player. The first four are also the colours of the teams with printed maps.
  const COLORS = ['#D7263D', '#F5B700', '#1E8E5A', '#7B3FA0', '#1F6FB2', '#E2711D', '#D65A9C', '#22A2A8', '#8C5A2B', '#F3F1E7', '#A9BBD0', '#9BC53D',
    '#C23AD6', '#4F63F0', '#6FE0DC', '#1C1C1C', '#F7B5CB', '#D9B98A', '#B79AF0', '#8B8B86'];
  const INK = ['#fff', '#111', '#fff', '#fff', '#fff', '#111', '#111', '#111', '#fff', '#111', '#111', '#111',
    '#fff', '#fff', '#111', '#fff', '#111', '#111', '#111', '#111'];

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const initial = (name) => ([...name.trim()][0] || '?').toLocaleUpperCase('da-DK');

  function marker(color, mark, x, y, { drop = false, delay = 0, own = false, scale = 1 } = {}) {
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${scale})"><g class="pin${drop ? ' drop' : ''}${own ? ' own' : ''}"${delay ? ` style="--d:${delay}s"` : ''}>
      <ellipse class="shade" cx="2.6" cy=".6" rx="4" ry="1.2"/>
      <path class="needle" d="M0 0L1.6 -10"/>
      <circle cx="2.6" cy="-15.6" r="7.7" fill="${COLORS[color]}"/>
      <path class="shade" d="M10.3 -15.6A7.7 7.7 0 0 1 -4.4 -12.4A8.6 8.6 0 0 0 9.4 -19.2A7.7 7.7 0 0 1 10.3 -15.6Z"/>
      <circle class="edge" cx="2.6" cy="-15.6" r="7.5"/>
      <path class="shine" d="M-3.1 -17.2A6 6 0 0 1 .2 -20.9"/>
      <text x="2.6" y="-15.3" dy=".35em" fill="${INK[color]}">${esc(mark)}</text>
    </g></g>`;
  }

  window.Pins = { COLORS, INK, esc, initial, marker };
})();
