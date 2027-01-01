import { ico, svg, paint, foxIcon, garden, motion } from './art.js';
import { stage, restore, jobs, bonus, duration, change, species } from './game.js';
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
  ['act', '텃밭', '사과 수확'],
  ['book', '교육', '재능과 직업'],
  ['star', '탐험', '숲길 산책'],
  ['coin', '상점', '구매와 판매'],
  ['food', '부엌', '파이 만들기'],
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
              (j === 'farm' ? '사과 재배' : '숲길 탐험') +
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
    return (
      label('오늘 할 일') +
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
            '숲길 탐험',
            countdown(s.trip),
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
    row(
      'eat:apples',
      ico('apple'),
      '사과 × ' + s.apples,
      '포만감 +15',
      badge(s.apples ? '먹이기' : '없음'),
    ) +
    row(
      'eat:pies',
      ico('food'),
      '사과 파이 × ' + s.pies,
      '포만감 +35',
      badge(s.pies ? '먹이기' : '없음'),
    );
  function bag() {
    return (
      label('먹이') +
      foods() +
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
      remaining = Math.min(...[s.ripe, s.trip].filter((t) => t > now));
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
        Math.min(1000, remaining - now + 30),
      );
  }
  function render(preserve = false) {
    const y = preserve ? $('main').scrollTop : 0;
    s = current();
    fx.reset();
    $('#shade').hidden = true;
    $('#sheet').replaceChildren();
    for (const q of ['header', 'main', 'nav']) $(q).inert = false;
    $('header').innerHTML =
      '<h1>' +
      ico('leaf', 28) +
      (page ? navs[page] : '작은 정원') +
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
    $('main').innerHTML = '<div>' + [home, activities, bag, book][page]() + '</div>';
    $('main').scrollTop = y;
    paint(root, src);
    if (!page) {
      garden($('#garden'), s.theme);
      fx.idle();
    }
    schedule();
  }
  function modal(title, body) {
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
  function learning() {
    if (!pet()) return action('adopt');
    const p = pet(),
      n = p.farm + p.scout;
    if (p.job)
      return modal(
        '교육 완료',
        notice(jobs[p.job] + ' 엔딩을 봤어요.') +
          note('계속 먹이고 놀아 줄 수 있어요. 직업은 변하지 않아요.') +
          primary('buff', '직업 효과 보기'),
      );
    modal(
      '교육 · ' + n + ' / 5',
      note(
        '수업 다섯 번과 친밀도 10을 채우면 더 많이 배운 분야로 직업이 정해져요. 수업마다 포만감이 10 줄어요.',
      ) +
        pair('친밀도', p.love + ' / 100') +
        (n < 5
          ? row(
              'lesson:farm',
              ico('act'),
              '텃밭 수업 · ' + p.farm + '회',
              '농부 · 사과 재배 시간 단축',
            ) +
            row('lesson:scout', ico('star'), '숲 수업 · ' + p.scout + '회', '탐험가 · 탐험 시간 단축')
          : notice('예정 직업 · ' + (p.farm > p.scout ? '농부' : '탐험가')) +
            (p.love < 10
              ? primary('nav:0', '정원에서 친밀도 올리기')
              : back('graduate', '직업 확정하기'))),
    );
  }
  function activity(i) {
    if (i === 0)
      return modal(
        '텃밭',
        note('사과 3개를 따면 다음 열매가 열리기까지 ' + seconds(duration(s, 'farm')) + '가 걸려요.') +
          (s.ripe <= Date.now()
            ? primary('harvest', '사과 수확하기')
            : b('act:0', due(s.ripe) + ' · 다시 확인', 'secondary')),
      );
    if (i === 1) return learning();
    if (i === 2)
      return modal(
        '숲길 탐험',
        note('숲길을 둘러보고 사과 2개와 25코인을 받아요. 기다리는 동안에도 돌볼 수 있어요.') +
          (s.trip > Date.now()
            ? b('act:2', due(s.trip) + ' · 다시 확인', 'secondary')
            : primary('trip', s.trip ? '보상 받기' : '출발 · ' + seconds(duration(s, 'scout')))),
      );
    if (i === 3)
      return modal(
        '상점',
        pair('보유 코인', s.coins) +
          primary('buy', '사과 1개 구매 · 10코인', s.coins < 10) +
          b('sell', '파이 1개 판매 · 15코인', 'secondary', s.pies ? '' : 'disabled'),
      );
    if (i === 4)
      return modal(
        '부엌',
        note('사과 2개로 파이 하나를 만들어요. 현재 사과 ' + s.apples + '개를 갖고 있어요.') +
          primary('cook', '사과 파이 만들기', s.apples < 2) +
          b('act:0', '텃밭으로', 'secondary'),
      );
    if (i === 5)
      return modal(
        '정원 꾸미기',
        pair('현재 풍경', s.theme ? '노을빛 정원' : '햇살 정원') +
          primary('theme', s.theme ? '햇살 정원으로' : '노을빛 정원으로'),
      );
  }
  function action(id) {
    const [a, v] = id.split(':'),
      i = Number(v);
    if (a === 'dismiss') return dismiss();
    if (a === 'exit') return close();
    if (a === 'nav' || a === 'buff') {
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
          '<small>작은 정원 0.1.0 · 여우 편</small>',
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
    if (a === 'act') return activity(i);
    if (['harvest', 'buy', 'sell', 'cook', 'trip'].includes(a)) {
      const starting = a === 'trip' && !s.trip;
      if (!commit(a)) return dismiss();
      render(true);
      return modal(
        '활동',
        notice(
          {
            harvest: '사과 3개를 수확했어요.',
            buy: '사과 1개를 샀어요.',
            sell: '파이를 팔아 15코인을 받았어요.',
            cook: '따끈한 파이가 완성됐어요!',
            trip: starting ? '숲길 탐험을 시작했어요.' : '사과 2개와 25코인을 받았어요.',
          }[a],
        ) + primary('dismiss', '확인'),
      );
    }
    if (a === 'theme') {
      commit(a);
      page = 0;
      return render();
    }
    if (a === 'pet' && v !== undefined) return detail(i);
    if (!pet()) return action('adopt');
    if (a === 'take' && commit(a, i)) return feedback('정원에 반가운 친구가 왔어요.', 'pet', 'leaf');
    if (a === 'lesson' && commit(a, v)) return learning();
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
      if (!commit(v))
        return modal(
          '먹이 주기',
          note(
            pet().food >= 100
              ? '배가 불러요. 먹이는 그대로예요.'
              : '이 먹이가 없어요. 가방을 확인해 주세요.',
          ) + primary('dismiss', '확인'),
        );
      return feedback(
        v === 'apples' ? '사과를 아삭아삭 먹어요.' : '파이를 한입 베어 물어요.',
        'eat',
        v === 'apples' ? 'apple' : 'food',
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
    if ($('#shade').hidden) close();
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
        fx.reset();
      } else if ($('#shade').hidden) {
        if (page === 1) render(true);
        else fx.idle();
      }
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
