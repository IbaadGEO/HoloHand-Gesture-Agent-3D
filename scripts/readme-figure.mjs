// node scripts/readme-figure.mjs -> docs/media/recognition-{dark,light}.svg, first guided test against run 2 in the README table
import { writeFileSync } from 'node:fs';

const STEPS = [ // [step, first %, run 2 %, relevant fix]
  ['Pointing, held still', 0, 100, 'point up, not at the screen'],
  ['Pinch and drag', 0, 97, 'tighter gap, held for 4 frames'],
  ['Pointing, sweeping', 0, 95, 'point up, not at the screen'],
  ['Move', 20, 99, 'first test judged the label only'],
  ['Fist', 90, 100, ''], ['Open palm', 80, 85, ''], ['Peace sign', 100, 100, '6 accidental switches, now 1'], ['Two hands', 84, 83, ''],
];
const THEMES = {
  dark: { bg: '#0d0f1a', ink: '#eceef6', soft: '#9da3b8', line: '#2a2e42', mark: '#f2c94c' },
  light: { bg: '#f7f7fb', ink: '#171a28', soft: '#5b6076', line: '#dcdeea', mark: '#a87400' },
};
const x = (v) => 290 + v * 5;
for (const [name, c] of Object.entries(THEMES)) {
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 560" font-family="-apple-system,'Segoe UI',Helvetica,Arial,sans-serif" font-size="21"><rect width="1200" height="560" rx="6" fill="${c.bg}"/>`,
    `<g fill="${c.soft}"><text x="30" y="46">How often the app recognised each gesture</text><text x="850" y="46">What changed</text>`];
  for (const t of [0, 50, 100]) out.push(`<path d="M${x(t)} 70V500" stroke="${c.line}"/><text x="${x(t)}" y="532" text-anchor="middle" font-size="18">${t}%</text>`);
  out.push('</g>');
  STEPS.forEach(([step, a, b, fix], i) => {
    const y = 98 + i * 53;
    out.push(`<text x="30" y="${y + 7}" fill="${c.ink}">${step}</text><path d="M${x(a)} ${y}H${x(b)}" stroke="${c.mark}" stroke-width="4"/>`,
      `<circle cx="${x(a)}" cy="${y}" r="9" fill="${c.bg}" stroke="${c.soft}" stroke-width="3"/><circle cx="${x(b)}" cy="${y}" r="7" fill="${c.mark}"/>`,
      `<text x="850" y="${y + 7}" fill="${c.soft}">${fix}</text>`);
  });
  out.push(`<circle cx="860" cy="526" r="8" fill="none" stroke="${c.soft}" stroke-width="3"/><text x="878" y="533" font-size="18" fill="${c.soft}">first test</text><circle cx="990" cy="526" r="7" fill="${c.mark}"/><text x="1006" y="533" font-size="18" fill="${c.soft}">run 2</text></svg>`);
  writeFileSync(new URL(`../docs/media/recognition-${name}.svg`, import.meta.url), out.join(''));
}
