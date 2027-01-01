import {
  crops,
  meals,
  goods,
  names,
  routes,
  phase,
  nextStage,
  quality,
  yieldSize,
  priceOfRow,
} from './crops.js';
import { ico, svg, paint, foxIcon, garden, motion } from './art.js';
import { stage, restore, jobs, bonus, duration, change, species } from './game.js';
let scenes;
export async function loadResources() {
  const src = new Image();
  src.src = new URL('./assets/fox.png', import.meta.url).href;
  const [css] = await Promise.all([
    fetch(new URL('./garden.css', import.meta.url)).then((r) => {
      if (!r.ok) throw Error('CSS ' + r.status);
      return r.text();
    }),
    src.decode(),
  ]);
  return { src, css };
}
const esc = (t) =>
  String(t)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const navs = ['정원', '활동', '가방', '도감'],
  cats = ['내 동물', '생물', '엔딩', '버프'];
const b = (a, s, cl = '', attr = '') =>
  '<button class="' + cl + '" data-a="' + a + '" ' + attr + '>' + s + '</button>';
const row = (a, ic, title, sub, end = svg('go'), extra = '') =>
  b(
    a,
    ic + '<div><strong>' + title + '</strong><span class="sub">' + sub + '</span></div>' + end,
    'row item ' + extra,
  );
const label = (s) => '<h3 class="section">' + s + '</h3>';
const note = (s) => '<p class="hint">' + s + '</p>';
const notice = (s) => '<div class="notice" role="status">' + ico('leaf', 20) + s + '</div>';
const pair = (t, v) => '<div class="spread fact"><span>' + t + '</span><b>' + v + '</b></div>';
const pk = (v, k, c, ic) =>
  '<div><div class="spread"><span class="inline">' +
  ico(ic, 20) +
  k +
  '</span><span>' +
  v +
  '</span></div><div class="meter"><i style="width:' +
  v +
  '%;background:' +
  c +
  '"></i></div></div>';
const badge = (s, g = false) => '<span class="tag ' + (g ? 'gold' : '') + '">' + s + '</span>';
const primary = (a, t, disabled = false) => b(a, t, 'primary', disabled ? 'disabled' : '');
const back = (a, t) =>
  '<div class="buttons">' + b('dismiss', '취소', 'secondary') + primary(a, t) + '</div>';
