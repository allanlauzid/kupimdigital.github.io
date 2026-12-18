const header = document.querySelector('[data-header]');
const menuToggle = document.querySelector('[data-menu-toggle]');
const nav = document.querySelector('[data-nav]');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

function closeMenu() {
  nav.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Abrir menu');
  document.body.classList.remove('menu-open');
}

const mobileMenuThemes = [
  { selector: '.hero', background: '#d6a641', foreground: '#171713' },
  { selector: '.projects', background: '#365cff', foreground: '#fffef8' },
  { selector: '.decks', background: '#171713', foreground: '#fffef8' },
  { selector: '.lab', background: '#171713', foreground: '#fffef8' },
  { selector: '.about', background: '#d6a641', foreground: '#171713' },
  { selector: '.contact', background: '#365cff', foreground: '#fffef8' },
  { selector: '.footer', background: '#d6a641', foreground: '#171713' }
];

function getMobileMenuThemeAt(position, bands) {
  return bands.find(band => position >= band.top && position < band.bottom)?.theme
    || bands[0]?.theme
    || mobileMenuThemes[0];
}

function updateMobileMenuTheme() {
  const viewportHeight = window.innerHeight;
  const bands = mobileMenuThemes
    .map(theme => {
      const element = document.querySelector(theme.selector);
      if (!element) return null;

      const rect = element.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= viewportHeight) return null;

      return {
        top: Math.max(0, rect.top),
        bottom: Math.min(viewportHeight, rect.bottom),
        theme
      };
    })
    .filter(Boolean)
    .sort((first, second) => first.top - second.top);

  if (!bands.length) return;

  const gradientStops = [];
  bands.forEach((band, index) => {
    const top = index === 0 ? 0 : band.top;
    const bottom = index === bands.length - 1 ? viewportHeight : band.bottom;
    gradientStops.push(
      `${band.theme.background} ${top.toFixed(2)}px`,
      `${band.theme.background} ${bottom.toFixed(2)}px`
    );
  });

  const menuTheme = getMobileMenuThemeAt(viewportHeight / 2, bands);
  const headerTheme = getMobileMenuThemeAt(header.offsetHeight / 2, bands);

  document.body.style.setProperty(
    '--mobile-menu-background',
    `linear-gradient(to bottom, ${gradientStops.join(', ')})`
  );
  document.body.style.setProperty('--mobile-menu-foreground', menuTheme.foreground);
  document.body.style.setProperty('--mobile-menu-header-foreground', headerTheme.foreground);
}

menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true';
  if (!open) updateMobileMenuTheme();
  menuToggle.setAttribute('aria-expanded', String(!open));
  menuToggle.setAttribute('aria-label', open ? 'Abrir menu' : 'Fechar menu');
  nav.classList.toggle('open', !open);
  document.body.classList.toggle('menu-open', !open);
});

nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
window.addEventListener('keydown', event => { if (event.key === 'Escape') closeMenu(); });
window.addEventListener('resize', () => {
  if (document.body.classList.contains('menu-open')) updateMobileMenuTheme();
}, { passive: true });

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px' });

document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

/* ===== Menu de projetos: ícones flutuantes, grade e dock no canto ===== */
const PROJECT_TILES = [
  { id: 'projeto-aria', name: 'ARIA', icon: 'assets/icons/aria.webp', group: 'sites' },
  { id: 'projeto-favorite-bags', name: 'Favorite Bags', icon: 'assets/icons/bags.webp', group: 'sites' },
  { id: 'projeto-kettlebell', name: 'Kettlebell', icon: 'assets/icons/kettlebell.webp', group: 'sites' },
  { id: 'projeto-sala-estudo', name: 'Sala de Estudo', icon: 'assets/icons/sala.webp', group: 'sites' },
  { id: 'projeto-mellum', name: 'Mellum', icon: 'assets/icons/mellum.webp', group: 'sites' },
  { id: 'projeto-bourbon', name: 'Bourbon Nutrição', icon: 'assets/icons/bourbon.webp', group: 'sites' },
  { id: 'projeto-braufonet', name: 'BRAUFONET', icon: 'assets/icons/braufonet.webp', group: 'sites' },
  { id: 'projeto-avcb', name: 'AVCB PE + PB', icon: 'assets/icons/avcb.webp', group: 'sites' },
  { id: 'aluisio', name: 'Aluísio', icon: 'assets/icons/aluisio.webp', group: 'sites' },
  { id: 'apresentacao-piaui', name: 'UFOPiauí', icon: 'assets/icons/ufopiaui.webp', group: 'decks' },
  { id: 'apresentacao-cbu', name: 'CBU 2026', icon: 'assets/icons/cbu.webp', group: 'decks' }
];
const LAUNCHER_GROUPS = [
  { key: 'sites', title: 'Sites e experiências' },
  { key: 'decks', title: 'Apresentações' }
];
const FLOATING_IDS = ['projeto-aria', 'projeto-mellum', 'projeto-bourbon', 'apresentacao-piaui', 'projeto-favorite-bags'];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let activeLauncher = null;

