// SillyTavern bridge. The game and artwork load only on first use.
const context = () => globalThis.SillyTavern.getContext();
const key = 'littleGarden';
const settings = () => context().extensionSettings[key];
const defaults = () => ({
  version: 1,
  coins: 60,
  auto: false,
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
});
function write(next) {
  const ctx = context();
  const prev = ctx.extensionSettings[key];
  if (prev != null && prev.version !== 1) throw Error('Unsupported save version');
  ctx.extensionSettings[key] = next;
  try {
    ctx.saveSettingsDebounced();
  } catch (error) {
    ctx.extensionSettings[key] = prev;
    throw error;
  }
}
let panel,
  opening = false,
  pending,
  replay = false;
const rewarded = new WeakSet();
function report(err) {
  console.error('[LittleGarden]', err);
  globalThis.toastr?.error(
    '정원 열기 또는 저장에 실패했어요. 새로고침 후 다시 시도해 주세요.',
    '작은 정원',
  );
}
async function openGarden(request = null) {
  if (opening || panel) return;
  opening = true;
  try {
    const { mount, loadResources } = await import('./garden.js');
    const resources = await loadResources();
    if (request && (request !== pending || document.hidden)) return;
    panel = mount({
      resources,
      read: () => settings() ?? defaults(),
      write,
      report,
      onClose() {
        panel = null;
      },
    });
  } catch (err) {
    report(err);
  } finally {
    opening = false;
  }
}
function install() {
  const menu = document.getElementById('extensionsMenu');
  if (!menu || document.getElementById('little-garden-menu')) return;
  const entry = document.createElement('div');
  entry.id = 'little-garden-menu';
  entry.className = 'list-group-item flex-container flexGap5 interactable';
  entry.tabIndex = 0;
  entry.setAttribute('role', 'button');
  entry.innerHTML =
    '<i class="fa-solid fa-seedling extensionsMenuExtensionButton" aria-hidden="true"></i><span>작은 정원</span>';
  entry.addEventListener('click', () => void openGarden());
  entry.addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      entry.click();
    }
  });
  menu.append(entry);
  const { eventSource: events, eventTypes: e } = context();
  const on = (name, fn) => {
    if (name) events.on(name, fn);
  };
  const normal = (type) => !type || type === 'normal' || type === 'group_chat';
  on(e.GENERATION_AFTER_COMMANDS, (type, options, dry) => {
    if (dry) return;
    replay = ['regenerate', 'swipe', 'continue'].includes(type);
    if (!normal(type)) {
      pending = null;
      return;
    }
    pending = {};
    if (settings()?.auto && !document.hidden) void openGarden(pending);
  });
  const clear = () => {
    pending = null;
    replay = false;
  };
  on(e.GENERATION_STOPPED, clear);
  on(e.CHAT_CHANGED, clear);
  on(e.GENERATION_ENDED, clear);
  on(e.MESSAGE_RECEIVED, (index, type) => {
    if (replay || !normal(type)) return;
    const msg = context().chat?.[index];
    if (!msg || msg.is_system || msg.is_user || rewarded.has(msg)) return;
    clear();
    try {
      const old = settings() ?? defaults();
      write({ ...old, coins: old.coins + 5 });
      rewarded.add(msg);
      panel?.reward();
    } catch (error) {
      report(error);
    }
  });
}
const ctx = context();
if (document.getElementById('extensionsMenu')) install();
else ctx.eventSource.once(ctx.eventTypes.APP_READY, install);
