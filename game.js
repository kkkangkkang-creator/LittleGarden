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
  return { pets: [], active: 0, apples: 4, pies: 0, ripe: 0, trip: 0, theme: 0, ...s };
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
export function duration(s, job) {
  return ((job === 'farm' ? 180000 : 120000) * (100 - bonus(s, job))) / 100;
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
    case 'apples':
    case 'pies':
      if (!s[action] || p.food >= 100) return;
      s[action]--;
      patch({
        food: Math.min(100, p.food + (action === 'pies' ? 35 : 15)),
        love: Math.min(100, p.love + 2),
      });
      break;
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
    case 'trip':
      if (s.trip > now) return;
      if (s.trip) {
        s.coins += 25;
        s.apples += 2;
        s.trip = 0;
      } else s.trip = now + duration(s, 'scout');
      break;
    case 'cook':
      if (s.apples < 2) return;
      s.apples -= 2;
      s.pies++;
      break;
    case 'buy':
      if (s.coins < 10) return;
      s.coins -= 10;
      s.apples++;
      break;
    case 'sell':
      if (!s.pies) return;
      s.pies--;
      s.coins += 15;
      break;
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
