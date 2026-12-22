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
  { selector: '#projetos', background: '#365cff', foreground: '#fffef8' },
  { selector: '#instagram', background: '#e7e4d8', foreground: '#171713' },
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
  { id: 'projeto-mellum', name: 'Mellum', icon: 'assets/icons/mellum.webp', group: 'instagram' },
  { id: 'projeto-bourbon', name: 'Bourbon Nutrição', icon: 'assets/icons/bourbon.webp', group: 'instagram' },
  { id: 'projeto-braufonet', name: 'BRAUFONET', icon: 'assets/icons/braufonet.webp', group: 'sites' },
  { id: 'projeto-avcb', name: 'Sá Moraes · AVCB', icon: 'assets/icons/avcb.webp', group: 'sites' },
  { id: 'aluisio', name: 'Aluísio', icon: 'assets/icons/aluisio.webp', group: 'sites' },
  { id: 'apresentacao-piaui', name: 'UFOPiauí', icon: 'assets/icons/ufopiaui.webp', group: 'decks' },
  { id: 'apresentacao-cbu', name: 'CBU 2026', icon: 'assets/icons/cbu.webp', group: 'decks' }
];
const LAUNCHER_GROUPS = [
  { key: 'sites', title: 'Sites e experiências' },
  { key: 'instagram', title: 'Portfólios para Instagram' },
  { key: 'decks', title: 'Apresentações' }
];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

function updateProjectCurrent(projectId) {
  document.querySelectorAll('[data-project-link]').forEach(link => {
    if (link.dataset.projectLink === projectId) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  });
}

function goToProject(id) {
  const target = document.getElementById(id);
  if (!target) return;
  window.history.pushState(null, '', `#${id}`);
  target.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  updateProjectCurrent(id);
}

