// Static pixel backgrounds are painted once when visiting a place.
// All coordinates, including interactive map markers, share a 180px grid.
import { stamp, eyes } from './art.js';
import { phase } from './crops.js';

export const destinations = { forest: [38, 58], pond: [98, 99], peak: [141, 42] };
export const fieldHeight = (n) => 52 + 40 * (n / 3);
export const center = (i) => [39 + (i % 3) * 51, 66 + Math.floor(i / 3) * 40];

function tools(c) {
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  let seed = 322;
  function rnd(n) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((n * seed) / 2147483647);
  }
  const r = (s, x, y, w = 1, h = 1) => {
    g.fillStyle = '#' + s;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function oval(s, x, y, w, h = w) {
    for (let j = -h; j <= h; j++) {
      const span = Math.floor(w * Math.sqrt(1 - (j * j) / (h + 0.35) ** 2));
      r(s, x - span, y + j, 2 * span + 1);
    }
  }
  function frame(x, y, w, h, dark, mid, light) {
    r(dark, x + 1, y, w - 2, h);
    r(dark, x, y + 1, w, h - 2);
    r(mid, x + 1, y + 1, w - 2, h - 2);
    r(light, x + 1, y + 1, w - 2);
  }
  const icon = (k, x, y, z = 1) => stamp(g, k, x - 8 * z, y - 8 * z, z);
  function wood(x, y, w, h) {
    frame(x, y, w, h, '633b32', 'b76738', 'ffcf74');
    r('e79a52', x + 1, y + 2, w - 2, Math.max(1, h - 4));
    for (let j = 0; j < w / 16; j++) r('cd7c40', x + 2 + rnd(w - 7), y + 2 + rnd(h - 4), 3);
  }
  function leaf(x, y, z = 6) {
    oval('31725b', x, y, z, z - 1);
    oval('5aa95d', x, y - 1, z - 1, z - 1);
    oval('91cb55', x - 1, y - 3, z - 2, z - 3);
    r('c7e771', x - 2, y - z + 1, 3);
    r('a5df63', x + 1, y - z + 2, 2);
  }
  function tree(x, y, fruit = false) {
    oval('75ac50', x, y, 12, 3);
    r('694434', x - 3, y - 18, 7, 19);
    r('bf7443', x - 2, y - 15, 3, 15);
    r('855033', x - 5, y - 1, 3, 2);
    r('73422b', x + 2, y - 2, 4, 3);
    for (const [a, b, z] of [
      [-8, -14, 9],
      [7, -15, 10],
      [0, -12, 8],
      [-4, -21, 10],
      [5, -22, 9],
      [1, -27, 8],
    ])
      leaf(x + a, y + b, z);
    if (fruit)
      for (const [a, b] of [
        [-10, -14],
        [2, -19],
        [10, -14],
        [-5, -24],
        [6, -28],
      ]) {
        oval('a03828', x + a, y + b, 2);
        r('ed5140', x + a - 1, y + b - 1, 3, 3);
        r('fff3ab', x + a - 1, y + b - 1);
        r('466d34', x + a, y + b - 3, 2);
      }
  }
  function grass(y, h) {
    r('aad66e', 0, y, 180, h);
    for (let t = 0; t < h * 3; t++)
      r(['c1e576', 'b8df70', '93c55d'][rnd(3)], rnd(180), y + rnd(h), rnd(4) + 1);
  }
  function flowers(x, y) {
    r('498953', x, y, 1, 4);
    r('5c9951', x - 1, y + 2, 3);
    r('fff7ce', x - 2, y - 1, 5, 2);
    r('fff7ce', x - 1, y - 2, 3, 4);
    r('ffac45', x, y);
  }
  return { g, r, rnd, oval, frame, icon, wood, leaf, tree, grass, flowers };
}

