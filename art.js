const glyph = {
  close: 'M6 6l12 12M18 6L6 18',
  go: 'M9 5l7 7-7 7',
  gear: 'M10 3h4l.6 2.5 2 .9 2.4-1 2 3.5-2 1.8v2.6l2 1.8-2 3.5-2.4-1-2 .9L14 21h-4l-.6-2.5-2-.9-2.4 1-2-3.5 2-1.8v-2.6L3 8.9l2-3.5 2.4 1 2-.9z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
};
const svg = (k) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  glyph[k] +
  '"/></svg>';
const ico = (k, n = 32) =>
  '<canvas aria-hidden="true" class="pix" width="16" height="16" data-k="' +
  k +
  '" style="width:' +
  n +
  'px;height:' +
  n +
  'px"></canvas>';
const pal = {
  k: '#553728',
  b: '#a35831',
  o: '#f59442',
  y: '#ffcb58',
  l: '#ffea8b',
  w: '#fffce2',
  g: '#528851',
  d: '#315c45',
  m: '#94cd65',
  t: '#d3ea90',
  r: '#e75e50',
  p: '#ff9b81',
  a: '#5898a1',
  s: '#a4dad1',
  v: '#846ba4',
  q: '#ccb2e1',
  c: '#efbf89',
};
const patterns = {
  berry:
    '...d..dd/..dmgdgmd/..ddmgmd../.kkggmggkk./krppgggprrk/krwyrrryrrk/krprryrrrrk/.kryrrryrk/.krrryrrrk/..krprrrk/...kryrk/....krk/.....k',
  corn: '......kk/.....kyyk/....klylyk/...kyoyyyk/..klyyyoykd/..kyoyyymmd/.dkyyyymmgd/.dmgoymmgd/.dmmgmmmgd/..dmmmggd/..dmmggd/...dggd/....dd',
  pie: '....b..b/...b..b/....b..b/..kkkkkk/.klyyoyyk/kyoyoyoyyk/kyyoyoyoyk/kbbbbbbbbk/.kwwwwwwk/..kkkkkk',
  bread:
    '..kkkkkk/.klllyyykk/kyoyyoyyyok/kllyyyoyyyok/klyyoyyyoyok/kyyyyoyyyobk/koyyyyyyoobk/.kkooooobbk/...kkkkkkk',
  jam: '..kkkkkkk/.krwrwrwrk/.kkkkkkkkk/..kwwwwwk/.kprrrrrrk/.kwrrrrrrk/.kwwwwwwwk/.kwwrrwwwk/.kwwrrwwwk/.kccccccck/.krrrrrrbk/..kkkkkkk',
  fertilizer:
    '...kkkkkk/...kcccbk/....kbbk/...kkkkkk/..kcccccck/.kcccccccck/kccddcdddcck/kccdgddgdcbk/kcccddgdccbk/kccccdgcccbk/kbccccdcccbk/.kbbbbbbbbk/..kkkkkkkk',
  water:
    '.....kk/....ksak/....ksak/...ksssak/..kwsssaak/.kwssssaak/.kssssssaak/.kssssa aaak/.kaaaaaaaak/..kaaaa aak/...kkkkkk',

  leaf: '........ddd/.ddd...dmmd/.dtmd.dgmmd/.dgmmdgmggd/..dggdgddd/...ddgd/.....gd/.....dd',
  coin: '...kkkkk/..kyyyylk/.kyllllyyk/kylbbbyyybk/kylbylyyybk/kylbylyyybk/kyybbyyyybk/koyyyyyyobk/.koyyyoobk/..koooobk/...kkkkk',
  heart:
    '.kkk...kkk/kpppkkkpppk/kwppprrpppk/kwpprrrrrrk/kpprrrrrrrk/.krrrrrrrk/..krrrrrk/...krrrk/....krk/.....k',
  food: '.....kkk/..kkkwwokkk/.koyokykoyok/.kyoyoooooyk/kkkkkkkkkkkkk/kwwwwwwwwwwwk/kyyyyyyyyyyyk/.koooooooook/.korrwwwrrok/..krrwwwrrk/..krrrrrrrk/...kkkkkkk',
  hand: '.....kk/....kwwk.kk/..kkkwwkkwwk/.kwwkwwkkwwk/.kwwkwwkkwwkk/.kwwwwwwwwwcwk/.kwwwwwwwwwcwk/kkwwwwwwwwwwck/kpwwwwwwwwwcck/.kpwwwwwwwcck/..kpwwwwwcck/...kcccccck/...kkkkkkkk',
  ball: '....kkkkk/..kkpppprkk/.kwwkppprrrk/.kwwwkprrrrk/ksswwwkrrrrrk/kssawwwkkrrrk/ksaakwwwakrrk/kaaaakwwsakrk/kyaaakkwwsaak/.kyaakkwwsak/.kkyykkwssk/..kkyyykkk/....kkk',
  more: '...kkkkkk/..kyyyylok/.kywwyyyook/kyyyyyyyyyok/kyyyyyyyyyok/kykkykkykkok/kykkykkykkok/kyyyyyyyyyok/.kooooooook/..kkkkkkkk',
  home: '......kk/.....krrk/....krpprk/...krpprrrk/..krpprrrrrk/.krppkkkkrrrk/krrrkyyyykrrrk/kkkkywwwwykkkk/..kywwwwwwyk/..kywkkkkwyk/..kywkoobwyk/..kywkoobwyk/..kkkkkkkkkk',
  act: '.........ddd/.dddd...dmmd/.dtmmd.dtmmd/..dgmgdgmgd/...ddgggdd/.....dgd/...kkkdk/..koyyyokk/.koyyyyoobk/koyyyoobbbbk/kkkkkkkkkkkk',
  bag: '....kkkk/....kwwk/..kkkkkkkk/.kyyylyyyyk/.koyyyyyyok/kkobbbbbbokkk/kbkkkkkkkkkbk/kokyyyyyyy kok/kokooowoo okok/kokoooboo okok/kbkbbbbbbbk bk/.kkkkkkkkkkk',
  book: '.kkkkk..kkkkk/kwwwwwkkwwwwwk/kwccwwkkwcccwk/kwcwwwkkwwwwwk/kwccwwkkwccwwk/kwwwwwkkwwwwwk/kwcccwkkwcccwk/kwwwwwkkwcccwk/kaaaaakkaaaaak/ksssaakkaasssk/.kkkkkaakkkkk/......kk',
  carrot:
    '........dd.dd/.......dgmddd/.......dmgmd/....kkkdggddd/...kyookkkggd/..kyyooobkd d/..kyoobobk/.kyyooobk/.kybobk/kyyoobk/kyobbk/kbbkk/kk',
  star: '.....k/....kyk/....kyk/kkkklyykkkk/kyyyl yyyyok/.kyyyyyyok/..kyyyyok/..kyyyyok/.kyykkoyok/.kyk..kkok/.kk.....kk',
  moon: '....kkk/...kyyk/..kylk/.kyylk/klyyyk/kyyyyk/kyyyyok..kk/kyyyyyokkyk/.koyyyyyyok/..koyyyook/...kkkkkk',
  apple:
    '......k.dd/...dddkdmd/...dmgkgd/....ddkd/..kkk.k.kk/.kpppkkkrrk/kpwppprrrrrk/krwppprrrrrk/krppprrrrrrk/krrrrrrrrrrk/.krrrrrrrrk/.krrrrrrrrk/..krrkkrrk/...kk..kk',
  egg: '...kkk/..kwwwk/.kwwwwwk/.kwywwwk/kwyyywwwk/kwwywwwwk/kwwwwyyck/kcwwwwwck/kccwwwcck/.kccccck/..kkkkk',
  paw: '...kk.kk/..kookook/kkkookookkk/kokkk kkkkok/kok..kk..kok/.k..ko ok..k/...kooo ok/..kooooo ok/.kooooooook/.koookkoo ok/..kkk..kkk',
};
export function stamp(g, key, left = 0, top = 0, scale = 1) {
  let rows = patterns[key].replace(/ /g, '').split('/'),
    xx = Math.floor((16 - Math.max(...rows.map((r) => r.length))) / 2),
    yy = Math.floor((16 - rows.length) / 2);
  rows.forEach((r, y) =>
    [...r].forEach((p, x) => {
      if (pal[p]) {
        g.fillStyle = pal[p];
        g.fillRect(left + (xx + x) * scale, top + (yy + y) * scale, scale, scale);
      }
    }),
  );
}
function paint(root, src) {
  root.querySelectorAll('canvas[data-k]').forEach((c) => stamp(c.getContext('2d'), c.dataset.k));
  root.querySelectorAll('[data-fox]').forEach((c) => draw(src, c, +c.dataset.fox, 0));
}
function draw(src, c, d, p) {
  const g = c.getContext('2d');
  g.clearRect(0, 0, 40, 40);
  g.drawImage(src, p * 40, d * 40, 40, 40, 0, 0, 40, 40);
}
const foxIcon = (d) =>
  '<span class="avatar"><canvas width="40" height="40" data-fox="' +
  d +
  '" aria-hidden="true"></canvas></span>';
