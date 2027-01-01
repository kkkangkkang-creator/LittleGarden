import { farmDefaults, crops, goods, meals, routes, tend, priceOfRow } from './crops.js';
// Keep timers as deadlines. No updates run for stored pets or a closed garden.
export const jobs = { farm: '농부', scout: '탐험가' };
export const species = [
  '고양이',
  '강아지',
  '토끼',
  '햄스터',
  '양',
  '여우',
  '늑대',
  '호랑이',
  '곰',
  '사슴',
  '펭귄',
  '해파리',
  '달팽이',
  '뱀',
  '용',
  '유니콘',
  '구미호',
  '정령 ①',
  '정령 ②',
  '정령 ③',
  '정령 ④',
  '슬라임',
];
export function restore(s) {
  if (s.version !== 1) throw Error('Unsupported save version');
  return {
    pets: [],
    active: 0,
    apples: 4,
    pies: 0,
    ripe: 0,
    trip: 0,
    theme: 0,
    ...farmDefaults(),
    ...s,
  };
}
export const stage = (p) =>
  p.job
    ? '엔딩 · ' + jobs[p.job]
    : p.farm + p.scout >= 3
      ? '성체'
      : p.farm + p.scout
        ? '성장기'
        : '아기';
export function bonus(s, job) {
  return Math.min(50, s.pets.filter((p) => p.job === job).length * 5);
}
export function duration(s, job, seconds = job === 'farm' ? 180 : 120) {
  return (seconds * 1000 * (100 - bonus(s, job))) / 100;
}
export function change(old, action, value, now = Date.now()) {
  const s = { ...old },
    p = { ...old.pets[old.active] };
  const patch = (changes) => {
    s.pets = old.pets.slice();
    s.pets[old.active] = { ...p, ...changes };
  };
  switch (action) {
    case 'adopt':
    case 'rename': {
      const name = String(value ?? '')
        .normalize('NFC')
        .trim();
      if (!name || name.length > 12) return;
      if (action === 'rename') patch({ name });
      else {
        s.active = old.pets.length;
        s.pets = [...old.pets, { name, food: 65, love: 0, farm: 0, scout: 0, job: null, joined: now }];
      }
      break;
    }
    case 'take':
      if (!Number.isInteger(value) || !s.pets[value]) return;
      s.active = value;
      break;
    case 'pet':
    case 'play':
      patch({
        food: action === 'play' ? Math.max(0, p.food - 2) : p.food,
        love: Math.min(100, p.love + (action === 'play' ? 3 : 2)),
      });
      break;
    case 'feed':
    case 'apples':
    case 'pies': {
      const key = action === 'feed' ? value : action;
      const item = goods[key];
      if (!old.pets[old.active] || !item?.fill || !s[key] || p.food >= 100) return;
      s[key]--;
      patch({
        food: Math.min(100, p.food + item.fill),
        love: Math.min(100, p.love + 2),
      });
      break;
    }
    case 'lesson':
      if (p.job || !Object.hasOwn(jobs, value) || p.farm + p.scout >= 5) return;
      patch({ [value]: p[value] + 1, food: Math.max(0, p.food - 10) });
      break;
    case 'graduate': {
      const total = p.farm + p.scout;
      if (p.job || total !== 5 || p.love < 10) return;
      patch({ job: p.farm > p.scout ? 'farm' : 'scout', ended: now });
      break;
    }
    case 'harvest':
      if (s.ripe > now) return;
      s.apples += 3;
      s.ripe = now + duration(s, 'farm');
      break;

    case 'sow':
    case 'pick':
    case 'water':
    case 'fertilize': {
      s.plots = old.plots.slice();
      const ms = action === 'sow' ? duration(s, 'farm', crops[value?.crop]?.sec) : 0;
      return tend(s, action, value, now, ms);
    }
    case 'expand': {
      const cost = priceOfRow(s);
      if (s.coins < cost || value !== s.plots.length) return;
      s.coins -= cost;
      s.plots = s.plots.concat([null, null, null]);
      break;
    }
    case 'depart': {
      if (s.trip || !Object.hasOwn(routes, value)) return;
      s.route = value;
      s.trip = now + duration(s, 'scout', routes[value].sec);
      break;
    }
    case 'claim': {
      if (!s.trip || s.trip > now) return;
      const r = routes[s.route];
      s.coins += r.coins;
      s[r.item] += r.count;
      s.trip = 0;
      break;
    }
    case 'cook': {
      const m = meals[value];
      if (!m?.ingredient || s[m.ingredient] < 2) return;
      s[m.ingredient] -= 2;
      s[value]++;
      break;
    }
    case 'seed': {
      const c = crops[value];
      if (!c?.price || s.coins < c.price) return;
      s.coins -= c.price;
      s.seeds = { ...s.seeds, [value]: s.seeds[value] + 1 };
      break;
    }
    case 'buy': {
      const cost = goods[value]?.price;
      if (!['apples', 'fertilizer'].includes(value) || s.coins < cost) return;
      s.coins -= cost;
      s[value]++;
      break;
    }
    case 'sell': {
      const price = goods[value]?.sell;
      if (!price || !s[value]) return;
      s.coins += price;
      s[value]--;
      break;
    }
    case 'theme':
      s.theme = 1 - s.theme;
      break;
    case 'reduce':
    case 'auto':
      s[action] = !s[action];
      break;
    default:
      return;
  }
  return s;
}