function field(c, s) {
  const { r, rnd, oval, wood, leaf, tree, grass, flowers, icon } = tools(c);
  grass(0, c.height);
  for (let x = 0; x < 180; x += 11) leaf(x, 4, 9);
  for (let y = 0; y < c.height; y += 13)
    for (const x of [1, 179]) {
      leaf(x, y, 7);
      if (y > 45) flowers(x === 1 ? 9 : 171, y + 4);
    }
  for (let x = 0; x < 180; x += 14) {
    wood(x, 24, 14, 5);
    wood(x, 19, 5, 16);
  }
  tree(29, 38, s.ripe <= Date.now());
  for (let x = 54; x < 180; x += 13) flowers(x, 37 + rnd(7));
  for (let y = 0; y < s.plots.length / 3; y++) {
    const v = 48 + y * 40;
    r('699549', 12, v + 3, 156, 37);
    wood(12, v, 156, 38);
  }
  s.plots.forEach((p, i) => {
    const [x, y] = center(i),
      wet = p?.water;
    const soil = wet ? '85503a' : 'bb7440';
    r('643825', x - 24, y - 15, 49, 32);
    r(soil, x - 23, y - 14, 47, 29);
    for (let k = -10; k <= 10; k += 10) {
      r(wet ? '623d30' : '9e532f', x - 20, y + k, 41, 3);
      r(wet ? '9e6747' : 'dc9657', x - 19, y + k - 2, 39, 2);
    }
    for (let j = 0; j < 28; j++) r(wet ? 'a77558' : 'efb671', x - 21 + rnd(41), y - 13 + rnd(26), 2);
    if (!p) {
      oval('87472e', x, y, 7, 6);
      r('ffdf99', x - 4, y - 1, 9, 2);
      r('ffdf99', x - 1, y - 4, 2, 9);
      return;
    }
    const n = phase(p);
    oval('693c2b', x, y + 5, 11, 3);
    if (n === 0) {
      oval('f7da8b', x, y, 3, 2);
      r('fff0b2', x - 2, y - 1, 3);
      oval('deb070', x + 5, y + 3, 2, 1);
    }
    if (n === 1) icon('leaf', x, y + 1);
    if (n === 2) {
      icon('leaf', x, y - 1, 2);
      icon('leaf', x + 3, y + 1);
    }
    if (n === 3) {
      icon(p.crop, x, y, p.grade === 'giant' ? 3 : 2);
      if (p.grade !== 'regular') icon('star', x - 16, y - 9);
    }
    if (p.water) r('88ddff', x - 21, y + 10, 4, 3);
    if (p.fertilize) r('fcdd65', x - 15, y + 10, 4, 3);
  });
}

function map(c) {
  const { r, rnd, grass, leaf, oval, flowers, wood } = tools(c);
  grass(0, c.height);
  for (let x = 0; x < 185; x += 7) leaf(x, 2 + rnd(8), 7);
  for (let i = 0; i < 32; i++) leaf(rnd(60), 18 + rnd(39), 6 + rnd(4));
  for (let y = 0; y < 130; y += 3) {
    let x = 68 + Math.floor(Math.sin(y * 0.087) * 8);
    r('fbe6a0', x - 7, y, 14, 3);
    r('50adba', x - 6, y, 12, 3);
    r('82d6d8', x - 4, y, 8, 3);
  }
  for (let i = 0; i < 10; i++) r('e4ffff', 63 + rnd(10), rnd(126), 4);
  for (const [x, y, w] of [
    [100, 45, 18],
    [161, 48, 25],
    [130, 54, 33],
  ]) {
    for (let t = 0; t < w; t++) {
      let n = Math.floor(t * 0.88);
      r('886656', x - n, y - w + t, n * 2 + 1);
      r('b5916e', x - n, y - w + t, n);
      if (t < w * 0.38) {
        r('fdf6dc', x - n, y - w + t, n * 2 + 1);
        r('c6ddcf', x, y - w + t, n);
      }
    }
  }
  oval('fce5a6', 106, 103, 39, 23);
  oval('439baf', 106, 103, 36, 21);
  oval('79cfd4', 106, 105, 35, 19);
  for (let i = 0; i < 23; i++) r('d1f6e5', 78 + rnd(54), 96 + rnd(20), 4);
  for (let j = 0; j < 2; j++)
    for (let t = 0; t < 90; t++) {
      const x = 35 + t * (j ? 0.8 : 1.2),
        y = 67 + Math.sin(t * 0.06) * 6 + (j ? t * 0.26 : -t * 0.06);
      oval('e3b568', x, y, 4, 4);
      oval('ffe19d', x, y, 3, 3);
    }
  for (let i = 0; i < 6; i++) wood(55 + i * 3, 62, 4, 14);
  for (let x = 0; x < 180; x += 8) leaf(x, 127 + rnd(4), 7);
  for (let i = 0; i < 28; i++) flowers(rnd(55), 79 + rnd(35));
  for (let i = 0; i < 13; i++) leaf(152 + rnd(29), 70 + rnd(49), 6);
}