function garden(c, theme) {
  if (!c.clientWidth) return;
  const w = (c.width = 180),
    h = (c.height = Math.round((c.clientHeight * 180) / c.clientWidth)),
    g = c.getContext('2d');
  let seed = 419;
  const rand = (n) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  };
  function r(s, x, y, a = 1, b = 1) {
    g.fillStyle = '#' + s;
    g.fillRect(Math.floor(x), Math.floor(y), a, b);
  }
  function circle(s, x, y, a, b = a) {
    for (let t = -b; t <= b; t++) {
      const n = Math.round(a * Math.sqrt(1 - (t * t) / (b * b)));
      r(s, x - n, y + t, 2 * n + 1);
    }
  }
  const mid = Math.round(h * 0.43);
  r(theme ? 'f7b598' : '95dce7', 0, 0, w, h);
  for (let i = 1; i < 5; i++)
    r(
      (theme
        ? ['', 'ffbf95', 'ffd3a0', 'ffdfaa', 'fff3cd']
        : ['', 'a4e3e8', 'b8e9e8', 'd2f1e7', 'fff3cd'])[i],
      0,
      (mid * i) / 6,
      w,
      mid,
    );
  circle('fff7ca', 126, mid * 0.3, 10);
  circle('ffde83', 126, mid * 0.3, 8);
  for (const [x, y] of [
    [30, mid * 0.23],
    [91, mid * 0.4],
    [160, mid * 0.22],
    [61, mid * 0.13],
  ]) {
    r('fffcec', x - 13, y, 29, 3);
    r('fffcec', x - 9, y - 3, 18, 4);
    r('fffcec', x - 4, y - 6, 10, 5);
    r('fffcec', x + 12, y + 4, 8, 1);
  }
  for (let x = 0; x < 180; x += 2) {
    let y = Math.round(mid * 0.6 + Math.cos(x * 0.084) * 5 + Math.cos(x * 0.23) * 2);
    r('80bda7', x, y, 2, mid);
    r('acd59e', x, y, 2, 2);
    r('68ad87', x, mid - 7 + Math.cos(x * 0.18) * 3, 2, 10);
  }
  r('aad76e', 0, mid, w, h);
  r('94c962', 0, mid, w, 8);
  for (let i = 0; i < 430; i++) {
    let x = rand(180),
      y = mid + rand(h - mid);
    r(['93c863', 'c3e582', 'bde377'][rand(3)], x, y, rand(4) + 1, 1);
  }
  function bush(x, y, n) {
    circle('4e9967', x, y, n, n - 2);
    circle('77bc5f', x, y - 2, n - 1, n - 2);
    circle('95d161', x - 1, y - 4, n - 2, n - 4);
    for (let i = 0; i < 10; i++) r('bde875', x - n / 2 + rand(n), y - rand(n / 2) - 2, 2);
  }
  for (let x = 0; x < 190; x += 9) bush(x, mid - 1 + rand(4), 8 + rand(3));
  function tree(x, y) {
    r('744932', x - 3, y - 34, 8, 34);
    r('b17441', x - 2, y - 34, 4, 33);
    r('744932', x - 5, y, 12, 2);
    for (let [u, v, k] of [
      [0, -35, 19],
      [-11, -23, 12],
      [11, -25, 13],
      [0, -22, 13],
      [-8, -31, 13],
      [6, -36, 12],
      [-2, -44, 10],
    ]) {
      circle('3e8058', x + u, y + v, k);
      circle('5cac54', x + u, y + v - 2, k - 1);
      circle('83c952', x + u - 2, y + v - 5, k - 4);
      for (let i = 0; i < 10; i++) r('b6df61', x + u - k / 2 + rand(k), y + v - 4 - rand(k / 2), 3, 2);
    }
    for (let [u, v] of [
      [-9, -26],
      [9, -18],
      [5, -34],
      [-3, -41],
      [1, -20],
    ]) {
      circle('c95532', x + u, y + v, 2);
      r('ffd18b', x + u - 1, y + v - 1, 2, 1);
    }
  }
  tree(169, mid + 6);
  tree(7, mid + 8);
  for (let x = 0; x < 180; x += 10) {
    r('98653e', x, mid, 10, 3);
    r('ffdf95', x, mid, 10, 1);
    r('98653e', x + 3, mid - 5, 4, 11);
    r('f7cb80', x + 3, mid - 5, 3, 10);
    r('fff2b3', x + 3, mid - 6, 3, 2);
  }
  function cottage(x, y) {
    r('945636', x - 16, y - 21, 33, 22);
    r('ffe5a3', x - 15, y - 20, 31, 19);
    r('a25e3a', x + 8, y - 30, 5, 12);
    r('7a4935', x + 7, y - 31, 7, 3);
    for (let j = 0; j <= 16; j++) {
      let v = Math.floor(j * 1.2);
      r('864535', x - v - 1, y - 34 + j, 2 * v + 3, 3);
      r(j % 4 ? 'd9633d' : 'ff9860', x - v, y - 34 + j, 2 * v + 1, 1);
      r('ffbe74', x - v, y - 34 + j, 2);
    }
    r('975530', x - 5, y - 13, 11, 14);
    r('cd8040', x - 4, y - 12, 9, 12);
    r('ffde70', x + 2, y - 6, 2, 2);
    for (let a of [-11, 11]) {
      r('95582f', x + a - 3, y - 12, 7, 8);
      r('95cbbb', x + a - 2, y - 11, 5, 6);
      r('fff5cd', x + a, y - 11, 1, 6);
      r('fff5cd', x + a - 2, y - 9, 5);
      r('bd6e30', x + a - 4, y - 5, 9, 2);
    }
  }
  cottage(39, mid + 4);
  for (let i = 0; i < 5; i++) circle('efd59a', 38 + 2 * i * i, mid + 7 + 3 * i, 4 + i, 1);
  for (let x of [3, 14, 23, 57, 135, 149, 164, 176]) bush(x, mid + 6, 7 + rand(4));
  for (let i = 0; i < 55; i++) {
    let x = rand(180),
      y = mid + 9 + rand(h - mid - 8);
    if (x > 48 && x < 132 && y < h * 0.86) continue;
    r('77ad50', x, y, 2);
    r('77ad50', x - 1, y - 1);
    r('77ad50', x + 2, y - 2, 1, 2);
  }
  function flower(x, y) {
    let s = (
      theme ? ['f7bbf0', 'cfb9ff', 'e8c1ff', 'ffa6df'] : ['fff6db', 'ff9d90', 'fff8df', 'ffcf56']
    )[rand(4)];
    r('548d49', x, y, 1, 5);
    r('548d49', x - 2, y + 2, 2);
    r(s, x - 2, y - 1, 5, 2);
    r(s, x - 1, y - 2, 3, 4);
    r('ed9033', x, y - 1, 1, 2);
  }
  for (let x = 0; x < 190; x += 12) bush(x, h + 6 - rand(6), 9 + rand(3));
  for (let x = 1; x < 179; x += 7) flower(x, h - rand(11) - 4);
  for (let i = 0; i < 19; i++) {
    let x = rand(35);
    flower(i % 2 ? x : 179 - x, mid + 9 + rand(Math.max(4, h - mid - 22)));
  }
}
export { ico, svg, paint, draw, foxIcon, garden, eyes };