const seconds = (time) => Math.ceil(time / 1000) + '초';
const due = (time) => (time > Date.now() ? seconds(time - Date.now()) + ' 남음' : '완료');
const slots = [
  ['act', '텃밭', '씨앗 심기와 수확'],
  ['book', '공부방', '교육과 직업'],
  ['star', '탐험 지도', '목적지 선택'],
  ['coin', '상점', '구매와 판매'],
  ['food', '부엌', '요리와 간식'],
  ['home', '꾸미기', '정원의 색감'],
];
function gold(n) {
  return n >= 100000 ? Math.floor(n / 10000) + '만' : n.toLocaleString('ko-KR');
}
export function mount({ resources: { src, css }, read, write, onClose, report }) {
  const current = () => restore(read());
  let s = current(),
    page = 0,
    tab = 0,
    message = '여우를 톡 눌러 보세요.',
    focusOld,
    bookPage = 0,
    alarm;
  const host = document.createElement('div');
  host.id = 'little-garden-host';
  const root = host.attachShadow({ mode: 'open' }),
    $ = (sel) => root.querySelector(sel);
  root.innerHTML =
    '<style>' +
    css +
    '</style><dialog aria-label="작은 정원" lang="ko"><div id="panel"><header></header><main></main><nav></nav><button hidden id="arrival" data-a="exit">답변 보기 · +5 코인</button><aside id="shade" hidden><section id="sheet" role="dialog" aria-modal="true" aria-labelledby="sTitle"></section></aside></div></dialog>';
  const box = $('dialog'),
    fx = motion(root, src, () => s.reduce);
  const controller = new AbortController(),
    opts = { signal: controller.signal };
  const pet = () => s.pets[s.active],
    nick = () => esc(pet().name);
  const adopt = () => b('adopt', ico('paw', 24) + '여우 입양하기', 'secondary');
  function commit(a, value) {
    const next = change(current(), a, value);
    if (!next) return false;
    write(next);
    s = next;
    return true;
  }
  const shortcuts =
    b('act:1', '<span>공부방</span>', 'hot house') +
    b('act:0', '<span>텃밭</span>', 'hot tree') +
    b('act:2', '<span>탐험</span>', 'hot woods');
  function home() {
    if (!pet())
      return (
        '<div id="scene"><canvas id="garden"></canvas>' +
        b(
          'adopt',
          '<canvas width="40" height="40" data-fox="0"></canvas><span id="reaction"></span>',
          '',
          'id="pet" aria-label="여우 만나기"',
        ) +
        '</div><div class="summary"><h2>작은 정원에 오신 걸 환영해요!</h2><p>첫 친구가 기다리고 있어요. 이름을 지어 주세요.</p></div>' +
        primary('adopt', '첫 여우 만나기') +
        notice('한 번에 한 마리와 함께 지내요.')
      );
    const p = pet();
    return (
      '<div id="scene"><canvas id="garden"></canvas>' +
      b(
        'pet',
        '<canvas width="40" height="40" data-fox="0"></canvas><span id="reaction"></span>',
        '',
        'id="pet" aria-label="쓰다듬기"',
      ) +
      shortcuts +
      '</div>' +
      b(
        'info',
        '<div class="spread"><div class="inline"><span class="name">' +
          nick() +
          '</span><small>여우</small>' +
          badge(stage(p), !!p.job) +
          '</div>' +
          svg('go') +
          '</div><div class="stats">' +
          pk(p.food, '포만감', '#f0a041', 'food') +
          pk(p.love, '친밀도', '#ef7b72', 'heart') +
          '</div>',
        'card',
      ) +
      '<div class="quick">' +
      ['먹이', '쓰다듬기', '놀아주기', '더보기']
        .map((t, i) =>
          b(['food', 'pet', 'play', 'more'][i], ico(['food', 'hand', 'ball', 'more'][i]) + t),
        )
        .join('') +
      '</div>' +
      notice(message)
    );
  }
  function book() {
    let body = '';
    if (tab === 0 || tab === 2) {
      const entries = s.pets.map((p, i) => ({ p, i })).filter(({ p }) => tab === 0 || p.job);
      const count = entries.length,
        last = Math.max(0, Math.ceil(count / 8) - 1);
      bookPage = Math.min(bookPage, last);
      body = label((tab === 0 ? '보유 동물 ' : '직업 엔딩 ') + count + '마리');
      body += entries
        .slice(bookPage * 8, bookPage * 8 + 8)
        .map(({ p, i }) =>
          row(
            'pet:' + i,
            foxIcon(i === s.active ? 0 : 2),
            esc(p.name),
            '여우 · ' + stage(p),
            i === s.active ? badge('함께 있음') : svg('go'),
            i === s.active ? 'active' : '',
          ),
        )
        .join('');
      if (last)
        body +=
          '<div class="spread">' +
          b('prev', '이전', '', bookPage ? '' : 'disabled') +
          (bookPage + 1) +
          ' / ' +
          (last + 1) +
          b('next', '다음', '', bookPage === last ? 'disabled' : '') +
          '</div>';
      if (!tab)
        body +=
          adopt() +
          note('이름을 누르면 다른 동물을 데려올 수 있어요. 도감에 있어도 직업 효과는 유지돼요.');
      else if (!count) body += note('교육을 마친 여우의 직업이 여기에 기록돼요.');
    } else if (tab === 1) {
      body =
        label('발견한 생물 ' + (s.pets.length ? 1 : 0) + ' / 22') +
        '<div class="tilegrid">' +
        species
          .map((t) =>
            t === '여우'
              ? b('tab:0', foxIcon(0) + '여우', 'tile')
              : '<div class="item inline" style="padding:12px;color:#766050">' + t + ' · 준비 중</div>',
          )
          .join('') +
        '</div>';
    } else
      body =
        Object.keys(jobs)
          .map(
            (j) =>
              '<div class="summary"><strong>' +
              (j === 'farm' ? '작물 재배' : '탐험') +
              ' 시간 −' +
              bonus(s, j) +
              '%</strong><p>' +
              jobs[j] +
              ' 엔딩 ' +
              s.pets.filter((p) => p.job === j).length +
              '마리</p></div>',
          )
          .join('') + note('한 마리당 5%, 직업별 최대 50%까지 줄어요. 다음 재배와 탐험부터 적용돼요.');
    return (
      '<div class="tabs">' +
      cats
        .map((t, i) => b('tab:' + i, t, i === tab ? 'on' : '', 'aria-pressed="' + (tab === i) + '"'))
        .join('') +
      '</div>' +
      body
    );
  }
  const countdown = (t) => '<span data-until="' + t + '">' + due(t) + '</span>';
  function activities() {
    if (place !== -1) return room();
    const planted = s.plots.filter(Boolean);
    const ready = planted.filter((p) => phase(p) === 3).length;
    return (
      label('오늘 할 일') +
      (planted.length
        ? row(
            'act:0',
            ico('act'),
            '텃밭',
            '심은 밭 ' + planted.length + ' / ' + s.plots.length + '칸',
            badge(ready ? '수확 ' + ready + '칸' : '자라는 중', !!ready),
          )
        : '') +
      row(
        'act:0',
        ico('apple'),
        '사과나무',
        '한 번에 사과 3개',
        badge(s.ripe > Date.now() ? countdown(s.ripe) : '수확 가능', s.ripe <= Date.now()),
      ) +
      (s.trip
        ? row(
            'act:2',
            ico('star'),
            routes[s.route].name + ' 탐험',
            s.trip > Date.now() ? countdown(s.trip) : '탐험 완료',
            badge(s.trip <= Date.now() ? '보상 받기' : '탐험 중'),
          )
        : '') +
      label('활동 선택') +
      '<div class="tilegrid">' +
      slots
        .map(([k, t, h], i) => b('act:' + i, ico(k) + t + '<small>' + h + '</small>', 'tile'))
        .join('') +
      '</div>'
    );
  }
  const foods = () =>
    ['apples', 'pies', ...names, 'stew', 'jam', 'bread']
      .filter((k) => s[k] || k === 'apples')
      .map((k) =>
        row(
          'eat:' + k,
          itemIcon(k),
          goods[k].name + ' × ' + s[k],
          '포만감 +' + goods[k].fill,
          badge(s[k] ? '먹이기' : '없음'),
        ),
      )
      .join('');
  function bag() {
    return (
      label('먹이') +
      foods() +
      label('텃밭 용품') +
      names.map((k) => pair(crops[k].name + ' 씨앗', s.seeds[k] + '개')).join('') +
      pair('비료', s.fertilizer + '개') +
      b('act:0', '텃밭 열기', 'secondary') +
      b('act:4', '부엌 열기', 'secondary') +
      b('act:3', '상점 열기', 'secondary')
    );
  }
  function stopAlarm() {
    clearTimeout(alarm);
  }
  function schedule() {
    stopAlarm();
    if (document.hidden || page !== 1 || !$('#shade').hidden) return;
    const now = Date.now(),
      times = [];
    if (place === -1 || place === 0) times.push(s.ripe);
    if (place === -1 || place === 2) times.push(s.trip);
    if (place === -1) for (const p of s.plots) if (p) times.push(p.end);
    if (place === 0) for (const p of s.plots) if (p) times.push(nextStage(p, now));
    const remaining = Math.min(...times.filter((t) => t > now));
    if (remaining !== Infinity)
      alarm = setTimeout(
        () => {
          if (!document.hidden) {
            if (remaining <= Date.now()) render(true);
            else {
              for (const el of root.querySelectorAll('[data-until]'))
                el.textContent = due(Number(el.dataset.until));
              schedule();
            }
          }
        },
        Math.min($('main [data-until]') ? 1000 : Infinity, remaining - now + 20),
      );
  }
  function render(preserve = false) {
    pendingVisit = null;
    cancelLesson();
    if (page !== 1) place = -1;
    const y = preserve ? $('main').scrollTop : 0;
    s = current();
    fx.reset();
    $('#shade').hidden = true;
    $('#sheet').replaceChildren();
    for (const q of ['header', 'main', 'nav']) $(q).inert = false;
    $('header').innerHTML =
      '<h1>' +
      ico('leaf', 28) +
      (place >= 0 ? slots[place][1] : page ? navs[page] : '작은 정원') +
      '</h1><span class="coins">' +
      ico('coin', 20) +
      '<span id="balance">' +
      gold(s.coins) +
      '</span></span>' +
      b('settings', svg('gear'), '', 'aria-label="설정"') +
      b('exit', svg('close'), '', 'aria-label="닫기"');
    $('nav').innerHTML = navs
      .map((t, i) =>
        b(
          'nav:' + i,
          ico(['home', 'act', 'bag', 'book'][i], 24) + t,
          '',
          page === i ? 'aria-current="page"' : '',
        ),
      )
      .join('');
    $('main').classList.toggle('trading', place === 3 || place === 4);
    $('main').innerHTML = '<div>' + [home, activities, bag, book][page]() + '</div>';
    $('main').scrollTop = y;
    paint(root, src);
    if (place >= 0) scenes.drawPlace($('#place-art'), s, src, place);
    if (!page) {
      garden($('#garden'), s.theme);
      fx.idle();
    }
    schedule();
  }
  function modal(title, body) {
    pendingVisit = null;
    cancelLesson();
    if ($('#shade').hidden) focusOld = root.activeElement;
    stopAlarm();
    fx.reset();
    $('#shade').hidden = false;
    for (const q of ['header', 'main', 'nav']) $(q).inert = true;
    $('#sheet').innerHTML =
      '<div class="spread sheethead"><h2 id="sTitle">' +
      title +
      '</h2>' +
      b('dismiss', svg('close'), '', 'aria-label="창 닫기"') +
      '</div><div class="stack">' +
      body +
      '</div>';
    paint($('#sheet'), src);
    $('#sheet button').focus({ preventScroll: true });
    $('#sheet').scrollTop = 0;
  }
  function dismiss() {
    $('#shade').hidden = true;
    $('#sheet').replaceChildren();
    for (const q of ['header', 'main', 'nav']) $(q).inert = false;
    if (page === 1) render(true);
    else {
      focusOld?.focus({ preventScroll: true });
      fx.idle();
    }
  }
  function feedback(msg, what, symbol) {
    message = msg;
    if (page || !$('#shade').hidden) {
      page = 0;
      render();
    } else {
      const view = document.createElement('template');
      view.innerHTML = home();
      for (const q of ['.card', '.notice']) $(q).replaceWith(view.content.querySelector(q));
      paint($('.card'), src);
      paint($('.notice'), src);
    }
    fx.play(what, symbol);
  }
  function detail(i) {
    const p = s.pets[i];
    modal(
      esc(p.name) + ' · 여우',
      '<div class="inline">' +
        foxIcon(0) +
        badge(stage(p), !!p.job) +
        '</div><div>' +
        pair('포만감', p.food + ' / 100') +
        pair('친밀도', p.love + ' / 100') +
        pair('텃밭 수업 / 숲 수업', p.farm + '회 / ' + p.scout + '회') +
        pair('직업', jobs[p.job] || '육성 중') +
        '</div>' +
        (i === s.active
          ? b('rename', '이름 바꾸기', 'secondary') + primary('act:1', '교육과 엔딩')
          : note('지금 함께 있는 동물은 도감에 남아요.') + back('take:' + i, '정원에 데려오기')),
    );
  }
  let pendingVisit = null,
    place = -1,
    route = 'forest',
    storeTab = 0,
    result = '',
    lessonTimer = null;
  function cancelLesson() {
    clearTimeout(lessonTimer);
    lessonTimer = null;
  }
  const canvas = (h) =>
    '<canvas id="place-art" width="180" height="' + h + '" aria-hidden="true"></canvas>';
  const status = () => (result ? notice(result) : '');
  const itemIcon = (k) => ico(goods[k].icon || k);
  function farmView() {
    const h = scenes.fieldHeight(s.plots.length),
      ripe = s.ripe <= Date.now(),
      cost = priceOfRow(s);
    const tiles = s.plots
      .map((p, i) => {
        const [x, y] = scenes.center(i),
          done = phase(p) === 3;
        const desc = !p
          ? '빈 밭'
          : (done ? quality[p.grade] : '') +
            crops[p.crop].name +
            ' ' +
            ['씨앗', '새싹', '성장 중', '수확 가능'][phase(p)];
        return b(
          'plot:' + i,
          done ? '<span>수확</span>' : '',
          'bed' + (done ? ' ready' : ''),
          'aria-label="' +
            (i + 1) +
            '번 ' +
            desc +
            '" style="left:' +
            ((x - 24) / 180) * 100 +
            '%;top:' +
            ((y - 16) / h) * 100 +
            '%;height:' +
            (33 / h) * 100 +
            '%"',
        );
      })
      .join('');
    return (
      '<div class="place-art field">' +
      canvas(h) +
      b(
        'harvest',
        '<span>' + (ripe ? '사과 3개 따기' : countdown(s.ripe)) + '</span>',
        'orchard',
        'style="height:' + (44 / h) * 100 + '%" ' + (ripe ? '' : 'disabled'),
      ) +
      tiles +
      '</div>' +
      notice(result || '빈 밭을 누르면 씨앗을 심을 수 있어요.') +
      '<div class="spread"><b>내 씨앗</b>' +
      names.map((k) => '<span class="inline">' + ico(k, 20) + s.seeds[k] + '</span>').join('') +
      '</div>' +
      '<div class="tilegrid">' +
      b('act:3', '씨앗 구입', 'secondary') +
      b('expand', '밭 확장', 'secondary', Number.isFinite(cost) ? '' : 'disabled') +
      '</div>'
    );
  }
  function plot(i) {
    const p = s.plots[i];
    if (!p)
      return modal(
        '씨앗 고르기 · ' + (i + 1) + '번 밭',
        names
          .map((k) =>
            row(
              'sow:' + i + ':' + k,
              itemIcon(k),
              crops[k].name + ' 씨앗 × ' + s.seeds[k],
              seconds(duration(s, 'farm', crops[k].sec)) + ' 후 수확',
              badge(s.seeds[k] ? '심기' : '상점'),
            ),
          )
          .join('') + note('대왕 작물은 3개, 황금 작물은 2개를 수확해요.'),
      );
    if (phase(p) === 3) {
      if (commit('pick', { index: i }))
        return update(quality[p.grade] + crops[p.crop].name + ' 수확!  +' + yieldSize[p.grade] + '개');
      return render(true);
    }
    const boost = (kind, text, rate) =>
      b(
        kind + ':' + i,
        p[kind] ? text + ' 완료' : text + ' · 최대 ' + seconds(p.ms * rate) + ' 단축',
        'secondary',
        p[kind] ? 'disabled' : '',
      );
    modal(
      crops[p.crop].name + ' · ' + (i + 1) + '번 밭',
      '<div class="inline">' +
        itemIcon(p.crop) +
        '<strong><span id="stage">' +
        ['씨앗', '새싹', '성장 중', '수확 가능'][phase(p)] +
        '</span> · ' +
        countdown(p.end) +
        '</strong></div>' +
        boost('water', '물 주기', 0.15) +
        (s.fertilizer || p.fertilize
          ? boost('fertilize', '비료 주기', 0.3)
          : b('act:3', '비료 사러 가기', 'secondary')) +
        note('물과 비료는 각각 한 번씩 쓸 수 있어요. 비료 ' + s.fertilizer + '개 보유.'),
    );
    watchPlot(i);
  }
  function watchPlot(i) {
    stopAlarm();
    if (document.hidden) return;
    const p = s.plots[i],
      el = $('#sheet [data-until]');
    if (!el) return;
    alarm = setTimeout(
      () => {
        if (document.hidden) return;
        if (Date.now() >= p.end) {
          result = '수확할 때가 됐어요. 다 자란 작물을 눌러 주세요.';
          render(true);
          return;
        }
        $('#stage').textContent = ['씨앗', '새싹', '성장 중', '수확 가능'][phase(p)];
        el.textContent = due(p.end);
        watchPlot(i);
      },
      Math.min(1000, Math.max(1, p.end - Date.now())),
    );
  }
  function study() {
    const p = pet(),
      n = p.farm + p.scout;
    const art = canvas(108);
    if (p.job)
      return (
        art +
        notice(jobs[p.job] + ' 엔딩을 봤어요.') +
        note('교육을 마쳤어요. 정원에서 계속 돌볼 수 있어요.') +
        primary('buff', '직업 효과 보기')
      );
    return (
      art +
      '<div class="spread"><h3>' +
      nick() +
      '의 수업　' +
      n +
      ' / 5</h3>' +
      badge('친밀도 ' + p.love) +
      '</div>' +
      '<div id="study-feedback">' +
      notice(result || '수업 5회와 친밀도 10을 채워요.') +
      '</div>' +
      (n < 5
        ? row('lesson:farm', ico('act'), '텃밭 수업 · ' + p.farm + '회', '농부 · 작물 재배 시간 단축') +
          row('lesson:scout', ico('star'), '숲 수업 · ' + p.scout + '회', '탐험가 · 탐험 시간 단축') +
          note('수업마다 포만감이 10 줄어요. 더 많이 공부한 분야가 최종 직업이 돼요.')
        : pair('예정 직업', p.farm > p.scout ? '농부' : '탐험가') +
          (p.love < 10
            ? primary('nav:0', '정원에서 친밀도 올리기')
            : primary('confirmJob', '직업 선택 확인')))
    );
  }
  function learn(k) {
    if (lessonTimer !== null || !commit('lesson', k)) return;
    result =
      (k === 'farm' ? '텃밭' : '숲') + ' 수업 완료! ' + (k === 'farm' ? '재배' : '탐험') + ' 지식 +1';
    if (s.reduce) {
      render(true);
      return;
    }
    const art = $('#place-art'),
      feedback = $('#study-feedback');
    let step = 0;
    root.querySelectorAll('[data-a^="lesson:"]').forEach((el) => (el.disabled = true));
    function next() {
      if (!art.isConnected || document.hidden) return cancelLesson();
      if (++step > 12) {
        cancelLesson();
        return render(true);
      }
      if ([1, 4, 7, 10].includes(step)) {
        feedback.innerHTML = notice(
          step === 1
            ? '책장을 넘겨요.'
            : step === 4
              ? '꾸벅… 잠깐 졸았어요.'
              : step === 7
                ? '다시 귀를 쫑긋 세우고 집중해요.'
                : result,
        );
        paint(feedback, src);
      }
      scenes.drawPlace(art, s, src, 1, step, k);
      lessonTimer = setTimeout(next, 150);
    }
    next();
  }
  function mapView() {
    const key = s.trip ? s.route : route,
      r = routes[key];
    return (
      '<div class="place-art">' +
      canvas(130) +
      Object.entries(scenes.destinations)
        .map(([id, [x, y]]) =>
          b(
            'route:' + id,
            '<span>' + routes[id].name + '</span>',
            'pin',
            'style="left:' +
              (x / 180) * 100 +
              '%;top:' +
              (y / 130) * 100 +
              '%" aria-pressed="' +
              (id === key) +
              '" ' +
              (s.trip && id !== key ? 'disabled' : ''),
          ),
        )
        .join('') +
      '</div>' +
      status() +
      '<div class="spread"><h3>' +
      r.name +
      '</h3>' +
      badge(s.trip ? (s.trip > Date.now() ? '탐험 중' : '도착') : '탐험 가능') +
      '</div>' +
      pair('보상', goods[r.item].name + ' ' + r.count + '개 · ' + r.coins + '코인') +
      (s.trip
        ? s.trip > Date.now()
          ? notice(countdown(s.trip))
          : primary('claim', '탐험 보상 받기')
        : primary('depart', '출발 · ' + seconds(duration(s, 'scout', r.sec)))) +
      '<small>지도의 이름표를 눌러 목적지를 골라요. 탐험 중에도 정원에서 놀 수 있어요.</small>'
    );
  }
  function shop() {
    const entries = storeTab
      ? Object.keys(goods).filter((k) => goods[k].sell)
      : [...names, 'fertilizer', 'apples'];
    return (
      canvas(108) +
      '<div class="tabs halves">' +
      ['구매', '판매']
        .map((t, i) =>
          b('store:' + i, t, i === storeTab ? 'on' : '', 'aria-pressed="' + (i === storeTab) + '"'),
        )
        .join('') +
      '</div>' +
      notice(result || (storeTab ? '팔 물건을 누르면 1개씩 팔아요.' : '살 물건을 누르면 1개씩 사요.')) +
      entries
        .map((k) => {
          const item = goods[k],
            seed = !storeTab && names.includes(k);
          const price = storeTab ? item.sell : item.price;
          return row(
            (storeTab ? 'sell' : seed ? 'seed' : 'buy') + ':' + k,
            itemIcon(k),
            item.name + (seed ? ' 씨앗' : ''),
            '보유 ' + (seed ? s.seeds[k] : s[k]) + '개',
            badge(price + '코인 · ' + (storeTab ? '팔기' : '사기'), !storeTab),
          );
        })
        .join('') +
      b('act:0', '텃밭으로', 'secondary')
    );
  }
  function kitchen() {
    return (
      canvas(108) +
      notice(result || '재료 2개로 간식을 만들어요.') +
      label('레시피') +
      Object.entries(meals)
        .map(([key, m]) =>
          row(
            'cook:' + key,
            itemIcon(key),
            m.name,
            goods[m.ingredient].name + ' ' + s[m.ingredient] + ' / 2개 · 포만감 +' + m.fill,
            badge(s[m.ingredient] >= 2 ? '만들기' : '재료 부족', s[m.ingredient] >= 2),
          ),
        )
        .join('') +
      b('act:0', '텃밭으로', 'secondary')
    );
  }
  async function visit(i) {
    try {
      if (i === 5)
        return modal(
          '정원 꾸미기',
          pair('현재 풍경', s.theme ? '노을빛 정원' : '햇살 정원') +
            primary('theme', s.theme ? '햇살 정원으로' : '노을빛 정원으로'),
        );
      if (i === 1 && !pet()) return action('adopt');
      if (!scenes) {
        const request = (pendingVisit = {});
        scenes = await import('./scenes.js');
        if (controller.signal.aborted || pendingVisit !== request) return;
      }
      place = i;
      page = 1;
      result = '';
      storeTab = 0;
      route = s.route;
      render();
    } catch (error) {
      report(error);
    }
  }
  function room() {
    return (
      '<div class="spread room-head">' +
      b('nav:1', '‹ 활동', 'secondary') +
      '<small>' +
      slots[place][2] +
      '</small></div>' +
      [farmView, study, mapView, shop, kitchen][place]()
    );
  }
  function update(text) {
    result = text;
    render(true);
  }
  function errands(a, v, k) {
    const i = Number(v);
    switch (a) {
      case 'plot':
        return plot(i);
      case 'sow':
        if (!s.seeds[k]) return visit(3);
        if (commit(a, { index: i, crop: k })) return update(crops[k].name + ' 씨앗을 심었어요.');
        return render(true);
      case 'water':
      case 'fertilize':
        if (!commit(a, { index: i })) return render(true);
        return update(
          (a === 'water' ? '물을 줬어요.' : '비료를 줬어요.') +
            (phase(s.plots[i]) === 3 ? ' 수확할 수 있어요!' : ''),
        );
      case 'expand':
        return modal(
          '텃밭 늘리기',
          note(priceOfRow(s) + '코인으로 밭 3칸을 추가해요. 지금 심은 작물은 그대로 남아요.') +
            (s.coins < priceOfRow(s)
              ? primary('dismiss', '코인이 부족해요')
              : back('addRow:' + s.plots.length, '3칸 늘리기')),
        );
      case 'addRow':
        return commit('expand', i) ? update('밭이 3칸 늘어났어요.') : dismiss();
      case 'harvest':
        if (commit(a)) return update('사과 3개를 땄어요.');
        return render(true);
      case 'lesson':
        return learn(v);
      case 'confirmJob':
        return modal(
          '직업 확정',
          note('엔딩을 보면 직업은 바꿀 수 없어요. 계속 돌보거나 도감에서 불러올 수 있어요.') +
            back('graduate', '직업 확정하기'),
        );
      case 'route':
        route = v;
        result = '';
        return render(true);
      case 'depart':
        if (commit(a, route)) return update(routes[route].name + ' 탐험을 시작했어요.');
        return render(true);
      case 'claim': {
        const r = routes[s.route];
        if (commit(a))
          return update(goods[r.item].name + ' ' + r.count + '개와 ' + r.coins + '코인을 받았어요.');
        return render(true);
      }
      case 'store':
        storeTab = i;
        result = '';
        return render();
      case 'cook':
      case 'seed':
      case 'buy':
      case 'sell': {
        const name = goods[v].name + (a === 'seed' ? ' 씨앗' : '');
        if (!commit(a, v))
          return update(
            a === 'cook'
              ? '재료가 부족해요.'
              : a === 'sell'
                ? '판매할 물건이 없어요.'
                : '코인이 부족해요.',
          );
        return update(
          name + ' 1개 ' + (a === 'cook' ? '완성!' : a === 'sell' ? '판매 완료' : '구매 완료'),
        );
      }
    }
  }
  function action(id) {
    const [a, v, key] = id.split(':'),
      i = Number(v);
    if (a === 'dismiss') return dismiss();
    if (a === 'exit') return close();
    if (a === 'nav' || a === 'buff') {
      place = -1;
      page = a === 'buff' ? 3 : i;
      tab = a === 'buff' ? 3 : 0;
      bookPage = 0;
      return render();
    }
    if (a === 'tab') {
      tab = i;
      bookPage = 0;
      return render();
    }
    if (a === 'prev' || a === 'next') {
      bookPage += a === 'next' ? 1 : -1;
      return render();
    }
    if (a === 'settings')
      return modal(
        '설정',
        [
          ['reduce', '동작 줄이기'],
          ['auto', '답변 대기 중 자동 열기'],
        ]
          .map(([key, t]) =>
            b(
              key,
              t + '<span class="toggle ' + (s[key] ? 'y' : '') + '"></span>',
              'spread fact',
              'role="switch" aria-checked="' + s[key] + '"',
            ),
          )
          .join('') +
          note(
            '일반 답변 한 건당 5코인을 받아요. 농장은 모든 대화에서 공유하며 실리태번 설정에 저장돼요.',
          ) +
          '<small>작은 정원 0.2.0 · 여우 편</small>',
      );
    if (a === 'auto' || a === 'reduce') {
      commit(a);
      return action('settings');
    }
    if (a === 'adopt' || a === 'rename') {
      const rename = a === 'rename';
      modal(
        rename ? '이름 바꾸기' : '여우 입양하기',
        '<div class="inline">' +
          foxIcon(0) +
          '<label>이름<input id="name" autocomplete="off" maxlength="12" value="' +
          (rename ? nick() : s.pets.length ? '노을' : '단풍') +
          '"></label></div>' +
          note('이름은 1~12자로 지어 주세요. 나중에 바꿀 수 있어요.') +
          back('name:' + a, rename ? '변경하기' : '함께 지내기'),
      );
      return;
    }
    if (a === 'name') {
      if (!commit(v, $('#name').value)) return $('#name').focus();
      return feedback(
        v === 'adopt' ? '새 친구가 정원에 도착했어요!' : '새 이름을 기억했어요.',
        'pet',
        'heart',
      );
    }
    if (a === 'act') return visit(i);
    if (
      [
        'plot',
        'sow',
        'water',
        'fertilize',
        'expand',
        'addRow',
        'harvest',
        'lesson',
        'confirmJob',
        'route',
        'depart',
        'claim',
        'store',
        'cook',
        'seed',
        'buy',
        'sell',
      ].includes(a)
    )
      return errands(a, v, key);
    if (a === 'theme') {
      commit(a);
      page = 0;
      return render();
    }
    if (a === 'pet' && v !== undefined) return detail(i);
    if (!pet()) return action('adopt');
    if (a === 'take' && commit(a, i)) return feedback('정원에 반가운 친구가 왔어요.', 'pet', 'leaf');

    if (a === 'graduate' && commit(a)) {
      render(true);
      return modal(
        '새로운 엔딩',
        notice(jobs[pet().job] + '의 꿈을 이뤘어요!') +
          note('이제 도감에 직업이 기록돼요. 언제든 다시 데려와 놀 수 있어요.') +
          primary('buff', '버프 확인하기'),
      );
    }
    if (a === 'info') return detail(s.active);
    if (a === 'food')
      return modal(
        '먹이 주기',
        foods() +
          note(
            pet().food >= 100
              ? '이미 배가 불러요. 먹이는 줄어들지 않아요.'
              : '현재 포만감 ' + pet().food + ' / 100',
          ) +
          b('act:3', '상점 열기', 'secondary'),
      );
    if (a === 'eat') {
      if (!commit('feed', v))
        return modal(
          '먹이 주기',
          note(
            pet().food >= 100
              ? '배가 불러요. 먹이는 그대로예요.'
              : '이 먹이가 없어요. 가방을 확인해 주세요.',
          ) + primary('dismiss', '확인'),
        );
      return feedback(
        v === 'apples' ? '사과를 아삭아삭 먹어요.' : goods[v].name + ' 한입, 맛있어요!',
        'eat',
        goods[v].icon || v,
      );
    }
    if (a === 'pet' || a === 'play') {
      commit(a);
      return feedback(
        a === 'pet' ? '손바닥에 볼을 부벼요.' : '신나서 폴짝폴짝 뛰어요!',
        a,
        a === 'pet' ? 'heart' : 'ball',
      );
    }
    if (a === 'more')
      return modal(
        '더보기',
        row('sleep', ico('moon'), '쉬기', '잠시 눈을 붙여요.') +
          row('act:5', ico('home'), '정원 꾸미기', '풍경 바꾸기') +
          row('nav:3', ico('book'), '동물 바꾸기', '내 동물 목록 열기'),
      );
    if (a === 'sleep') return feedback('가만히 눈을 감고 졸고 있어요.', 'sleep', 'moon');
  }
  function close() {
    if (controller.signal.aborted) return;
    cancelLesson();
    controller.abort();
    stopAlarm();
    fx.destroy();
    if (box.open) box.close();
    host.remove();
    onClose();
  }
  function reward() {
    s = current();
    $('#balance').textContent = gold(s.coins);
    $('#arrival').hidden = false;
  }
  root.addEventListener('click', (ev) => {
    ev.stopPropagation();
    try {
      if (ev.target === box) return close();
      if (ev.target === $('#shade')) return dismiss();
      const el = ev.target.closest('[data-a]');
      if (el && !el.disabled) action(el.dataset.a);
    } catch (err) {
      report(err);
    }
  });
  box.addEventListener('cancel', (ev) => {
    ev.preventDefault();
    if ($('#shade').hidden && place >= 0) action('nav:1');
    else if ($('#shade').hidden) close();
    else dismiss();
  });
  box.addEventListener('close', close);
  root.addEventListener('keydown', (ev) => {
    ev.stopPropagation();
    if (ev.target.id === 'name' && ev.key === 'Enter' && !ev.isComposing) {
      ev.preventDefault();
      $('#sheet .primary').click();
    }
  });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) {
        stopAlarm();
        cancelLesson();
        fx.reset();
      } else if ($('#shade').hidden) {
        if (page === 1) render(true);
        else fx.idle();
      } else if (place === 0 && $('#sheet [data-until]')) dismiss();
    },
    opts,
  );
  window.addEventListener(
    'resize',
    () => {
      if ($('#garden')) {
        fx.reset();
        garden($('#garden'), s.theme);
        fx.idle();
      }
    },
    opts,
  );
  try {
    document.body.append(host);
    box.showModal();
    render();
  } catch (err) {
    close();
    throw err;
  }
  return { reward, close };
}
