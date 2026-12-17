/* ================================================================
   main.js  —  SURABHI LAMBE PORTFOLIO
   All interactions: navbar, gallery filter, lightbox,
   blog engine, contact form, scroll animations.
   DO NOT EDIT unless you know what you're doing.
   Blog content lives in js/blog-data.js — edit that instead.
   ================================================================ */

/* ── SHARED STATE ────────────────────────────────────────── */
let fadeObs; // shared IntersectionObserver for fade-in animations

/* ══════════════════════════════════════════════════════════
   BLOG ENGINE
   Reads BLOGS array from blog-data.js and renders everything.
   ══════════════════════════════════════════════════════════ */

function buildBlogFilters() {
  const allTags = ['All', ...new Set(BLOGS.flatMap(b => b.tag.split(' · ')))];
  const row = document.getElementById('blog-filter-row');
  if (!row) return;
  row.innerHTML = allTags.map(t =>
    `<button class="blog-filter-btn${t === 'All' ? ' active' : ''}" data-tag="${t}">${t}</button>`
  ).join('');
  row.querySelectorAll('.blog-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      row.querySelectorAll('.blog-filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderBlogCards(btn.dataset.tag);
    });
  });
}

function renderBlogCards(filter) {
  const grid = document.getElementById('blogs-grid');
  if (!grid) return;

  const filtered = filter === 'All'
    ? BLOGS
    : BLOGS.filter(b => b.tag.includes(filter));

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="blog-empty">
        <h3>No posts yet in this category</h3>
        <p>Check back soon — posts on this topic are on the way!</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map((b, i) => {
    const globalIndex = BLOGS.indexOf(b);
    return `
      <div class="blog-card fade-in" data-index="${globalIndex}" style="transition-delay:${i * 0.08}s">
        <div class="blog-card-banner" style="background:${b.bannerColor}">${b.emoji}</div>
        <div class="blog-card-body">
          <div class="blog-card-tag">${b.tag}</div>
          <div class="blog-card-title">${b.title}</div>
          <div class="blog-card-excerpt">${b.excerpt}</div>
          <div class="blog-card-footer">
            <span class="blog-card-date">${b.date} &middot; ${b.readTime}</span>
            <span class="blog-card-read">Read &rarr;</span>
          </div>
        </div>
      </div>`;
  }).join('');

  // Observe new cards for fade-in
  grid.querySelectorAll('.fade-in').forEach(el => fadeObs && fadeObs.observe(el));

  // Attach click → open reader
  grid.querySelectorAll('.blog-card').forEach(card => {
    card.addEventListener('click', () => openBlogReader(parseInt(card.dataset.index)));
  });
}