/* ===== Botão flutuante de projetos ===== */
(function () {
  const projects = document.getElementById('projetos');
  if (!projects) return;

  const fabIcon = `
    <svg class="fab-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <g class="fab-icon-orbit">
        <ellipse cx="24" cy="24" rx="19" ry="8.5" transform="rotate(-28 24 24)" fill="none" stroke="currentColor" stroke-width="1.4" opacity=".55"/>
        <circle cx="40.4" cy="15.3" r="2.6" fill="#365cff"/>
      </g>
      <path d="M24 15v18M15 24h18" stroke="#d6a641" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`;

  const fab = document.createElement('div');
  fab.className = 'fab';
  fab.innerHTML = `
    <div class="fab-float">
      <div class="fab-orbit" aria-hidden="true"></div>
      <button class="fab-button" type="button" aria-label="Ver todos os projetos" aria-haspopup="dialog" aria-expanded="false" aria-controls="projects-drawer">${fabIcon}</button>
    </div>`;

  const groups = LAUNCHER_GROUPS.map(group => {
    const apps = PROJECT_TILES.filter(tile => tile.group === group.key).map(tile =>
      `<a class="drawer-app" href="#${tile.id}" data-project-link="${tile.id}"><img src="${tile.icon}" alt="" width="78" height="78" loading="lazy"><span>${tile.name}</span></a>`
    ).join('');
    return `<section class="drawer-group" aria-label="${group.title}"><h4>${group.title}</h4><div class="drawer-grid">${apps}</div></section>`;
  }).join('');

  const scrim = document.createElement('div');
  scrim.className = 'drawer-scrim';
  scrim.hidden = true;

  const drawer = document.createElement('aside');
  drawer.className = 'drawer';
  drawer.id = 'projects-drawer';
  drawer.setAttribute('role', 'dialog');
  drawer.setAttribute('aria-modal', 'true');
  drawer.setAttribute('aria-label', 'Todos os projetos');
  drawer.hidden = true;
  drawer.innerHTML = `
    <div class="drawer-head"><strong>Todos os projetos</strong><button class="drawer-close" type="button" aria-label="Fechar o menu de projetos">×</button></div>
    ${groups}`;

  document.body.append(fab, scrim, drawer);

  const floatBox = fab.querySelector('.fab-float');
  const orbit = fab.querySelector('.fab-orbit');
  const button = fab.querySelector('.fab-button');
  const closeButton = drawer.querySelector('.drawer-close');
  let drawerOpen = false;
  let drawerTimer;
  let ringOpen = false;
  let ringTimer;

  /* Aparece a partir de "Cada projeto pede..." e some ao voltar para o hero. */
  /* Perto do fim da página, o botão sobe junto com o rodapé e flutua acima dele. */
  const footer = document.querySelector('.footer');
  function updateLift() {
    if (!footer) return;
    const mobile = window.innerWidth <= 720;
    const base = mobile ? 18 : 28;      /* distância normal até a borda de baixo (CSS) */
    const margin = mobile ? 20 : 28;    /* folga acima do rodapé */
    const footerFromBottom = window.innerHeight - footer.getBoundingClientRect().top;
    fab.style.setProperty('--lift', `${Math.max(0, Math.round(footerFromBottom + margin - base))}px`);
  }

  let ticking = false;
  function updateVisibility() {
    ticking = false;
    updateLift();
    const show = projects.getBoundingClientRect().top < window.innerHeight * 0.55;
    if (show === fab.classList.contains('is-visible')) return;
    fab.classList.toggle('is-visible', show);
    if (!show) setRing(false);
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; window.requestAnimationFrame(updateVisibility); }
  }, { passive: true });
  window.addEventListener('resize', updateVisibility, { passive: true });
  updateVisibility();

  /* Ícones que saem de trás do botão, em quantidades e ordem aleatórias. */
  function shuffled(list) {
    const copy = list.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function random(min, max) { return min + Math.random() * (max - min); }

  function burst() {
    const count = 1 + Math.floor(Math.random() * 5);
    const small = window.innerWidth <= 720;
    shuffled(PROJECT_TILES).slice(0, count).forEach((tile, index) => {
      const img = document.createElement('img');
      img.className = 'fab-burst';
      img.src = tile.icon;
      img.alt = '';
      orbit.append(img);
      const angle = random(165, 280) * Math.PI / 180;
      const radius = small ? random(54, 82) : random(66, 104);
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      const base = 'translate(-50%, -50%)';
      const out = `${base} translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(.62) rotate(${random(-10, 10).toFixed(0)}deg)`;
      const animation = img.animate([
        { transform: `${base} scale(.25)`, opacity: 0 },
        { transform: out, opacity: 1, offset: .38 },
        { transform: out, opacity: 1, offset: .62 },
        { transform: `${base} scale(.25)`, opacity: 0 }
      ], { duration: random(1300, 1800), delay: index * 70, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'both' });
      animation.onfinish = () => img.remove();
    });
  }

  function scheduleBurst() {
    window.setTimeout(() => {
      const idle = fab.classList.contains('is-visible') && !ringOpen && !drawerOpen && !document.hidden;
      if (idle && !prefersReducedMotion.matches) burst();
      scheduleBurst();
    }, random(1800, 3600));
  }
  scheduleBurst();

  /* No hover, os ícones formam um arco em volta do botão e ficam parados. */
  const rings = [
    { radius: 96, from: 160, to: 290, count: 5 },
    { radius: 162, from: 172, to: 270, count: 6 }
  ];
  let ringIndex = 0;
  rings.forEach(ring => {
    for (let i = 0; i < ring.count && ringIndex < PROJECT_TILES.length; i += 1, ringIndex += 1) {
      const tile = PROJECT_TILES[ringIndex];
      const angle = (ring.from + (ring.to - ring.from) * (ring.count === 1 ? .5 : i / (ring.count - 1))) * Math.PI / 180;
      const link = document.createElement('a');
      link.className = 'fab-ring-item';
      link.href = `#${tile.id}`;
      link.tabIndex = -1;
      link.title = tile.name;
      link.style.setProperty('--x', `${(Math.cos(angle) * ring.radius).toFixed(1)}px`);
      link.style.setProperty('--y', `${(Math.sin(angle) * ring.radius).toFixed(1)}px`);
      link.style.setProperty('--d', `${ringIndex * 28}ms`);
      link.innerHTML = `<img src="${tile.icon}" alt="">`;
      link.addEventListener('click', event => {
        event.preventDefault();
        setRing(false);
        goToProject(tile.id);
      });
      orbit.append(link);
    }
  });

  function setRing(open) {
    window.clearTimeout(ringTimer);
    ringOpen = open;
    fab.classList.toggle('is-ring', open);
  }
  floatBox.addEventListener('pointerenter', () => { if (finePointer.matches && !drawerOpen) setRing(true); });
  floatBox.addEventListener('pointerleave', () => {
    window.clearTimeout(ringTimer);
    ringTimer = window.setTimeout(() => setRing(false), 260);
  });

  /* Clique: painel preto entra da direita. */
  function setDrawer(open) {
    window.clearTimeout(drawerTimer);
    drawerOpen = open;
    button.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('drawer-open', open);
    if (open) {
      setRing(false);
      scrim.hidden = false;
      drawer.hidden = false;
      window.requestAnimationFrame(() => {
        scrim.classList.add('is-open');
        drawer.classList.add('is-open');
      });
      const first = drawer.querySelector('[aria-current="true"]') || drawer.querySelector('.drawer-app');
      if (first) first.focus({ preventScroll: true });
    } else {
      scrim.classList.remove('is-open');
      drawer.classList.remove('is-open');
      drawerTimer = window.setTimeout(() => { scrim.hidden = true; drawer.hidden = true; }, 520);
    }
  }

  button.addEventListener('click', () => setDrawer(!drawerOpen));
  closeButton.addEventListener('click', () => { setDrawer(false); button.focus({ preventScroll: true }); });
  scrim.addEventListener('click', () => setDrawer(false));
  drawer.addEventListener('click', event => {
    const link = event.target.closest('[data-project-link]');
    if (!link) return;
    event.preventDefault();
    setDrawer(false);
    goToProject(link.dataset.projectLink);
  });
  window.addEventListener('keydown', event => {
    if (event.key === 'Escape' && drawerOpen) { setDrawer(false); button.focus({ preventScroll: true }); }
  });
})();

const projectObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    updateProjectCurrent(entry.target.id);
  });
}, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });

document.querySelectorAll('.case[id], [data-project-target]').forEach(project => projectObserver.observe(project));

/* ===== Alternar entre tela cheia e compacto ===== */
const projectSections = document.querySelectorAll('.projects');
const viewButtons = document.querySelectorAll('[data-view-button]');

function setProjectView(view, remember) {
  projectSections.forEach(section => { section.dataset.view = view; });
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

const contactOpeners = document.querySelectorAll('[data-contact-open]');
const contactModal = document.querySelector('[data-contact-modal]');
const contactPanel = document.querySelector('[data-contact-panel]');
const contactClose = document.querySelector('[data-contact-close]');
let contactCloseTimer;
let contactReturnFocus = null;

function getContactFocusableElements() {
  return Array.from(contactModal.querySelectorAll('a[href], button:not([disabled])'));
}

function openContactModal(trigger) {
  contactReturnFocus = trigger || null;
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
  if (contactReturnFocus && contactReturnFocus.offsetParent !== null) contactReturnFocus.focus({ preventScroll: true });

  contactCloseTimer = window.setTimeout(() => {
    contactModal.hidden = true;
  }, 180);
}

/* Vamos conversar (menu): abre o modal e desloca a página até "Tem uma ideia?".
   Fale comigo: só abre o modal. */
contactOpeners.forEach(opener => opener.addEventListener('click', event => {
  event.preventDefault();
  if (opener.hasAttribute('data-contact-scroll')) {
    closeMenu();
    const contactSection = document.getElementById('contato');
    if (contactSection) contactSection.scrollIntoView({ behavior: prefersReducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
  }
  openContactModal(opener);
}));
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

/* Cortina dourada: tira a marca depois que a entrada termina. */
if (document.documentElement.classList.contains('from-intro')) {
  window.setTimeout(() => {
    document.documentElement.classList.remove('from-intro');
  }, 2300);
}
