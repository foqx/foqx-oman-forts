/* رسم الحصن: ١٢ جزءًا تظهر بالتدريج مع الإجابات الصحيحة. الألوان من style.css حسب وقت اليوم. */
const FORT_PARTS = 12;

const fortSVG = (() => {
  const LIGHT = "var(--l)", FACE = "var(--f)", SHADE = "var(--s)", SLIT = "var(--slit)";

  // شرفات عُمانية مدببة على طول الجدار
  const merlons = (x, y, w, n, fill) => {
    const s = w / n;
    let d = "";
    for (let i = 0; i < n; i++) {
      const a = x + i * s + s * 0.12, m = s * 0.76;
      d += `M${a} ${y + 1}v-8q0-3 ${m / 2}-9q${m / 2} 6 ${m / 2} 9v8z`;
    }
    return `<path d="${d}" fill="${fill}"/>`;
  };
  const slit = (x, y) => `<path d="M${x} ${y + 14}v-9q0-5 4-5t4 5v9z" fill="${SLIT}"/>`;
  const wall = (x, y, w) => `<path d="M${x} ${y}h${w}V300h-${w}z" fill="${FACE}"/><path d="M${x} ${y}h${w}v7h-${w}z" fill="${LIGHT}"/>`;
  const tower = (x, y, w) => {
    const t = 8, r = x + w;
    return `<path d="M${x} ${y}H${r}L${r + t} 300H${x - t}z" fill="${FACE}"/>
      <path d="M${x + w * 0.62} ${y}H${r}L${r + t} 300H${x + w * 0.62}q14-${(300 - y) / 2} 0-${300 - y}z" fill="${SHADE}"/>
      <path d="M${x} ${y}h${w * 0.16}L${x + w * 0.12} 300H${x - t}z" fill="${LIGHT}"/>`;
  };
  // حزام زخرفي من المعينات
  const frieze = (x, y, n) => `<path d="${Array.from({ length: n }, (_, i) => `M${x + i * 14} ${y}l6-6 6 6-6 6z`).join("")}" fill="${SHADE}"/>`;

  const parts = [
    wall(210, 226, 190),
    wall(400, 226, 190),
    `<path d="M362 300v-92h76v92z" fill="${LIGHT}"/><path d="M438 208h12v92h-12z" fill="${SHADE}"/>
     <path d="M378 300v-42q0-22 22-30q22 8 22 30v42z" fill="var(--gate)"/><path d="M399 230v70h3v-70z" fill="#4a2a13"/>`,
    tower(110, 128, 112),
    merlons(110, 128, 112, 6, FACE) + slit(140, 160) + slit(172, 160) + slit(156, 204),
    `<path d="M300 300V130h180v170z" fill="${FACE}"/><path d="M440 130h40v170h-40z" fill="${SHADE}"/><path d="M300 130h140v6H300z" fill="${LIGHT}"/>`,
    `<path d="M334 130V62h96v68z" fill="${LIGHT}"/><path d="M400 62h30v68h-30z" fill="${SHADE}"/>`,
    merlons(334, 62, 96, 6, LIGHT) + merlons(300, 130, 34, 2, FACE) + merlons(430, 130, 50, 3, SHADE) + slit(350, 84) + slit(376, 84),
    tower(588, 158, 92),
    merlons(588, 158, 92, 5, FACE) + slit(610, 188) + slit(636, 188) + slit(622, 230),
    merlons(222, 226, 138, 8, FACE) + merlons(452, 226, 132, 8, FACE) + merlons(362, 208, 88, 5, LIGHT) + slit(316, 158) + slit(350, 158) + slit(384, 158) + slit(252, 256) + slit(300, 256) + slit(480, 256) + slit(530, 256) + frieze(232, 243, 9) + frieze(456, 243, 9) + frieze(306, 188, 9),
    `<path d="M364 62V2h4v60z" fill="#4b4b4b"/><g class="flag"><path d="M368 4h58v12h-58z" fill="#fff"/><path d="M368 16h58v10h-58z" fill="#d3202e"/><path d="M368 26h58v12h-58z" fill="#0a7a3b"/><path d="M368 4h15v34h-15z" fill="#d3202e"/><circle cx="375.500" cy="11" r="3" fill="#fff"/></g>`
  ];
  // الأبراج الخلفية تُرسم أولًا ثم الجدران ثم البوابة
  const order = [5, 6, 7, 11, 3, 4, 8, 9, 0, 1, 10, 2];

  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="palm">
    <path d="M-4 0Q2-46-2-92h7Q9-46 6 0z" fill="var(--trunk)"/><g class="fronds">
    <g fill="var(--frond)"><path d="M1-92q-40-26-62 14q30-16 62-14z"/><path d="M1-92q40-26 62 14q-30-16-62-14z"/><path d="M1-92q-44 2-46 48q18-34 46-48z"/><path d="M1-92q44 2 46 48q-18-34-46-48z"/></g>
    <g fill="var(--frond2)"><path d="M1-92q-24-44-54-24q32 2 54 24z"/><path d="M1-92q24-44 54-24q-32 2-54 24z"/><path d="M1-92q-12-40 4-48q10 18-4 48z"/></g></g></g></g>`;
  const bird = (x, y, s) => `<path class="wing" d="M${x} ${y}q${6 * s}-${7 * s} ${11 * s} 0q${5 * s}-${7 * s} ${11 * s} 0" fill="none" stroke="var(--bird)" stroke-width="2.400" stroke-linecap="round"/>`;

  return (built = 0) => `<svg viewBox="0 0 800 372" preserveAspectRatio="xMidYMax meet">
    <g class="orb"><circle class="glow" r="58" fill="var(--orb)" opacity=".22"/><circle r="34" fill="var(--orb)"/><circle class="bite" cx="14" cy="-8" r="29" fill="var(--bite)"/></g>
    <g class="birds">${bird(0, 20, 1)}${bird(34, 6, 0.8)}${bird(58, 28, 0.9)}</g>
    <path class="far" d="M-1400 380V214L-1180 150L-960 220L-700 128L-480 216L-240 140L-60 210L90 120L230 196L400 96L560 190L690 128L860 214L1060 134L1300 220L1560 140L1800 214L2200 150V380z" fill="var(--far)"/>
    <path class="near" d="M-1400 380V256L-1100 206L-820 262L-520 200L-200 258L40 204L300 250L520 196L760 252L980 200L1300 260L1600 206L2200 250V380z" fill="var(--near)"/>
    <path d="M-1400 296H2200V900H-1400z" fill="var(--ground)"/>
    <path d="M100 300H690L770 322H190z" fill="var(--shadow)"/>
    <g class="fort">${order.map(i => `<g class="part${i < built ? " on" : ""}" data-i="${i}">${parts[i]}</g>`).join("")}</g>
    ${palm(48, 318, 1.05)}${palm(4, 326, 0.8)}${palm(742, 320, 1.15)}${palm(796, 327, 0.85)}
    <path d="M-1400 334H2200v30H-1400z" fill="var(--l)"/><path d="M-1400 340H2200v18H-1400z" fill="var(--water)"/>
    <path class="flow" d="M-1400 345H2200M-1360 353H2200" stroke="var(--glint)" stroke-width="2.500" stroke-linecap="round" stroke-dasharray="26 34 10 50" fill="none"/>
  </svg>`;
})();

/* السماء: طبقة لكل وقت من اليوم، ونجوم وغيوم. */
const skyHTML = (() => {
  const cloud = `<svg viewBox="0 0 160 50"><path d="M14 46q-14-2-12-14 4-11 17-8 4-20 25-18 15 1 20 14 10-9 22-3 9 5 9 13 15-7 26 1 12 9 2 15z" fill="#fff"/></svg>`;
  return `<i class="s dawn"></i><i class="s day"></i><i class="s gold"></i><i class="s dusk"></i><i class="s night"></i>
    <i class="stars a"></i><i class="stars b"></i><span class="cloud c1">${cloud}</span><span class="cloud c2">${cloud}</span><span class="cloud c3">${cloud}</span>`;
})();
