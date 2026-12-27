/* Island pictures, drawn as SVG. ISLES.svg(key, n): island with its first n of 4 things grown. */
(function () {
  const g = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${c}</g>`;
  const M = {
    tree: '<path d="M-4 0V-22H4V0z" fill="#8A5A3B"/><circle cy="-38" r="20" fill="#4F9E6A"/><circle cx="-13" cy="-28" r="13" fill="#5DB27A"/><circle cx="13" cy="-28" r="13" fill="#438A5B"/>',
    pine: '<path d="M-4 0V-14H4V0z" fill="#8A5A3B"/><path d="M0-66L20-34H-20z" fill="#3F8A68"/><path d="M0-50L25-12H-25z" fill="#2F7558"/>',
    palm: '<path d="M-5 0Q2-28 8-48L14-46Q8-24 6 0z" fill="#A9744A"/><path d="M11-48Q-14-64-26-44Q-6-52 11-48zM11-48Q2-74-18-72Q0-64 11-48zM11-48Q30-74 42-58Q24-60 11-48zM11-48Q38-52 40-34Q26-46 11-48z" fill="#4F9E6A"/>',
    flowers: '<path d="M-14 0V-14M0 0V-20M14 0V-12" stroke="#3F8A58" stroke-width="3"/><circle cx="-14" cy="-16" r="6" fill="#E98A84"/><circle cy="-22" r="7" fill="#FFD166"/><circle cx="14" cy="-14" r="6" fill="#B49CD6"/><g fill="#fff"><circle cx="-14" cy="-16" r="2.2"/><circle cy="-22" r="2.5"/><circle cx="14" cy="-14" r="2.2"/></g>',
    house: '<path d="M-20 0V-24H20V0z" fill="#FFF4DD"/><path d="M-26-22L0-46L26-22z" fill="#D9726B"/><path d="M-6 0V-15H6V0z" fill="#8A5A3B"/><path d="M10-18h7v7h-7z" fill="#7FB4D6"/>',
    lighthouse: '<path d="M-14 0L-9-60H9L14 0z" fill="#fff"/><path d="M-12.500-18L-11-36H11L12.500-18z" fill="#D9726B"/><path d="M-13-60H13V-65H-13z" fill="#16343A"/><path d="M-8-65H8V-79H-8z" fill="#FFE9A8"/><path d="M-11-79L0-91L11-79z" fill="#D9726B"/>',
    beam: '<path d="M8-72L88-96V-44zM-8-72L-88-96V-44z" fill="#FFE08A" opacity=".55"/>',
    boat: '<path d="M-22-6H22L15 6H-15z" fill="#D9726B"/><path d="M-1-6V-42H2V-6z" fill="#8A5A3B"/><path d="M4-40L22-12H4z" fill="#fff"/><path d="M-3-34L-17-12H-3z" fill="#FFD166"/>',
    umbrella: '<path d="M-1.500 0V-44H1.500V0z" fill="#8A5A3B"/><path d="M-28-36Q0-66 28-36z" fill="#FFD166"/><path d="M-10-36Q0-62 10-36z" fill="#fff"/>',
    hammock: '<path d="M-28 0V-34M28 0V-34" stroke="#8A5A3B" stroke-width="5" stroke-linecap="round"/><path d="M-28-28Q0 4 28-28Q0-12-28-28z" fill="#6C93DD"/>',
    dolphin: '<path d="M-26 4Q-14-24 12-16Q22-13 26-4Q16-8 10-3Q12 3 6 6Q4-3-6-3Q-16-3-26 4z" fill="#5E8FC4"/><circle cx="16" cy="-9" r="1.8" fill="#16343A"/>',
    glass: '<path d="M10-22L24-4" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/><circle cy="-34" r="17" fill="#D9F0FF" stroke="#16343A" stroke-width="5"/><path d="M-9-37Q-6-45 2-45" stroke="#fff" stroke-width="3.500" fill="none" stroke-linecap="round"/>',
    mushrooms: '<path d="M-11 0V-10H-5V0zM5 0V-15H12V0z" fill="#FFF4DD"/><path d="M-19-9Q-8-24 3-9zM-6-14Q8-34 23-14z" fill="#D9726B"/><circle cx="8" cy="-20" r="2.500" fill="#fff"/><circle cx="-9" cy="-13" r="2" fill="#fff"/>',
    owl: '<ellipse cy="-15" rx="13" ry="16" fill="#A9744A"/><path d="M-12-26L-9-36L-3-29zM12-26L9-36L3-29z" fill="#A9744A"/><circle cx="-5" cy="-20" r="5.500" fill="#fff"/><circle cx="5" cy="-20" r="5.500" fill="#fff"/><circle cx="-5" cy="-20" r="2.500" fill="#16343A"/><circle cx="5" cy="-20" r="2.500" fill="#16343A"/><path d="M-2.500-15H2.500L0-10z" fill="#FFD166"/>',
    fire: '<path d="M-18 2L16-6M-16-6L18 2" stroke="#8A5A3B" stroke-width="6" stroke-linecap="round"/><path d="M0-42Q20-22 13-8Q8 0 0 0Q-8 0-13-8Q-16-20-5-27Q-4-20 0-22Q3-30 0-42z" fill="#EF8A3C"/><path d="M0-22Q9-13 5-5Q3-2 0-2Q-3-2-5-5Q-7-12 0-22z" fill="#FFD166"/>',
    tent: '<path d="M0-42L32 0H-32z" fill="#6C93DD"/><path d="M0-42L10 0H-10z" fill="#27478A"/><path d="M0-42V-54L13-49L0-44" fill="#FFD166" stroke="#16343A" stroke-width="1.500"/>',
    logs: '<rect x="-20" y="-11" width="40" height="12" rx="6" fill="#A9744A"/><circle cx="16" cy="-5" r="5" fill="#E7C79B"/>',
    lights: '<path d="M-60 0V-52M60 0V-52" stroke="#8A5A3B" stroke-width="4"/><path d="M-60-50Q0-26 60-50" stroke="#16343A" stroke-width="2" fill="none"/><g><circle cx="-40" cy="-40" r="5" fill="#FFD166"/><circle cx="-20" cy="-35" r="5" fill="#E98A84"/><circle cy="-33" r="5" fill="#7FC4B4"/><circle cx="20" cy="-35" r="5" fill="#FFD166"/><circle cx="40" cy="-40" r="5" fill="#E98A84"/></g>',
    sign: '<path d="M-3 0V-62H3V0z" fill="#8A5A3B"/><path d="M-4-58H26L34-50L26-42H-4z" fill="#FFD166"/><path d="M4-38H-26L-34-30L-26-22H4z" fill="#7FC4B4"/>',
    bridge: '<path d="M-34 4Q0-26 34 4L28 8Q0-14-28 8z" fill="#A9744A"/><path d="M-30-8Q0-38 30-8M-30-8V2M30-8V2M-12-20V-9M12-20V-9" stroke="#8A5A3B" stroke-width="3.500" fill="none"/>',
    balloon: '<path d="M-7-24L-4-10M7-24L4-10" stroke="#8A5A3B" stroke-width="1.500"/><path d="M-6-10H6V-1H-6z" fill="#A9744A"/><path d="M0-66Q22-64 20-44Q17-30 7-24H-7Q-17-30-20-44Q-22-64 0-66z" fill="#E98A84"/><path d="M0-66Q9-56 6-24H-6Q-9-56 0-66z" fill="#FFF4DD"/>'
  };
  // base drawing first, then the four things that grow, in order
  const L = {
    self: { base: [['lighthouse', 120, 118, 1]], grow: [['beam', 120, 118, 1], ['flowers', 76, 122, 1.100], ['tree', 170, 116, .8], ['boat', 208, 146, .8]] },
    manage: { base: [['palm', 104, 116, 1.200]], grow: [['umbrella', 160, 120, .9], ['hammock', 68, 124, .75], ['flowers', 128, 126, .8], ['dolphin', 206, 148, .95]] },
    social: { base: [['pine', 88, 116, 1], ['pine', 156, 114, .85]], grow: [['glass', 122, 124, .95], ['mushrooms', 60, 124, .8], ['owl', 186, 122, .8], ['tree', 116, 104, .7]] },
    rel: { base: [['tent', 88, 118, 1]], grow: [['fire', 146, 126, .9], ['logs', 186, 124, .8], ['lights', 122, 116, 1.150], ['pine', 48, 116, .6]] },
    dec: { base: [['sign', 118, 120, 1]], grow: [['house', 172, 118, .9], ['tree', 70, 118, .8], ['bridge', 214, 142, .6], ['balloon', 34, 70, .8]] }
  };
  const ORDER = { self: [1, 0, 0, 0], social: [0, 0, 0, 1], rel: [0, 0, 1, 1], dec: [0, 1, 0, 0] };
  function svg(k, n) {
    const l = L[k], put = a => g(a[1], a[2], a[3], M[a[0]]), back = [], front = [];
    l.grow.slice(0, n).forEach((a, i) => (ORDER[k] && ORDER[k][i] ? back : front).push(`<g class="${i === n - 1 ? 'newest' : ''}">${put(a)}</g>`));
    return `<svg class="isle" viewBox="0 0 240 172" aria-hidden="true"><ellipse cx="120" cy="140" rx="116" ry="28" fill="#fff" opacity=".45"/><ellipse cx="120" cy="134" rx="104" ry="25" fill="#F3DCA6"/><ellipse cx="120" cy="124" rx="90" ry="21" fill="#8CCB8F"/>${back.join('')}${l.base.map(put).join('')}${front.join('')}</svg>`;
  }
  window.ISLES = { svg, max: 4 };
})();
