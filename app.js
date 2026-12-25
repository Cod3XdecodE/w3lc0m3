(() => {
  'use strict';
  const root = document.documentElement, $ = (id) => document.getElementById(id);
  const out = $('out'), cmd = $('cmd'), keys = $('keys'), langBtn = $('lang');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const fr = () => root.dataset.l === 'fr';
  const t = (a, b) => (fr() ? a : b);

  /* Langue : choix enregistré, sinon langue du navigateur. */
  function setLang(l, save) {
    root.dataset.l = root.lang = l;
    langBtn.textContent = l === 'fr' ? 'EN' : 'FR';
    langBtn.setAttribute('aria-label', l === 'fr' ? 'Switch to English' : 'Passer en français');
    cmd.placeholder = t('tape help', 'type help');
    if (save) try { localStorage.setItem('w3-lang', l); } catch { /* choix non conservé */ }
    drawKeys();
  }

  function print(text, cls) {
    const p = document.createElement('p');
    if (cls) p.className = cls;
    else if (text) { const i = document.createElement('i'); i.textContent = '> '; p.append(i); }
    p.append(text);
    out.append(p);
    while (out.children.length > 80) out.firstElementChild.remove();
    out.scrollTop = out.scrollHeight;
  }
  const go = (id) => $(id).scrollIntoView();

  const commands = {
    help: () => print(t('whoami, projets, outils, regles, contact, lang, clear… et une commande cachée.', 'whoami, projects, tools, rules, contact, lang, clear… and one hidden command.')),
    whoami: () => {
      print(t('Je construis des outils,', 'I build tools,'));
      print(t('je casse mes propres labos,', 'I break my own labs,'));
      print(t("je documente ce que j'apprends.", 'I write down what I learn.'));
    },
    projets: () => { print('AgentTrail, CodeXdecodE, META AI TRADER, Lab Docker'); go('projets'); },
    outils: () => print('python, typescript, docker, kali linux, fastapi, postgresql'),
    regles: () => { print(t('Uniquement des cibles autorisées.', 'Authorized targets only.')); go('regles'); },
    contact: () => { print('Cod3XdecodE@protonmail.com'); go('contact'); },
    lang: () => { setLang(fr() ? 'en' : 'fr', true); print(t('Langue : français', 'Language: English')); },
    clear: () => out.replaceChildren(),
    fsociety: () => print('we are fsociety', 'boom'),
    sudo: () => print(t('Bien essayé.', 'Nice try.')),
    ls: () => print('whoami  projets  outils  regles  contact  .fsociety'),
  };
  const alias = { projects: 'projets', tools: 'outils', rules: 'regles', 'règles': 'regles', './fsociety': 'fsociety', '.fsociety': 'fsociety', aide: 'help', '?': 'help', cls: 'clear' };

  const past = []; let at = 0;
  function run(raw) {
    const text = raw.trim(); if (!text) return;
    past.push(text); at = past.length;
    print('root@cod3xdecode:~# ' + text, 'echo');
    let name = text.toLowerCase().split(/\s+/)[0];
    if (Object.hasOwn(alias, name)) name = alias[name];
    if (Object.hasOwn(commands, name)) commands[name]();
    else print(t(`${name} : commande introuvable. Tape help.`, `${name}: command not found. Type help.`));
  }

  function drawKeys() {
    keys.replaceChildren(...(fr() ? ['whoami', 'projets', 'outils', 'contact', './fsociety'] : ['whoami', 'projects', 'tools', 'contact', './fsociety']).map((k) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = k; b.onclick = () => run(k); return b;
    }));
  }

  cmd.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') { run(cmd.value); cmd.value = ''; }
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault(); at = Math.max(0, Math.min(past.length, at + (e.key === 'ArrowUp' ? -1 : 1))); cmd.value = past[at] ?? '';
    }
  });
  document.querySelector('.term').addEventListener('click', (e) => { if (e.target.tagName !== 'BUTTON' && !String(getSelection())) cmd.focus({ preventScroll: true }); });
  langBtn.addEventListener('click', () => setLang(fr() ? 'en' : 'fr', true));

  let saved = null; try { saved = localStorage.getItem('w3-lang'); } catch { /* stockage indisponible */ }
  setLang(saved === 'fr' || saved === 'en' ? saved : /^fr\b/i.test(navigator.language) ? 'fr' : 'en');
  for (const el of [langBtn, $('line'), keys]) el.hidden = false;

  /* Signal : des lignes qui se perturbent au passage du pointeur. */
  const cv = $('signal'), g = cv.getContext('2d'), hero = $('accueil');
  let w = 0, h = 0, mx = -999, my = -999, raf = 0, visible = true;
  function size() {
    const r = Math.min(devicePixelRatio || 1, 2); w = hero.clientWidth; h = hero.clientHeight;
    cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); draw(0);
  }
  function draw(ms) {
    g.clearRect(0, 0, w, h); const s = ms / 1000, n = 16;
    for (let i = 0; i < n; i++) {
      const y0 = h * (0.06 + (i / n) * 0.94); g.beginPath();
      for (let x = 0; x <= w + 8; x += 8) {
        const near = Math.exp(-((x - mx) ** 2 + (y0 - my) ** 2) / 26000);
        const y = y0 + Math.sin(x * 0.006 + i * 0.7 + s * 0.5) * 9 + Math.sin(x * 0.05 + s * 5 + i) * 30 * near;
        x ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = `rgba(255,${i % 4 ? 52 : 113},${i % 4 ? 52 : 56},${0.1 + 0.08 * Math.sin(s * 0.8 + i)})`; g.stroke();
    }
  }
  function loop(ms) { draw(ms); raf = requestAnimationFrame(loop); }
  function play() { cancelAnimationFrame(raf); if (visible && !document.hidden && !calm.matches) raf = requestAnimationFrame(loop); }
  hero.addEventListener('pointermove', (e) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; });
  hero.addEventListener('pointerleave', () => { mx = my = -999; });
  new ResizeObserver(size).observe(hero);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; play(); }).observe(hero);
  document.addEventListener('visibilitychange', play); calm.addEventListener('change', play);
})();