function updateProjectCurrent(projectId) {
  document.querySelectorAll('[data-project-link]').forEach(link => {
    if (link.dataset.projectLink === projectId) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function setLauncherOpen(root, open) {
  const trigger = root.querySelector('.launcher-trigger');
  const panel = root.querySelector('.launcher-panel');
  window.clearTimeout(root.closeTimer);
  root.classList.toggle('is-open', open);
  trigger.setAttribute('aria-expanded', String(open));

  if (open) {
    if (activeLauncher && activeLauncher !== root) setLauncherOpen(activeLauncher, false);
    activeLauncher = root;
    panel.hidden = false;
    window.requestAnimationFrame(() => panel.classList.add('is-open'));
    const first = panel.querySelector('[aria-current="true"]') || panel.querySelector('.launcher-app');
    if (first) first.focus({ preventScroll: true });
  } else {
    panel.classList.remove('is-open');
    root.closeTimer = window.setTimeout(() => { panel.hidden = true; }, 200);
    if (activeLauncher === root) activeLauncher = null;
  }
}

function createLauncher(mode) {
  const root = document.createElement('div');
  root.className = `project-launcher is-${mode}`;
  const panelId = `launcher-panel-${mode}`;
  const floating = FLOATING_IDS
    .map(id => PROJECT_TILES.find(tile => tile.id === id))
    .map((tile, index) => `<img class="launcher-float-tile" src="${tile.icon}" alt="" width="58" height="58" style="--i:${index}">`)
    .join('');
  const groups = LAUNCHER_GROUPS.map(group => {
    const apps = PROJECT_TILES.filter(tile => tile.group === group.key).map(tile =>
      `<a class="launcher-app" href="#${tile.id}" data-project-link="${tile.id}"><img src="${tile.icon}" alt="" width="78" height="78" loading="lazy"><span>${tile.name}</span></a>`
    ).join('');
    return `<section class="launcher-group" aria-label="${group.title}"><h4>${group.title}</h4><div class="launcher-grid">${apps}</div></section>`;
  }).join('');

  root.innerHTML = `
    <button class="launcher-trigger" type="button" aria-expanded="false" aria-controls="${panelId}" aria-haspopup="dialog"${mode === 'dock' ? ' aria-label="Abrir o menu de projetos"' : ''}>
      <span class="launcher-folder" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span class="launcher-label"><b>Todos os projetos</b><small>${PROJECT_TILES.length} trabalhos · ver todos</small></span>
      <span class="launcher-chevron" aria-hidden="true">+</span>
    </button>
    <div class="launcher-float" aria-hidden="true">${floating}</div>
    <div class="launcher-panel" id="${panelId}" role="dialog" aria-label="Todos os projetos" hidden>
      <div class="launcher-panel-head"><strong>Todos os projetos</strong><button class="launcher-close" type="button" aria-label="Fechar o menu de projetos">×</button></div>
      ${groups}
    </div>`;

  const trigger = root.querySelector('.launcher-trigger');
  const panel = root.querySelector('.launcher-panel');

  trigger.addEventListener('click', () => setLauncherOpen(root, !root.classList.contains('is-open')));
  root.querySelector('.launcher-close').addEventListener('click', () => {
    setLauncherOpen(root, false);
    trigger.focus();
  });
  panel.addEventListener('click', event => {
    const link = event.target.closest('[data-project-link]');
    if (!link) return;
    event.preventDefault();
    const id = link.dataset.projectLink;
    const target = document.getElementById(id);
    setLauncherOpen(root, false);
    if (!target) return;
    window.history.pushState(null, '', `#${id}`);
    target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
    updateProjectCurrent(id);
  });
  return root;
}

const launcherSlot = document.querySelector('[data-launcher-slot]');
if (launcherSlot) {
  const inlineLauncher = createLauncher('inline');
  const dockLauncher = createLauncher('dock');
  dockLauncher.classList.add('launcher-dock');
  launcherSlot.replaceChildren(inlineLauncher);
  document.body.append(dockLauncher);

  /* O menu do canto aparece quando o menu da seção sai da tela por cima. */
  new IntersectionObserver(([entry]) => {
    const scrolledPast = !entry.isIntersecting && entry.boundingClientRect.bottom < 0;
    dockLauncher.classList.toggle('is-visible', scrolledPast);
    if (scrolledPast && activeLauncher === inlineLauncher) setLauncherOpen(inlineLauncher, false);
    if (!scrolledPast && activeLauncher === dockLauncher) setLauncherOpen(dockLauncher, false);
  }).observe(inlineLauncher.querySelector('.launcher-trigger'));

  document.addEventListener('pointerdown', event => {
    if (activeLauncher && !activeLauncher.contains(event.target)) setLauncherOpen(activeLauncher, false);
  });
  window.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !activeLauncher) return;
    const root = activeLauncher;
    setLauncherOpen(root, false);
    root.querySelector('.launcher-trigger').focus();
  });
}

const projectObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    updateProjectCurrent(entry.target.id);
  });
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });

document.querySelectorAll('.case[id], [data-project-target]').forEach(project => projectObserver.observe(project));

/* ===== Alternar entre tela cheia e compacto ===== */
const projectsSection = document.getElementById('projetos');
const viewButtons = document.querySelectorAll('[data-view-button]');

function setProjectView(view, remember) {
  projectsSection.dataset.view = view;
  viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.viewButton === view)));
  if (!remember) return;
  try { window.localStorage.setItem('kupim-projects-view', view); } catch (error) { /* sem armazenamento: segue sem lembrar */ }
}

let savedView = 'full';
try { savedView = window.localStorage.getItem('kupim-projects-view') === 'compact' ? 'compact' : 'full'; } catch (error) { /* ignora */ }
setProjectView(savedView, false);
viewButtons.forEach(button => button.addEventListener('click', () => setProjectView(button.dataset.viewButton, true)));

const heroTitle = document.querySelector('[data-hero-title]');
const heroRotator = document.querySelector('[data-hero-rotator]');
const heroLineOne = document.querySelector('[data-hero-line-one]');
const heroLineTwo = document.querySelector('[data-hero-line-two]');

const heroMessages = [
  { first: 'Sites com', second: 'presença', className: '' },
  { first: 'Chatbots', second: 'quase humanos', className: 'is-chatbot' },
  { first: 'Soluções', second: 'digitais', className: '' }
];

let heroMessageIndex = 0;

window.setInterval(() => {
  heroRotator.classList.add('is-changing');

  window.setTimeout(() => {
    heroMessageIndex = (heroMessageIndex + 1) % heroMessages.length;
    const message = heroMessages[heroMessageIndex];
    heroLineOne.textContent = message.first;
    heroLineTwo.textContent = message.second;
    heroTitle.classList.toggle('is-chatbot', message.className === 'is-chatbot');
    heroTitle.setAttribute('aria-label', `${message.first} ${message.second}.`);
    heroRotator.classList.remove('is-changing');
  }, 160);
}, 3200);

const contactOpen = document.querySelector('[data-contact-open]');
const contactModal = document.querySelector('[data-contact-modal]');
const contactPanel = document.querySelector('[data-contact-panel]');
const contactClose = document.querySelector('[data-contact-close]');
let contactCloseTimer;

function getContactFocusableElements() {
  return Array.from(contactModal.querySelectorAll('a[href], button:not([disabled])'));
}

