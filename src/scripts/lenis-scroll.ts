import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { initTabSlideshows } from './tab-slideshow';

declare global {
  interface Window {
    __veltronLenis?: Lenis;
  }
}

function initVeltronLenis(): void {
  if (typeof window === 'undefined') return;

  initTabSlideshows();

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rootEl = document.documentElement;

  const heroFrame = document.querySelector<HTMLElement>('#hero .tb-hero-frame');
  const heroCopy = document.querySelector<HTMLElement>('#hero .hero-copy');
  const sections = Array.from(
    document.querySelectorAll<HTMLElement>('main > section, main > .section, footer.closing'),
  );

  // Outer columns & cards: swing smoothly Left/Right during active wheel coast,
  // settling straight to 0px within 120ms when scroll rests cleanly on section margins.
  const leftSplitTargets = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#workflow .span-5, #pos-billing .span-5, #kitchen-tables .span-5, #inventory-costs .span-5, #modules .span-5, #reports .span-5, #demo-enquiry .span-5',
    ),
  );
  const rightCardTargets = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#workflow .tb-ui-card, #pos-billing .tb-ui-card, #kitchen-tables .tb-ui-card, #inventory-costs .tb-ui-card, #modules .tb-mod-spotlight, #reports .tb-ui-card, #demo-enquiry .tb-form-card',
    ),
  );

  const bizCards = Array.from(document.querySelectorAll<HTMLElement>('#business-types .tb-biz-card'));
  const invCards = Array.from(document.querySelectorAll<HTMLElement>('#inventory-costs .tb-inv-card'));
  const pipelineRows = Array.from(document.querySelectorAll<HTMLElement>('#workflow .tb-pipeline-row--btn'));
  const modGroups = Array.from(document.querySelectorAll<HTMLElement>('#modules .tb-mod-group'));
  const faqEntries = Array.from(document.querySelectorAll<HTMLElement>('#faq .tb-faq-entry'));

  // Overflow-clipped mock internals: move continuously Left <-> Right & Up/Down on every scroll pixel
  const workspaceBox = document.querySelector<HTMLElement>('#app-preview .tb-window');
  const workspaceCenter = document.querySelector<HTMLElement>('#app-preview .tb-workspace__body');

  const innerDepthTargets = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#hero .tb-hero-slides, #pos-billing .tb-receipt-paper, #kitchen-tables .tb-slide-stage, #inventory-costs .tb-slide-stage, #reports .tb-slide-stage',
    ),
  );
  const innerMockLeft = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#app-preview .tb-kpi-grid, #pos-billing .tb-pos-items, #reports .tb-kpi-grid, #kitchen-tables .tb-tables-grid',
    ),
  );
  const innerMockRight = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#app-preview .tb-split-2, #pos-billing .tb-receipt-paper, #reports .tb-chart-bars, #workflow .tb-pipeline-list',
    ),
  );

  let smoothedVelocity = 0;
  let lastInputUntil = 0;
  const markUserScroll = () => {
    lastInputUntil = performance.now() + 850;
  };
  window.addEventListener('wheel', markUserScroll, { passive: true });
  window.addEventListener('touchmove', markUserScroll, { passive: true });
  window.addEventListener('pointerdown', (ev) => {
    // Scrollbar drag starts near right viewport edge
    if (ev.clientX >= window.innerWidth - 28) markUserScroll();
  }, { passive: true });
  window.addEventListener('keydown', (ev) => {
    if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'Home', 'End'].includes(ev.key)) {
      markUserScroll();
    }
  }, { passive: true });

  const setXVars = (el: HTMLElement | null, x: number, y: number, scale = 1) => {
    if (!el) return;
    el.style.setProperty('--tb-x', `${x.toFixed(2)}px`);
    el.style.setProperty('--tb-y', `${y.toFixed(2)}px`);
    el.style.setProperty('--tb-scale', scale.toFixed(4));
  };

  const clearAllTransforms = () => {
    rootEl.style.setProperty('--tb-vel', '0');
    heroFrame?.style.removeProperty('--tb-hero-x');
    heroFrame?.style.removeProperty('--tb-hero-y');
    heroFrame?.style.removeProperty('--tb-hero-scale');
    heroCopy?.style.removeProperty('--tb-hero-copy-x');
    heroCopy?.style.removeProperty('--tb-hero-copy-y');
    for (const el of [
      ...leftSplitTargets,
      ...rightCardTargets,
      workspaceCenter,
      ...bizCards,
      ...invCards,
      ...pipelineRows,
      ...modGroups,
      ...faqEntries,
      ...innerMockLeft,
      ...innerMockRight,
    ]) {
      if (!el) continue;
      el.style.removeProperty('--tb-x');
      el.style.removeProperty('--tb-y');
      el.style.removeProperty('--tb-scale');
      el.style.removeProperty('--tb-inner-y');
      el.style.removeProperty('--tb-inner-x');
      el.style.removeProperty('--tb-inner-rx');
    }
    for (const el of innerDepthTargets) {
      el.style.removeProperty('--tb-inner-y');
    }
  };

  const measureGroup = [
    ...leftSplitTargets,
    ...rightCardTargets,
    ...(workspaceBox ? [workspaceBox] : []),
    ...bizCards,
    ...invCards,
    ...pipelineRows,
    ...modGroups,
    ...faqEntries,
    ...innerDepthTargets,
    ...innerMockLeft,
    ...innerMockRight,
    ...sections,
  ];
  const rectMap = new Map<HTMLElement, DOMRect>();

  const applyVelocitySwing = (vel: number, isDesktop: boolean, vh: number) => {
    const scaleFactor = isDesktop ? 1 : 0.3;
    const velSwing = vel * 34 * scaleFactor;
    rootEl.style.setProperty('--tb-vel', (vel * scaleFactor).toFixed(4));

    for (const el of leftSplitTargets) {
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      setXVars(el, -velSwing, 0, 1);
    }

    for (let i = 0; i < rightCardTargets.length; i++) {
      const el = rightCardTargets[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const scale = isDesktop ? 1 - Math.abs(vel) * 0.015 : 1;
      setXVars(el, velSwing, 0, scale);
    }

    for (let i = 0; i < bizCards.length; i++) {
      const el = bizCards[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const dir = i % 2 === 0 ? -1 : 1;
      setXVars(el, dir * (velSwing * 0.9), 0, 1);
    }

    for (let i = 0; i < invCards.length; i++) {
      const el = invCards[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const dir = i % 2 === 0 ? -1 : 1;
      setXVars(el, dir * (velSwing * 0.65), 0, 1);
    }

    for (let i = 0; i < modGroups.length; i++) {
      const el = modGroups[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      setXVars(el, -velSwing * (0.4 + i * 0.25), 0, 1);
    }

    for (let i = 0; i < faqEntries.length; i++) {
      const el = faqEntries[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const dir = i % 2 === 0 ? -1 : 1;
      setXVars(el, dir * (velSwing * 0.6), 0, 1);
    }
  };

  const updateScrollEffects = (scroll: number, limit: number, velocity = 0) => {
    const progress = limit > 0 ? Math.min(1, Math.max(0, scroll / limit)) : 0;
    rootEl.style.setProperty('--tb-progress', progress.toFixed(4));

    if (reduced) {
      clearAllTransforms();
      return;
    }

    const vw = window.innerWidth || 1366;
    const vh = window.innerHeight || 900;
    const isDesktop = vw >= 1024;
    const scaleFactor = isDesktop ? 1 : 0.3;

    // 1. Batch READ
    rectMap.clear();
    for (const el of measureGroup) {
      rectMap.set(el, el.getBoundingClientRect());
    }

    // 2. Batch WRITE — apply velocity swing only during real interactive user scroll input
    const isInteractive = performance.now() < lastInputUntil;
    const normVel = isInteractive ? Math.max(-1, Math.min(1, velocity / 28)) : 0;
    smoothedVelocity = isInteractive ? smoothedVelocity + (normVel - smoothedVelocity) * 0.28 : 0;
    if (Math.abs(smoothedVelocity) < 0.008) smoothedVelocity = 0;

    // Hero horizontal split parting once scrolled past initial load
    if (isDesktop) {
      const heroProgress = Math.max(0, Math.min(1, scroll / (vh * 0.85)));
      if (heroFrame) {
        heroFrame.style.setProperty('--tb-hero-x', `${(heroProgress * 56).toFixed(2)}px`);
        heroFrame.style.setProperty('--tb-hero-y', `${(heroProgress * -10).toFixed(2)}px`);
        heroFrame.style.setProperty('--tb-hero-scale', (1 - heroProgress * 0.036).toFixed(4));
      }
      if (heroCopy) {
        heroCopy.style.setProperty('--tb-hero-copy-x', `${(heroProgress * -52).toFixed(2)}px`);
        heroCopy.style.setProperty('--tb-hero-copy-y', `${(heroProgress * -16).toFixed(2)}px`);
      }
    } else {
      heroFrame?.style.removeProperty('--tb-hero-x');
      heroFrame?.style.removeProperty('--tb-hero-y');
      heroFrame?.style.removeProperty('--tb-hero-scale');
      heroCopy?.style.removeProperty('--tb-hero-copy-x');
      heroCopy?.style.removeProperty('--tb-hero-copy-y');
    }

    applyVelocitySwing(smoothedVelocity, isDesktop, vh);

    // Continuous position-based Left/Right depth INSIDE overflow-clipped mock panels
    for (const el of rightCardTargets) {
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      el.style.setProperty('--tb-inner-y', `${(isDesktop ? centerDelta * -10 : 0).toFixed(2)}px`);
      el.style.setProperty('--tb-inner-x', `${(centerDelta * -10 * scaleFactor).toFixed(2)}px`);
      el.style.setProperty('--tb-inner-rx', `${(centerDelta * 10 * scaleFactor).toFixed(2)}px`);
    }

    if (workspaceBox && workspaceCenter) {
      const r = rectMap.get(workspaceBox);
      if (r && r.bottom >= -vh * 0.45 && r.top <= vh * 1.45) {
        const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
        setXVars(workspaceCenter, 0, isDesktop ? centerDelta * -10 : 0, 1);
      }
    }

    for (let i = 0; i < pipelineRows.length; i++) {
      const el = pipelineRows[i];
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const dir = i % 2 === 0 ? -1 : 1;
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      setXVars(el, dir * (centerDelta * 14 * scaleFactor + smoothedVelocity * 10 * scaleFactor), 0, 1);
    }

    for (const el of innerDepthTargets) {
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      el.style.setProperty('--tb-inner-y', `${(isDesktop ? centerDelta * -10 : 0).toFixed(2)}px`);
    }

    for (const el of innerMockLeft) {
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      el.style.setProperty('--tb-inner-x', `${(centerDelta * -10 * scaleFactor).toFixed(2)}px`);
    }

    for (const el of innerMockRight) {
      const r = rectMap.get(el);
      if (!r || r.bottom < -vh * 0.45 || r.top > vh * 1.45) continue;
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      el.style.setProperty('--tb-inner-x', `${(centerDelta * 10 * scaleFactor).toFixed(2)}px`);
    }

    for (const sec of sections) {
      const r = rectMap.get(sec);
      if (!r) continue;
      sec.classList.toggle('is-lenis-active', r.top < vh * 0.78 && r.bottom > vh * 0.22);
    }
  };

  if (reduced) {
    const onNativeScroll = () => {
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      updateScrollEffects(window.scrollY, limit, 0);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    onNativeScroll();
    return;
  }

  const lenis = new Lenis({
    lerp: 0.08,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    syncTouch: false,
    anchors: true,
  });

  window.__veltronLenis = lenis;

  lenis.on('scroll', ({ scroll, limit, velocity }) => {
    updateScrollEffects(scroll, limit, velocity);
  });

  // Always damp residual wheel swing smoothly to exact 0.00px during idle ticks
  const raf = (time: number) => {
    lenis.raf(time);
    if ((!lenis.isScrolling || Math.abs(lenis.velocity) < 0.15) && smoothedVelocity !== 0) {
      smoothedVelocity *= 0.72;
      if (Math.abs(smoothedVelocity) < 0.008) smoothedVelocity = 0;
      const vh = window.innerHeight || 900;
      const isDesktop = (window.innerWidth || 1366) >= 1024;
      applyVelocitySwing(smoothedVelocity, isDesktop, vh);
    }
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    if (!target) return;
    const href = target.getAttribute('href');
    if (!href || href.length < 2) return;
    const dest = document.querySelector<HTMLElement>(href);
    if (!dest) return;
    event.preventDefault();
    lenis.scrollTo(dest, { duration: 1.05, offset: -8 });
  });

  const ro =
    typeof ResizeObserver === 'function'
      ? new ResizeObserver(() => {
          lenis.resize();
          updateScrollEffects(lenis.scroll, lenis.limit, 0);
        })
      : null;
  if (ro) ro.observe(document.body);

  updateScrollEffects(
    window.scrollY,
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
    0,
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVeltronLenis, { once: true });
} else {
  initVeltronLenis();
}
