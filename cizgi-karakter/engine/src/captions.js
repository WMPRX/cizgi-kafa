// captions.js — measured on the reference (STIL_KITABI §6, analiz/altyazi.md):
//   1-3 words at a time (a short phrase, never a full line), synced to the voice, no pop or bounce
//   white, extra-bold rounded geometric sans (Montserrat 800, bundled in engine/fonts as "Altyazi"),
//   a thin dark stroke (about 1/9 of the size) and a soft drop shadow
//   centred, at 70 % of the height (the median of all four references); text box 52-68 px tall at 1080 wide
//   it may move to about 83 % (or up to 55 %) for a shot whose face sits on the 70 % line: frame() returns look.capY
const MAXC = 16;      // a group never runs longer than this many characters
export function groupWords(words) {
  const out = [];
  for (let i = 0; i < words.length; i++) {
    let text = words[i].word, end = words[i].end, j = i;
    // join the next word while the phrase is short and this word does not end a clause
    while (j + 1 < words.length && !/[.,:;!?"]$/.test(words[j].word) && (text + ' ' + words[j + 1].word).length <= MAXC && j - i < 2) {
      const bare = words[j].word.replace(/[^\p{L}\p{N}]/gu, '');
      if (bare.length > 6 && text.length > 6) break;          // two long words: one at a time
      j++; text += ' ' + words[j].word; end = words[j].end;
    }
    out.push({ text, start: words[i].start, end }); i = j;
  }
  for (let i = 0; i < out.length; i++) out[i].until = out[i + 1] ? out[i + 1].start : out[i].end + .4;
  return out;
}

export function drawCaption(g, groups, t, W, H, { font = '"Altyazi", "Montserrat", "Segoe UI Black", sans-serif', size = 66, y = .70 } = {}) {
  const c = groups.find(c => t >= c.start - .02 && t < c.until);
  if (!c) return;
  const text = c.text.replace(/"/g, '');
  const s = size * W / 1080;
  g.save();
  g.font = `800 ${s}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.miterLimit = 2;
  g.shadowColor = 'rgba(8,6,12,.6)'; g.shadowBlur = s * .16; g.shadowOffsetY = s * .07;
  g.strokeStyle = '#120e12'; g.lineWidth = s * .13; g.strokeText(text, W / 2, H * y);
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(text, W / 2, H * y);
  g.restore();
}
