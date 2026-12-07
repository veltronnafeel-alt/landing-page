/**
 * Initializes synchronized left-to-right interactive slideshows across feature sections,
 * plus interactive controls inside right-hand preview cards.
 * Supports auto-advance, click selection, desktop hover preview, and prefers-reduced-motion.
 */
export function initTabSlideshows(): void {
  if (typeof window === 'undefined') return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const containers = Array.from(document.querySelectorAll<HTMLElement>('[data-tb-slideshow]'));

  for (const root of containers) {
    const tabs = Array.from(root.querySelectorAll<HTMLElement>('[data-slide-tab]'));
    const panels = Array.from(root.querySelectorAll<HTMLElement>('[data-slide-panel]'));
    const badgeEl = root.querySelector<HTMLElement>('[data-slide-badge]');
    const stepEl = root.querySelector<HTMLElement>('[data-slide-step]');
    const progressEl = root.querySelector<HTMLElement>('[data-slide-progress]');
    if (!tabs.length) continue;

    const order = tabs.map((t) => t.getAttribute('data-slide-tab') || '').filter(Boolean);
    const intervalMs = Number(root.getAttribute('data-slide-interval') || '3400');
    let currentIdx = 0;
    let paused = false;
    let inView = false;
    let timer: number | null = null;
    let hoverTimer: number | null = null;
    let progressAnim: Animation | null = null;

    const syncProgress = () => {
      if (!progressAnim) return;
      if (paused || !inView || reduced) {
        progressAnim.pause();
      } else {
        progressAnim.play();
      }
    };

    const restartProgress = () => {
      if (!progressEl || reduced || typeof progressEl.animate !== 'function') return;
      progressAnim?.cancel();
      progressAnim = progressEl.animate(
        [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
        { duration: intervalMs, fill: 'forwards', easing: 'linear' },
      );
      if (paused || !inView) progressAnim.pause();
    };

    const show = (target: string) => {
      const idx = order.indexOf(target);
      if (idx >= 0) currentIdx = idx;

      for (const tab of tabs) {
        const on = tab.getAttribute('data-slide-tab') === target;
        tab.classList.toggle('is-active', on);
        if (tab.getAttribute('role') === 'tab') {
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
        } else {
          tab.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
      }

      for (const panel of panels) {
        const on = panel.getAttribute('data-slide-panel') === target;
        panel.hidden = !on;
        if (on && badgeEl) {
          badgeEl.textContent = panel.getAttribute('data-slide-label') || badgeEl.textContent;
        }
      }

      if (stepEl) {
        stepEl.textContent = `${String(currentIdx + 1).padStart(2, '0')} / ${String(order.length).padStart(2, '0')}`;
      }
      restartProgress();
    };

    const stopTimer = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const startTimer = () => {
      if (reduced || paused || !inView || timer !== null || order.length < 2) return;
      timer = window.setInterval(() => {
        if (paused || !inView) return;
        currentIdx = (currentIdx + 1) % order.length;
        show(order[currentIdx]);
      }, intervalMs);
    };

    if (typeof IntersectionObserver === 'function') {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            inView = entry.isIntersecting;
            root.classList.toggle('is-paused', paused || !inView);
            syncProgress();
            if (inView) {
              startTimer();
            } else {
              stopTimer();
            }
          }
        },
        { threshold: 0.2 },
      );
      io.observe(root);
    } else {
      inView = true;
    }

    for (const tab of tabs) {
      const target = tab.getAttribute('data-slide-tab') || '';
      tab.addEventListener('click', () => {
        if (hoverTimer !== null) {
          window.clearTimeout(hoverTimer);
          hoverTimer = null;
        }
        show(target);
        stopTimer();
        startTimer();
      });
      tab.addEventListener('mouseenter', () => {
        if (window.innerWidth >= 1024) {
          if (hoverTimer !== null) window.clearTimeout(hoverTimer);
          hoverTimer = window.setTimeout(() => {
            show(target);
          }, 32);
        }
      });
      tab.addEventListener('mouseleave', () => {
        if (hoverTimer !== null) {
          window.clearTimeout(hoverTimer);
          hoverTimer = null;
        }
      });
    }

    // Clicking step pill inside right preview card advances cleanly to next slide
    if (stepEl && order.length > 1) {
      stepEl.setAttribute('title', 'Click to cycle next slide');
      stepEl.style.cursor = 'pointer';
      stepEl.addEventListener('click', () => {
        currentIdx = (currentIdx + 1) % order.length;
        show(order[currentIdx]);
        stopTimer();
        startTimer();
      });
    }

    root.addEventListener('mouseenter', () => {
      paused = true;
      root.classList.add('is-paused');
      syncProgress();
      stopTimer();
    });
    root.addEventListener('mouseleave', () => {
      paused = false;
      root.classList.remove('is-paused');
      syncProgress();
      startTimer();
    });
    root.addEventListener('focusin', () => {
      paused = true;
      root.classList.add('is-paused');
      syncProgress();
      stopTimer();
    });
    root.addEventListener('focusout', (e) => {
      if (!root.contains(e.relatedTarget as Node | null)) {
        paused = false;
        root.classList.remove('is-paused');
        syncProgress();
        startTimer();
      }
    });

    show(order[0]);
    startTimer();
  }

  // Interactive Kitchen & Dining floor toggles inside #kitchen-tables right preview card
  const kitchenSec = document.getElementById('kitchen-tables');
  if (kitchenSec) {
    const tableCycle = [
      { label: 'Available', cls: 'tb-badge--ok' },
      { label: 'Occupied', cls: 'tb-badge--busy' },
      { label: 'Billing', cls: 'tb-badge--warn' },
      { label: 'Reserved', cls: 'tb-badge--info' },
    ];
    for (const tile of Array.from(kitchenSec.querySelectorAll<HTMLElement>('.tb-table-tile'))) {
      tile.style.cursor = 'pointer';
      tile.setAttribute('title', 'Click table to test status change');
      tile.addEventListener('click', () => {
        const badge = tile.querySelector<HTMLElement>('.tb-badge');
        if (!badge) return;
        const cur = badge.textContent?.trim() || 'Available';
        const nextIdx = (tableCycle.findIndex((s) => s.label === cur) + 1) % tableCycle.length;
        const next = tableCycle[nextIdx];
        badge.textContent = next.label;
        badge.className = `tb-badge ${next.cls}`;
      });
    }

    const kotCycle = [
      { label: 'Queued', cls: 'tb-badge--warn' },
      { label: 'Preparing', cls: 'tb-badge--busy' },
      { label: 'Ready', cls: 'tb-badge--ok' },
    ];
    const kotPanel = kitchenSec.querySelector<HTMLElement>('[data-slide-panel="kot"]');
    if (kotPanel) {
      for (const row of Array.from(kotPanel.querySelectorAll<HTMLElement>('.tb-pos-row'))) {
        row.style.cursor = 'pointer';
        row.setAttribute('title', 'Click KOT row to bump station status');
        row.addEventListener('click', () => {
          const badge = row.querySelector<HTMLElement>('.tb-badge');
          if (!badge) return;
          const cur = badge.textContent?.trim() || 'Preparing';
          const next = kotCycle[(kotCycle.findIndex((s) => s.label === cur) + 1) % kotCycle.length];
          badge.textContent = next.label;
          badge.className = `tb-badge ${next.cls}`;
        });
      }
    }

    const resPanel = kitchenSec.querySelector<HTMLElement>('[data-slide-panel="reservations"]');
    if (resPanel) {
      const resCycle = [
        { label: 'Confirmed', cls: 'tb-badge--info' },
        { label: 'Seated', cls: 'tb-badge--ok' },
        { label: 'Waitlist', cls: 'tb-badge--warn' },
      ];
      for (const row of Array.from(resPanel.querySelectorAll<HTMLElement>('.tb-pos-row'))) {
        row.style.cursor = 'pointer';
        row.setAttribute('title', 'Click booking to update seating state');
        row.addEventListener('click', () => {
          const badge = row.querySelector<HTMLElement>('.tb-badge');
          if (!badge) return;
          const cur = badge.textContent?.trim() || 'Confirmed';
          const next = resCycle[(resCycle.findIndex((s) => s.label === cur) + 1) % resCycle.length];
          badge.textContent = next.label;
          badge.className = `tb-badge ${next.cls}`;
        });
      }
    }
  }
}
