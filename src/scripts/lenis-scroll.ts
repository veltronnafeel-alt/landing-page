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
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>(
      '#app-preview .tb-window, #workflow .tb-ui-card, #pos-billing .tb-ui-card, #kitchen-tables .tb-ui-card, #inventory-costs .tb-ui-card, #modules .tb-mod-spotlight, #reports .tb-ui-card, #demo-enquiry .tb-form-card',
    ),
  );

  interface WordScrollEntry {
    el: HTMLElement;
    words: HTMLSpanElement[];
    lastLit: number;
  }

  const wordEntries: WordScrollEntry[] = [];
  const wrappedEls = new WeakSet<Element>();
  const textTargetSelector = [
    'main > section:not(#hero) :is(.section-head p, .section-head--split p, .tb-preview-head p, p.measure, .split-col > p:not(.mo-wh__text), .tb-biz-card p)',
    'footer.closing p',
  ].join(', ');

  const splitTextElementIntoWords = (el: HTMLElement): HTMLSpanElement[] => {
    const words: HTMLSpanElement[] = [];
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes: Text[] = [];
    let current = walker.nextNode();
    while (current) {
      if (current.nodeValue && /\S/.test(current.nodeValue)) {
        textNodes.push(current as Text);
      }
      current = walker.nextNode();
    }

    for (const node of textNodes) {
      const value = node.nodeValue || '';
      const parts = value.split(/(\s+)/);
      const frag = document.createDocumentFragment();
      for (const part of parts) {
        if (!part) continue;
        if (/^\s+$/.test(part)) {
          frag.appendChild(document.createTextNode(part));
        } else {
          const span = document.createElement('span');
          span.className = reduced ? 'tb-sw is-lit' : 'tb-sw';
          span.textContent = part;
          words.push(span);
          frag.appendChild(span);
        }
      }
      node.parentNode?.replaceChild(frag, node);
    }
    return words;
  };

  const collectWordTargets = () => {
    const candidates = Array.from(document.querySelectorAll<HTMLElement>(textTargetSelector));
    for (const el of candidates) {
      if (wrappedEls.has(el)) continue;
      if (el.closest('.ui-tabill') || el.closest('button') || el.closest('a')) continue;
      const island = el.closest('astro-island');
      if (island && island.hasAttribute('ssr')) continue;
      wrappedEls.add(el);
      const words = splitTextElementIntoWords(el);
      if (words.length > 0) {
        wordEntries.push({ el, words, lastLit: reduced ? words.length : -1 });
      }
    }
  };

  collectWordTargets();

  // Catch client-hydrated React headings/descriptions (AppPreview & ModuleSpotlight) once mounted
  const islandRoots = [document.getElementById('app-preview'), document.getElementById('modules')].filter(
    (x): x is HTMLElement => Boolean(x),
  );
  if (islandRoots.length && typeof MutationObserver === 'function') {
    const mo = new MutationObserver(() => {
      const prevLen = wordEntries.length;
      collectWordTargets();
      if (wordEntries.length > prevLen) {
        const lim = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        updateScrollEffects(window.scrollY, lim);
      }
    });
    for (const r of islandRoots) {
      mo.observe(r, { childList: true, subtree: true, attributes: true, attributeFilter: ['ssr'] });
    }
    window.setTimeout(() => mo.disconnect(), 10000);
  }

  let lastProgress = '';
  const updates: Array<[HTMLElement, string]> = [];
  const wordUpdates: Array<[WordScrollEntry, number]> = [];

  const updateScrollEffects = (scroll: number, limit: number) => {
    const progress = limit > 0 ? Math.min(1, Math.max(0, scroll / limit)) : 0;
    const progStr = progress.toFixed(4);
    if (progStr !== lastProgress) {
      rootEl.style.setProperty('--tb-progress', progStr);
      lastProgress = progStr;
    }

    const vh = window.innerHeight || 900;
    const atBottom = scroll >= limit - 4;

    if (!reduced && wordEntries.length > 0) {
      wordUpdates.length = 0;
      const startLine = vh * 0.88;
      const endLine = vh * 0.34;
      for (const entry of wordEntries) {
        const r = entry.el.getBoundingClientRect();
        let nextLit: number;
        if (atBottom || r.top <= endLine) {
          nextLit = entry.words.length;
        } else if (r.top >= startLine) {
          nextLit = 0;
        } else {
          const span = Math.max(1, startLine - endLine + Math.min(r.height, vh * 0.35));
          const ratio = Math.max(0, Math.min(1, (startLine - r.top) / span));
          nextLit = Math.round(ratio * entry.words.length);
        }
        if (nextLit !== entry.lastLit) {
          wordUpdates.push([entry, nextLit]);
        }
      }
      for (const [entry, nextLit] of wordUpdates) {
        entry.lastLit = nextLit;
        const list = entry.words;
        for (let i = 0; i < list.length; i++) {
          list[i].classList.toggle('is-lit', i < nextLit);
        }
      }
    }

    if (reduced || window.innerWidth < 1024) {
      heroFrame?.style.removeProperty('--tb-hero-scale');
      for (const el of cards) {
        if (el.style.getPropertyValue('--tb-parallax')) {
          el.style.removeProperty('--tb-parallax');
        }
      }
      return;
    }

    if (heroFrame) {
      const heroProgress = Math.max(0, Math.min(1, scroll / (vh * 0.85)));
      heroFrame.style.setProperty('--tb-hero-scale', (1 - heroProgress * 0.025).toFixed(4));
    }

    // Batch READ across only 8 top-level showcase frames, then batch WRITE
    updates.length = 0;
    for (const el of cards) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * 0.25 || r.top > vh * 1.25) {
        if (el.style.getPropertyValue('--tb-parallax')) {
          updates.push([el, '']);
        }
        continue;
      }
      const centerDelta = Math.max(-1, Math.min(1, (r.top + r.height * 0.5 - vh * 0.5) / vh));
      updates.push([el, `${(centerDelta * -5).toFixed(2)}px`]);
    }
    for (const [el, val] of updates) {
      if (val) {
        el.style.setProperty('--tb-parallax', val);
      } else {
        el.style.removeProperty('--tb-parallax');
      }
    }
  };

  if (reduced) {
    const onNativeScroll = () => {
      const limit = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      updateScrollEffects(window.scrollY, limit);
    };
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    onNativeScroll();
    return;
  }

  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    wheelMultiplier: 1.0,
    syncTouch: false,
    autoResize: true,
    anchors: true,
  });

  window.__veltronLenis = lenis;

  lenis.on('scroll', ({ scroll, limit }) => {
    updateScrollEffects(scroll, limit);
  });

  const raf = (time: number) => {
    lenis.raf(time);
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
    lenis.scrollTo(dest, { duration: 0.95, offset: -8 });
  });

  let resizeTimer: number | null = null;
  window.addEventListener(
    'resize',
    () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        lenis.resize();
      }, 120);
    },
    { passive: true },
  );

  updateScrollEffects(
    window.scrollY,
    Math.max(1, document.documentElement.scrollHeight - window.innerHeight),
  );
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initVeltronLenis, { once: true });
} else {
  initVeltronLenis();
}