function openBlogReader(index) {
  const b = BLOGS[index];
  if (!b) return;

  document.getElementById('blog-modal-header').innerHTML = `
    <div class="blog-modal-tag">${b.tag}</div>
    <div class="blog-modal-title">${b.title}</div>
    <div class="blog-modal-meta">
      <span>📅 ${b.date}</span>
      <span>⏱ ${b.readTime}</span>
    </div>`;

  document.getElementById('blog-modal-body').innerHTML = b.content;
  document.getElementById('blog-modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  document.querySelector('.blog-modal-inner').scrollTop = 0;
}

function closeBlogReader() {
  document.getElementById('blog-modal').classList.remove('open');
  document.body.style.overflow = '';
}

/* ══════════════════════════════════════════════════════════
   ART GALLERY LIGHTBOX
   ══════════════════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const canMorph = () => typeof document.startViewTransition === 'function' && !reduceMotion.matches;
let lightboxCard = null; // card the lightbox was opened from

function fillLightbox(card) {
  const title  = card.dataset.title  || 'Untitled';
  const medium = card.dataset.medium || '';
  const desc   = card.dataset.desc   || '';

  document.getElementById('lightbox-title').textContent  = title;
  document.getElementById('lightbox-medium').textContent = medium;
  document.getElementById('lightbox-desc').textContent   = desc;

  // Clone the art image/placeholder into the lightbox
  const artImgEl = card.querySelector('.art-img');
  const lbImg    = document.getElementById('lightbox-img');
  lbImg.innerHTML = '';
  if (artImgEl) {
    const clone = artImgEl.cloneNode(true);
    clone.style.cssText = artImgEl.querySelector('img')
      ? 'width:100%;'
      : 'width:100%;height:100%;aspect-ratio:16/10;';
    lbImg.appendChild(clone);
  }
}

/* Opening and closing morph the painting between its spot in the
   grid and the lightbox (View Transitions API). Browsers without it
   fall back to the plain fade/scale. */
function openLightbox(card) {
  const lightbox = document.getElementById('lightbox');
  const lbImg    = document.getElementById('lightbox-img');
  const src      = card.querySelector('.art-img');
  lightboxCard   = card;

  const show = () => {
    fillLightbox(card);
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  if (!canMorph() || !src) { lightbox.classList.remove('vt'); show(); return; }

  lightbox.classList.add('vt');
  src.style.viewTransitionName = 'art-active';
  const t = document.startViewTransition(() => {
    show();
    src.style.viewTransitionName = '';
    lbImg.style.viewTransitionName = 'art-active';
  });
  t.finished.finally(() => { lbImg.style.viewTransitionName = ''; });
}

function closeLightbox() {
  const lightbox = document.getElementById('lightbox');
  if (!lightbox.classList.contains('open')) return;
  const lbImg = document.getElementById('lightbox-img');
  const src   = lightboxCard && lightboxCard.querySelector('.art-img');

  const hide = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (!canMorph() || !src || lightboxCard.hidden) { hide(); return; }

  lbImg.style.viewTransitionName = 'art-active';
  const t = document.startViewTransition(() => {
    hide();
    lbImg.style.viewTransitionName = '';
    src.style.viewTransitionName = 'art-active';
  });
  t.finished.finally(() => { src.style.viewTransitionName = ''; });
}

/* ══════════════════════════════════════════════════════════
   MAIN INIT
   ══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', function () {

  /* ── Navbar scroll shadow ── */
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  });

  /* ── Mobile hamburger menu ── */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  hamburger.addEventListener('click', () => mobileMenu.classList.toggle('open'));
  mobileMenu.querySelectorAll('a').forEach(a =>
    a.addEventListener('click', () => mobileMenu.classList.remove('open'))
  );

  /* ── Active nav link on scroll ── */
  const sections = document.querySelectorAll('section[id]');
  const navLinks  = document.querySelectorAll('.nav-links a[href^="#"]');
  sections.forEach(section => {
    new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          navLinks.forEach(l =>
            l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id)
          );
        }
      });
    }, { threshold: 0.35 }).observe(section);
  });

  /* ── Fade-in on scroll ── */
  fadeObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        fadeObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
  document.querySelectorAll('.fade-in').forEach(el => fadeObs.observe(el));

  /* ── Gallery filter ──
     Non-matching works are removed and the wall re-flows; with View
     Transitions each card glides to its new spot. A pill slides
     behind the active filter button. */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const artCards   = document.querySelectorAll('.art-card');
  const filterRow  = document.querySelector('.gallery-filter');

  const pill = document.createElement('span');
  pill.className = 'filter-pill';
  pill.setAttribute('aria-hidden', 'true');
  filterRow.prepend(pill);
  const movePill = () => {
    const active = filterRow.querySelector('.filter-btn.active');
    if (!active) return;
    pill.style.width     = active.offsetWidth + 'px';
    pill.style.height    = active.offsetHeight + 'px';
    pill.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
  };
  movePill();
  window.addEventListener('resize', movePill);
  document.fonts && document.fonts.ready.then(movePill);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      movePill();
      const f = btn.dataset.filter;
      const apply = () => artCards.forEach(card => {
        card.hidden = !(f === 'all' || card.dataset.medium === f);
        if (!card.hidden) card.classList.add('visible'); // skip fade-in for revealed cards
      });
      if (!canMorph()) { apply(); return; }
      // name the cards only for this transition, so they don't float
      // above the lightbox overlay in other transitions
      const setNames = on => artCards.forEach((card, i) => {
        card.style.viewTransitionName = on ? 'art-card-' + i : '';
      });
      setNames(true);
      document.startViewTransition(apply).finished.finally(() => setNames(false));
    });
  });

  /* ── Art card lightbox ── */
  artCards.forEach(card => card.addEventListener('click', () => openLightbox(card)));
  document.getElementById('lightbox-close').addEventListener('click', closeLightbox);
  document.getElementById('lightbox').addEventListener('click', e => {
    if (e.target === document.getElementById('lightbox')) closeLightbox();
  });

  /* ── Blog engine ── */
  buildBlogFilters();
  renderBlogCards('All');

  /* ── Blog modal close ── */
  document.getElementById('blog-modal-close').addEventListener('click', closeBlogReader);
  document.getElementById('blog-modal').addEventListener('click', e => {
    if (e.target === document.getElementById('blog-modal')) closeBlogReader();
  });

  /* ── Global Escape key ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeLightbox(); closeBlogReader(); }
  });

  /* ── Smooth scroll for all anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 72,
          behavior: 'smooth'
        });
      }
    });
  });

  /* ── Contact form feedback ── */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', function () {
      const btn = form.querySelector('.form-submit');
      btn.textContent = 'Sending…';
      btn.disabled = true;
    });
  }

});