function interior(c, kind, src, step = 0, subject = 'farm') {
  const { g, r, frame, wood, icon, oval, rnd } = tools(c);
  const kitchen = kind === 4,
    shop = kind === 3;
  const wall = shop ? 'f3bd84' : kitchen ? 'a0cfc0' : 'ffdc9c';
  r(wall, 0, 0, 180, 108);
  for (let i = 0; i < 180; i += 10) {
    r(kitchen ? '88beae' : 'eab578', i, 0, 1, 108);
    r('ffe6b5', i + 2, 0, 1, 108);
  }
  for (let i = 65; i < 112; i += 9) {
    r('955539', 0, i, 180, 9);
    r('d88c53', 0, i + 1, 180, 8);
    r('efad62', 0, i + 1, 180);
    for (let j = 0; j < 10; j++) r('bc7344', rnd(178), i + 3 + rnd(5), 3);
  }
  wood(0, 61, 180, 7);
  function windowAt(x) {
    wood(x, 7, 50, 43);
    r('fff5c8', x + 2, 9, 46, 39);
    r('a8e3eb', x + 4, 11, 42, 35);
    oval('fff8ec', x + 25, 20, 10, 2);
    oval('fff8ec', x + 24, 18, 6, 2);
    for (let i = 0; i < 44; i += 3) r('88c768', x + 4 + i, 33 + rnd(5), 3, 13);
    r('fff0cc', x + 24, 9, 2, 38);
    r('fff0cc', x + 2, 26, 44, 2);
    wood(x - 3, 46, 56, 5);
    for (let i = 0; i < 4; i++) {
      r('d76948', x - 1 + i * 14, 8, 12, 6);
      r('ff9861', x + i * 14, 8, 8, 5);
    }
  }
  function plant(x, y) {
    icon('leaf', x, y - 6);
    frame(x - 5, y - 4, 11, 8, '783a29', 'c65b36', 'ffae61');
  }
  windowAt(65);
  if (shop) {
    for (let j = 0; j < 12; j++) {
      const x = j * 15,
        s = j % 2 ? 'fff1c1' : 'd85348';
      r(s, x, 0, 15, 16);
      oval(j % 2 ? 'bb8652' : 'a34135', x + 7, 16, 7, 5);
      oval(s, x + 7, 14, 7, 5);
    }
    for (const x of [6, 126]) {
      wood(x, 24, 48, 39);
      for (let j = 0; j < 2; j++) {
        r('834932', x + 3, 26 + j * 17, 42, 15);
        for (let i = 0; i < 3; i++)
          icon(
            ['jam', 'pie', 'apple', 'fertilizer', 'corn', 'berry'][j * 3 + i],
            x + 10 + i * 14,
            33 + j * 17,
          );
      }
    }
    wood(12, 70, 156, 27);
    wood(7, 64, 166, 10);
    ['apple', 'carrot', 'berry', 'corn'].forEach((k, i) => {
      let x = 30 + i * 39;
      for (let d = -1; d <= 1; d++) icon(k, x + d * 10, 60 + Math.abs(d) * 3);
      wood(x - 17, 65, 34, 11);
      frame(x - 6, 78, 13, 10, '985537', 'ffefb7', 'fffdd4');
      r('ac5c30', x - 2, 82, 5, 2);
    });
  } else if (kitchen) {
    for (const x of [7, 127]) {
      wood(x, 11, 46, 5);
      wood(x, 37, 46, 6);
      for (let i = 0; i < 3; i++) icon(['jam', 'food', 'bread'][i], x + 9 + i * 14, 31);
    }
    for (let i = 0; i < 4; i++) {
      wood(1 + i * 45, 59, 43, 22);
      r('8e4b2e', 17 + i * 45, 65, 9, 3);
    }
    wood(0, 55, 180, 6);
    plant(64, 55);
    icon('pie', 147, 50);
    frame(20, 51, 28, 30, '453737', '718386', 'e7dbb8');
    frame(23, 60, 22, 17, '513735', '793c2b', 'b7beb1');
    oval('ff993a', 34, 71, 7, 3);
    r('ffe58b', 33, 67, 3, 6);
    frame(23, 40, 22, 12, '3c393c', '637882', 'd6e7d1');
    r('424149', 20, 40, 28, 3);
    for (let i = 0; i < 3; i++) {
      r('fff9db', 27 + i * 5, 34, 1, 4);
      r('fff9db', 28 + i * 5, 32, 1, 3);
    }
    wood(52, 78, 77, 26);
    wood(48, 70, 84, 17);
    icon('apple', 60, 76);
    icon('carrot', 74, 76);
    icon('food', 103, 74, 2);
  } else {
    for (const x of [5, 133]) {
      wood(x, 10, 42, 63);
      for (let j = 0; j < 3; j++) {
        const y = 28 + j * 19;
        r('703f33', x + 3, y - 15, 36, 16);
        for (let i = 0; i < 7; i++) {
          const h = 9 + rnd(6),
            cx = x + 4 + i * 5;
          r(['4c8c77', 'e2784b', 'd7aa59', '528499', 'd35241'][rnd(5)], cx, y - h, 4, h);
          r('ffda8e', cx, y - h + 2, 3);
        }
      }
    }
    plant(26, 9);
    oval('a14132', 90, 94, 56, 12);
    oval('e47d56', 90, 94, 51, 10);
    const fox = document.createElement('canvas');
    fox.width = fox.height = 40;
    const ctx = fox.getContext('2d');
    ctx.drawImage(src, 0, 0, 40, 40, 0, 0, 40, 40);
    const sleepy = step >= 4 && step <= 6;
    if (sleepy) eyes(fox);
    const dy = sleepy ? 5 : step ? step % 3 : 0;
    g.drawImage(fox, 60, 19 + dy, 60, 60);
    if (step) {
      if (sleepy) {
        for (let i = 0; i < 2; i++) {
          const x = 115 + i * 5,
            y = 26 - i * 6;
          r('734539', x, y, 4);
          r('734539', x, y + 4, 4);
          for (let a = 1; a < 4; a++) r('734539', x + 3 - a, y + a);
        }
      } else icon(step >= 10 ? 'star' : subject === 'farm' ? 'carrot' : 'leaf', 116, 26 - (step % 3));
    }
    wood(40, 80, 9, 24);
    wood(131, 80, 9, 24);
    wood(35, 66, 110, 21);
    icon('jam', 51, 72);
    plant(133, 73);
    frame(68, 69, 44, 14, '783b2c', 'ffefc6', 'fff9e8');
    r('d59861', 89, 70, 2, 12);
    for (const x of [72, 94]) for (let i = 0; i < 3; i++) r('b79269', x, 73 + i * 3, 12 + (i % 2) * 3);
    if (step > 0 && step % 4 < 2) {
      r('fff9db', 90, 68, 8, 13);
      r('e9be81', 98, 68, 1, 13);
    }
  }
}
export function drawPlace(canvas, s, src, kind, step, subject) {
  if (kind === 0) field(canvas, s);
  else if (kind === 2) map(canvas);
  else interior(canvas, kind, src, step, subject);
}