function openContactModal() {
  window.clearTimeout(contactCloseTimer);
  contactModal.hidden = false;
  document.body.classList.add('modal-open');

  window.requestAnimationFrame(() => {
    contactModal.classList.add('is-open');
    contactClose.focus();
  });
}

function closeContactModal() {
  contactModal.classList.remove('is-open');
  document.body.classList.remove('modal-open');
  contactOpen.focus();

  contactCloseTimer = window.setTimeout(() => {
    contactModal.hidden = true;
  }, 180);
}

contactOpen.addEventListener('click', openContactModal);
contactClose.addEventListener('click', closeContactModal);
contactModal.addEventListener('click', event => {
  if (event.target === contactModal) closeContactModal();
});

contactPanel.addEventListener('keydown', event => {
  if (event.key !== 'Tab') return;
  const focusable = getContactFocusableElements();
  const first = focusable[0];
  const last = focusable[focusable.length - 1];

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
});

window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && contactModal.classList.contains('is-open')) {
    closeContactModal();
  }
});

document.querySelector('[data-year]').textContent = new Date().getFullYear();

/* ===== Descrição dos projetos: duas linhas visíveis e o resto em um painel que cobre o que vem abaixo ===== */
(function () {
  const sources = document.querySelectorAll('.case-copy > p, .deck-copy > p, .lab-intro > p:not(.eyebrow)');
  const descs = [];
  let openDesc = null;

  function placePanel(desc) {
    const margin = window.innerWidth <= 720 ? 10 : 14;
    const rect = desc.root.getBoundingClientRect();
    desc.panel.style.top = (margin - rect.top) + 'px';
    desc.panel.style.height = (window.innerHeight - margin * 2) + 'px';
  }

  function setOpen(desc, open, returnFocus) {
    if (!desc) return;
    desc.panel.hidden = !open;
    desc.root.classList.toggle('is-open', open);
    desc.toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      if (openDesc && openDesc !== desc) setOpen(openDesc, false);
      openDesc = desc;
      placePanel(desc);
      desc.panel.scrollTop = 0;
      requestAnimationFrame(() => desc.panel.classList.add('is-shown'));
    } else {
      desc.panel.classList.remove('is-shown');
      if (openDesc === desc) openDesc = null;
      if (returnFocus) desc.toggle.focus();
    }
  }

  sources.forEach((p, index) => {
    const parent = p.parentElement;
    const extra = parent.querySelector(':scope > .strategy');
    const id = 'desc-' + index;

    const root = document.createElement('div');
    root.className = 'desc';
    const text = document.createElement('p');
    text.className = 'desc-text';
    text.innerHTML = p.innerHTML;

    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'desc-toggle';
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', id);
    toggle.innerHTML = '<span>Ler descrição completa</span><i aria-hidden="true">▾</i>';

    const panel = document.createElement('div');
    panel.className = 'desc-panel';
    panel.id = id;
    panel.hidden = true;
    const full = document.createElement('p');
    full.innerHTML = p.innerHTML;
    panel.appendChild(full);
    if (extra) panel.appendChild(extra);
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'desc-close';
    close.innerHTML = '<span>Recolher</span><i aria-hidden="true">▴</i>';
    panel.appendChild(close);

    root.append(text, toggle, panel);
    p.replaceWith(root);

    const desc = { root, text, toggle, panel, hasExtra: Boolean(extra) };
    descs.push(desc);
    toggle.addEventListener('click', () => setOpen(desc, panel.hidden, false));
    close.addEventListener('click', () => setOpen(desc, false, true));
  });

  function refreshToggles() {
    descs.forEach(desc => {
      const overflows = desc.text.scrollHeight > desc.text.clientHeight + 1;
      desc.toggle.hidden = !(overflows || desc.hasExtra);
    });
  }
  refreshToggles();
  window.addEventListener('resize', () => { refreshToggles(); if (openDesc) placePanel(openDesc); });
  window.addEventListener('scroll', () => { if (openDesc) placePanel(openDesc); }, { passive: true });
  window.addEventListener('load', refreshToggles);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refreshToggles);

  document.addEventListener('pointerdown', event => {
    if (openDesc && !openDesc.root.contains(event.target)) setOpen(openDesc, false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && openDesc) setOpen(openDesc, false, true);
  });
})();
