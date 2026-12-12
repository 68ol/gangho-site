/* 작은 음악 창: 처음엔 뒤를 흐리게 하고 틀지 묻고, 고르면 구석의 음향 조절로 접힌다.
   사용: <script src="bgm.js" data-site="gangho|daehui" data-src="bgm.mp3"></script>  data-rough 면 매번 다시 묻는다. */
(() => {
  const tag = document.currentScript;
  const site = tag.dataset.site, rough = 'rough' in tag.dataset, KEY = 'bgm-' + site;
  const t = { q: '배경음을 틀까요', yes: '틀기', no: '끄고 보기', on: '배경음 켜짐', off: '배경음 꺼짐', vol: '배경음 크기' };

  // 흔들리는 장식: 강호는 쇠풍경, 대희는 책띠 매듭과 술
  const charm = {
    gangho: '<path d="M16 0v13"/><path d="M8 31c1-12 3-17 8-18 5 1 7 6 8 18z"/><path d="M6 31h20"/><path d="M16 31v6"/><path class="red" d="M16 39v13M13.5 40l-1.5 11M18.5 40l1.5 11"/><circle class="red" cx="16" cy="38.5" r="2"/>',
    daehui: '<path d="M16 0v12"/><rect class="band" x="11" y="12" width="10" height="20" rx="1"/><path d="M11 22h10"/><circle class="red" cx="16" cy="36" r="3"/><path class="red" d="M16 39v13M13.5 40l-1.5 11M18.5 40l1.5 11"/>',
  }[site];

  const css = `
:host{all:initial}
*{box-sizing:border-box}
.veil{position:fixed;inset:0;z-index:899;backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);transition:opacity .4s}
.veil.gangho{background:rgba(20,18,15,.4)}
.veil.daehui{background:rgba(43,30,24,.14)}
.veil.out{opacity:0;pointer-events:none}
.box{position:fixed;z-index:900;font:400 14px/1.7 'Noto Serif KR',serif;word-break:keep-all;animation:in .5s cubic-bezier(.2,.7,.2,1) both}
.gangho.box{color:#ece5d6;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.18)}
.daehui.box{color:#2B1E18;background:rgba(255,255,255,.66);border:1px solid rgba(43,30,24,.10)}
.ask{left:50%;top:50%;translate:-50% -50%;width:min(300px,calc(100vw - 48px));display:grid;justify-items:center;gap:16px;padding:0 24px 16px;border-radius:16px;text-align:center}
.charm{width:44px;height:74px;flex:none;fill:none;stroke:currentColor;stroke-width:1.1;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 0;animation:sway 4s ease-in-out infinite alternate}
.charm .red{stroke:#c2452a}.charm .band{stroke:#A3301C;fill:rgba(163,48,28,.14)}
p{margin:0}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;min-height:40px;white-space:nowrap}
.box:focus{outline:none}
button:focus-visible,input:focus-visible{outline:2px solid currentColor;outline-offset:2px}
.opts{display:flex;gap:24px;font-size:13px}
.opts .yes{text-decoration:underline;text-underline-offset:6px;text-decoration-color:#c2452a;text-decoration-thickness:2px}
.opts .no{opacity:.7}
.small{right:16px;bottom:calc(var(--tab,0px) + 16px);display:flex;align-items:center;gap:8px;height:44px;padding:0 14px 0 8px;border-radius:22px;font-size:13px;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.small input[hidden]{display:none}
.small .charm{width:20px;height:34px;stroke-width:1.8}
.small button{min-height:44px}
input{width:80px;accent-color:#c2452a}
.small.muted .charm{animation:none;opacity:.55}
.daehui.small{background:rgba(255,255,255,.92)}
@keyframes sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes in{from{opacity:0}}
@media (max-width:760px){input{width:64px}}
@media (prefers-reduced-motion:reduce){.box,.charm{animation:none}.veil{transition:none}}`;

  function start() {
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch {}
    let on = !!saved.on, volume = saved.volume ?? 0.4;
    const audio = new Audio(tag.dataset.src || 'bgm.mp3');
    audio.loop = true;
    audio.volume = 0.5;
    const canSetVolume = audio.volume === 0.5;
    audio.volume = volume;

    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${css}</style><div class="box ${site}"></div>`;
    root.append(audio);
    document.body.append(host);
    const box = root.querySelector('.box');
    const svg = `<svg class="charm" viewBox="0 0 32 54" aria-hidden="true">${charm}</svg>`;

    const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ on, volume })); } catch {} };
    const play = () => audio.play().catch(() => {});

    function control() {
      box.className = `box small ${site}`;
      ['role', 'aria-modal', 'aria-label'].forEach(a => box.removeAttribute(a));
      box.innerHTML = `${svg}<button type="button"></button><input type="range" min="0" max="100" step="5" aria-label="${t.vol}">`;
      // 아이폰은 웹에서 음량을 바꿀 수 없어 막대를 숨긴다.
      if (!canSetVolume) box.querySelector('input').hidden = true;
      const toggle = box.querySelector('button'), range = box.querySelector('input');
      const paint = () => { toggle.textContent = on ? t.on : t.off; toggle.setAttribute('aria-pressed', on); box.classList.toggle('muted', !on); };
      range.value = volume * 100;
      range.oninput = () => { volume = range.value / 100; audio.volume = volume; save(); };
      toggle.onclick = () => { on = !on; on ? play() : audio.pause(); paint(); save(); };
      paint();
    }

    function ask() {
      const veil = document.createElement('div');
      veil.className = `veil ${site}`;
      root.prepend(veil);
      const others = [...document.body.children].filter(n => n !== host && n.tagName !== 'SCRIPT');
      others.forEach(n => { n.inert = true; });
      const overflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';

      box.className = `box ask ${site}`;
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-modal', 'true');
      box.setAttribute('aria-label', t.vol);
      box.innerHTML = `${svg}<p>${t.q}</p><div class="opts"><button type="button" class="yes">${t.yes}</button><button type="button" class="no">${t.no}</button></div>`;
      const choose = value => {
        on = value;
        if (on) play();
        save();
        others.forEach(n => { n.inert = false; });
        document.documentElement.style.overflow = overflow;
        veil.classList.add('out');
        setTimeout(() => veil.remove(), 500);
        box.onkeydown = null;
        box.removeAttribute('tabindex');
        control();
        dispatchEvent(new Event('bgm-closed'));
      };
      box.querySelector('.yes').onclick = () => choose(true);
      box.querySelector('.no').onclick = () => choose(false);
      box.onkeydown = e => { if (e.key === 'Escape') choose(false); };
      box.tabIndex = -1;
      box.focus({ preventScroll: true });
    }

    if (rough || saved.on === undefined) return ask();
    control();
    // 다시 온 사람에게는 묻지 않는다. 자동 재생이 막히면 첫 누름에 이어 튼다.
    if (on) audio.play().catch(() => addEventListener('pointerdown', () => on && play(), { once: true }));
  }

  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', start);
  else start();
})();