// Original 40px fox poses, drawn in local sprite coordinates.
function eyes(c) {
  const g = c.getContext('2d');
  for (const x of [13, 23]) {
    g.fillStyle = '#ff9137';
    g.fillRect(x, 19, 4, 3);
    g.fillStyle = '#ffedcf';
    g.fillRect(x, 22, 4, 2);
    g.fillStyle = '#4a211e';
    g.fillRect(x, 21, 4, 1);
    g.fillRect(x + 1, 20, 2, 1);
  }
  g.fillStyle = '#fa8981';
  g.fillRect(11, 23, 3, 2);
  g.fillRect(26, 23, 3, 2);
}
export function motion(root, src, still) {
  let next,
    fx,
    dead = false,
    offset = 0,
    dir = 0;
  const get = () => root.querySelector('#pet canvas');
  const can = () => !dead && !document.hidden && root.querySelector('#shade').hidden && !!get();
  function frame(face, step = 0, y = 0, squash = 1, sleep = false) {
    const c = get();
    if (!c) return;
    draw(src, c, face, step);
    if (sleep) eyes(c);
    c.parentNode.style.left = 'calc(50% + ' + offset + 'px)';
    c.style.transform = 'translateY(' + y + 'px) scaleY(' + squash + ')';
  }
  function stop() {
    clearTimeout(next);
    clearTimeout(fx);
    const r = root.querySelector('#reaction');
    if (r) r.replaceChildren();
  }
  function idle() {
    stop();
    if (still() || !can()) return;
    next = setTimeout(
      () => {
        if (can()) play(Math.random() < 0.5 ? 'walk' : 'blink');
      },
      3800 + Math.random() * 4100,
    );
  }
  function play(what, symbol) {
    stop();
    if (!can()) return;
    if (symbol) {
      const r = root.querySelector('#reaction');
      r.innerHTML = ico(symbol, 32);
      paint(r, src);
      fx = setTimeout(() => r.replaceChildren(), 1100);
    }
    if (still()) {
      offset = 0;
      frame(0);
      return;
    }
    let i = 0;
    const length = { play: 24, walk: 8, pet: 8, eat: 8, sleep: 18, blink: 2 }[what];
    const span = Math.min(76, (root.querySelector('#scene').clientWidth - get().offsetWidth) / 2 - 10);
    const start = offset,
      target = offset > 0 ? -span : span;
    const step = () => {
      if (!can()) return;
      if (i === length) {
        frame(0);
        idle();
        return;
      }
      const pulse = Math.sin((Math.PI * i) / length);
      if (what === 'walk' || what === 'play') {
        const x =
          what === 'walk'
            ? start + ((target - start) * (i + 1)) / length
            : start + ((target - start) * (1 - Math.cos((2 * Math.PI * (i + 1)) / length))) / 2;
        dir = x > offset ? 3 : 2;
        offset = Math.round(x);
        frame(
          dir,
          1 + (i % 4),
          what === 'play' ? -Math.round(6 * Math.abs(Math.sin((i * Math.PI) / 4))) : 0,
        );
      } else if (what === 'eat') frame(0, 0, 0, i % 2 ? 0.91 : 1, i % 2 === 1);
      else if (what === 'sleep') frame(0, 0, 0, 0.8 + 0.025 * Math.cos(i * 0.8), true);
      else if (what === 'pet') frame(0, 0, Math.round(-4 * pulse), 1 - 0.08 * pulse, true);
      else frame(0, 0, 0, 1, true);
      i++;
      next = setTimeout(step, what === 'play' ? 100 : what === 'sleep' ? 220 : 140);
    };
    step();
  }
  return {
    idle,
    play,
    reset() {
      stop();
      offset = 0;
      frame(0);
    },
    destroy() {
      dead = true;
      stop();
    },
  };
}
