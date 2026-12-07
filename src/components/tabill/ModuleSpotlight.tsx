import React, { useEffect, useRef, useState } from 'react';
import {
  MARKETING_GROUP_ORDER,
  TABILL_MODULES,
  type TabillModuleDef,
  type TabillModuleId,
} from '@/data/tabill-modules';
import {
  DEMO_CUSTOMERS,
  DEMO_EXPENSES,
  DEMO_INVENTORY,
  DEMO_KOT_TICKETS,
  DEMO_MENU_ITEMS,
  DEMO_ORDERS,
  DEMO_RECIPES,
  DEMO_REPORTS_SERIES,
  DEMO_RESERVATIONS,
  DEMO_STAFF,
  DEMO_TABLES,
  DEMO_WASTAGE,
  type KotTicket,
} from '@/data/tabill-demo-data';
import { TabillModuleIcon } from './TabillIcons';

type TableRecord = (typeof DEMO_TABLES)[number];

const SLIDE_INTERVAL_MS = 3400;

export default function ModuleSpotlight() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const progressAnimRef = useRef<Animation | null>(null);
  const hoverTimerRef = useRef<number | null>(null);

  // Interactive states inside right-hand preview panel
  const [dashScope, setDashScope] = useState<'today' | 'week'>('today');
  const [posExtra, setPosExtra] = useState<number>(0);
  const [tablesState, setTablesState] = useState<TableRecord[]>(() =>
    DEMO_TABLES.slice(0, 6).map((t) => ({ ...t })),
  );
  const [orderTypeFilter, setOrderTypeFilter] = useState<'All' | 'Dine-in' | 'Takeaway'>('All');
  const [kotState, setKotState] = useState<KotTicket[]>(() =>
    DEMO_KOT_TICKETS.map((k) => ({ ...k, items: [...k.items] })),
  );
  const [recipeIndex, setRecipeIndex] = useState(0);
  const [reportTab, setReportTab] = useState<'week' | 'today' | 'month'>('week');
  const [resSeated, setResSeated] = useState<Record<string, boolean>>({});
  const [moduleFlags, setModuleFlags] = useState<Record<string, boolean>>({
    'Counter POS & KOT Routing': true,
    'Dining Floor & Table Status': true,
    'Recipe BOM & Stock Ledger': true,
    'Role-Based Staff Permissions': true,
  });
  const [printerPaper, setPrinterPaper] = useState<'80mm' | '58mm'>('80mm');

  const activeMod = TABILL_MODULES[activeIndex];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (typeof IntersectionObserver !== 'function' || !rootRef.current) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || reducedMotion) return;
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % TABILL_MODULES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [inView, paused, reducedMotion]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) window.clearTimeout(hoverTimerRef.current);
      progressAnimRef.current?.cancel();
    };
  }, []);

  useEffect(() => {
    const el = progressRef.current;
    if (!el || reducedMotion || typeof el.animate !== 'function') return;
    progressAnimRef.current?.cancel();
    const anim = el.animate(
      [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }],
      { duration: SLIDE_INTERVAL_MS, fill: 'forwards', easing: 'linear' },
    );
    if (paused || !inView) anim.pause();
    progressAnimRef.current = anim;

    const bodyEl = bodyRef.current;
    if (bodyEl && typeof bodyEl.animate === 'function') {
      bodyEl.animate([{ opacity: 0.72 }, { opacity: 1 }], {
        duration: 130,
        easing: 'ease-out',
      });
    }
  }, [activeIndex, reducedMotion]);

  useEffect(() => {
    const anim = progressAnimRef.current;
    if (!anim || reducedMotion) return;
    if (paused || !inView) {
      anim.pause();
    } else {
      anim.play();
    }
  }, [paused, inView, reducedMotion]);

  const cancelHoverTimer = () => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  };

  const selectById = (modId: TabillModuleId) => {
    cancelHoverTimer();
    const idx = TABILL_MODULES.findIndex((m) => m.id === modId);
    if (idx >= 0) setActiveIndex(idx);
  };

  const scheduleHoverSelect = (modId: TabillModuleId) => {
    if (typeof window === 'undefined' || window.innerWidth < 1024) return;
    cancelHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      const idx = TABILL_MODULES.findIndex((m) => m.id === modId);
      if (idx >= 0) setActiveIndex(idx);
    }, 32);
  };

  const cycleTable = (id: string) => {
    const order: TableRecord['status'][] = ['Available', 'Occupied', 'Billing', 'Reserved'];
    setTablesState((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: order[(order.indexOf(t.status) + 1) % order.length] } : t,
      ),
    );
  };

  const bumpKot = (id: string) => {
    const order: KotTicket['status'][] = ['Queued', 'Preparing', 'Ready'];
    setKotState((prev) =>
      prev.map((k) =>
        k.id === id ? { ...k, status: order[(order.indexOf(k.status) + 1) % order.length] } : k,
      ),
    );
  };

  const renderInteractiveVisual = (mod: TabillModuleDef) => {
    switch (mod.id) {
      case 'dashboard': {
        const series = DEMO_REPORTS_SERIES[dashScope];
        const max = Math.max(...series.bars.map((b) => b.value));
        return (
          <div className="tb-spot-stack">
            <div className="tb-spot-metrics">
              <div className="tb-spot-metric">
                <span>{dashScope === 'today' ? 'Daily Sales' : 'Weekly Sales'}</span>
                <strong>₹{series.totalSales.toLocaleString('en-IN')}</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Orders Logged</span>
                <strong>{series.orderCount}</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Active Tables</span>
                <strong>6 / 10</strong>
              </div>
            </div>
            <div className="tb-spot-box">
              <div className="tb-spot-box__head">
                <strong>{dashScope === 'today' ? 'Hourly Sales Trend' : '7-Day Sales Trend'}</strong>
                <div className="tb-spot-pills">
                  <button
                    type="button"
                    className={`tb-spot-pill ${dashScope === 'today' ? 'is-active' : ''}`}
                    onClick={() => setDashScope('today')}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className={`tb-spot-pill ${dashScope === 'week' ? 'is-active' : ''}`}
                    onClick={() => setDashScope('week')}
                  >
                    Week
                  </button>
                </div>
              </div>
              <div className="tb-spot-bars">
                {series.bars.map((b) => {
                  const pct = Math.round((b.value / max) * 100);
                  return (
                    <div key={b.label} className="tb-spot-bar-col">
                      <div
                        className="tb-spot-bar"
                        style={{
                          height: `${Math.max(18, Math.round((pct / 100) * 64))}px`,
                          backgroundColor: b.value === max ? '#c23b00' : 'rgba(194,59,0,0.28)',
                        }}
                      />
                      <span>{b.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case 'pos': {
        const dosaQty = 2 + posExtra;
        const dosaAmount = dosaQty * 160;
        const billTotal = dosaAmount + 290 + 120;
        return (
          <div className="tb-spot-stack">
            <div className="tb-spot-metrics">
              <div className="tb-spot-metric">
                <span>Active Table</span>
                <strong>T-04 (Dine-in)</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Bill Total</span>
                <strong>₹{billTotal.toLocaleString('en-IN')}</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Mode</span>
                <strong>POS Billing</strong>
              </div>
            </div>
            <div className="tb-spot-box">
              <div className="tb-spot-box__head">
                <strong>Counter Order #1044</strong>
                <button
                  type="button"
                  className="tb-spot-pill is-active"
                  onClick={() => setPosExtra((n) => (n + 1) % 4)}
                >
                  + Add Dosa
                </button>
              </div>
              <div className="tb-spot-list">
                <div className="tb-spot-row">
                  <span>{dosaQty}× Ghee Roast Masala Dosa</span>
                  <strong>₹{dosaAmount}</strong>
                </div>
                <div className="tb-spot-row">
                  <span>1× Paneer Tikka Platter</span>
                  <strong>₹290</strong>
                </div>
                <div className="tb-spot-row">
                  <span>2× Madras Filter Coffee</span>
                  <strong>₹120</strong>
                </div>
              </div>
            </div>
          </div>
        );
      }

      case 'tables': {
        const busyCount = tablesState.filter((t) => t.status === 'Occupied' || t.status === 'Billing').length;
        return (
          <div className="tb-spot-stack">
            <div className="tb-spot-metrics">
              <div className="tb-spot-metric">
                <span>Dining Floor</span>
                <strong>10 Tables</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Occupied / Billing</span>
                <strong>{busyCount} Active</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Action</span>
                <strong>Click any table</strong>
              </div>
            </div>
            <div className="tb-tables-grid">
              {tablesState.map((t) => {
                const cls =
                  t.status === 'Available'
                    ? 'tb-badge--ok'
                    : t.status === 'Occupied'
                      ? 'tb-badge--busy'
                      : t.status === 'Billing'
                        ? 'tb-badge--warn'
                        : 'tb-badge--info';
                return (
                  <button
                    key={t.id}
                    type="button"
                    className="tb-table-tile"
                    onClick={() => cycleTable(t.id)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                      <strong style={{ color: '#0f172a' }}>{t.label}</strong>
                      <span style={{ fontSize: 11, color: '#475569' }}>{t.seats}s</span>
                    </div>
                    <span className={`tb-badge ${cls}`}>{t.status}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      }

      case 'orders': {
        const filtered =
          orderTypeFilter === 'All'
            ? DEMO_ORDERS
            : DEMO_ORDERS.filter((o) => o.type === orderTypeFilter);
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Recent Orders</strong>
              <div className="tb-spot-pills">
                {(['All', 'Dine-in', 'Takeaway'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    className={`tb-spot-pill ${orderTypeFilter === f ? 'is-active' : ''}`}
                    onClick={() => setOrderTypeFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <div className="tb-spot-list">
              {filtered.slice(0, 4).map((o) => (
                <div key={o.id} className="tb-spot-row">
                  <div>
                    <strong>{o.id}</strong> · {o.tableOrGuest}
                    <div style={{ fontSize: 11, color: '#475569' }}>{o.type} · {o.time}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className={`tb-badge ${o.status === 'Billed' ? 'tb-badge--ok' : o.status === 'Ready' ? 'tb-badge--info' : 'tb-badge--busy'}`}>
                      {o.status}
                    </span>
                    <strong>₹{o.amount}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'menu':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Active Menu Catalogue</strong>
              <span className="tb-badge tb-badge--ok">4 Categories</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_MENU_ITEMS.slice(0, 4).map((item) => (
                <div key={item.id} className="tb-spot-row">
                  <div>
                    <strong>{item.name}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>{item.code} · {item.category}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="tb-badge tb-badge--ok">Available</span>
                    <strong>₹{item.price}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'kot':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>KOT Kitchen Queue</strong>
              <span className="tb-badge tb-badge--busy">Click ticket to bump</span>
            </div>
            <div className="tb-spot-list">
              {kotState.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  className="tb-spot-row tb-spot-row--interactive"
                  onClick={() => bumpKot(k.id)}
                >
                  <div>
                    <strong>{k.id}</strong> · {k.station} ({k.table})
                    <div style={{ fontSize: 11, color: '#475569' }}>
                      {k.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                    </div>
                  </div>
                  <span className={`tb-badge ${k.status === 'Ready' ? 'tb-badge--ok' : k.status === 'Preparing' ? 'tb-badge--busy' : 'tb-badge--warn'}`}>
                    {k.status}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );

      case 'inventory':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Kitchen Ingredient Stock Ledger</strong>
              <span className="tb-badge tb-badge--info">Storage Synced</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_INVENTORY.slice(0, 4).map((inv) => (
                <div key={inv.id} className="tb-spot-row">
                  <div>
                    <strong>{inv.name}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>{inv.storage}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <strong>{inv.qty} {inv.unit}</strong>
                    <span className={`tb-badge ${inv.status === 'Stocked' ? 'tb-badge--ok' : 'tb-badge--warn'}`}>
                      {inv.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'recipes': {
        const r = DEMO_RECIPES[recipeIndex] || DEMO_RECIPES[0];
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>BOM: {r.dishName}</strong>
              <div className="tb-spot-pills">
                {DEMO_RECIPES.map((rec, idx) => (
                  <button
                    key={rec.id}
                    type="button"
                    className={`tb-spot-pill ${idx === recipeIndex ? 'is-active' : ''}`}
                    onClick={() => setRecipeIndex(idx)}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            </div>
            <div className="tb-spot-list">
              {r.ingredients.map((ing) => (
                <div key={ing.name} className="tb-spot-row">
                  <span>{ing.name}</span>
                  <strong>{ing.qty} · ₹{ing.unitCost}</strong>
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'wastage':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Food Wastage Tracking Ledger</strong>
              <span className="tb-badge tb-badge--warn">Daily Review</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_WASTAGE.map((w) => (
                <div key={w.id} className="tb-spot-row">
                  <div>
                    <strong>{w.item}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>{w.date} · {w.reason}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span>{w.qty}</span>
                    <strong>₹{w.estimatedLoss}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'expenses':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Restaurant Operating Expenses</strong>
              <span className="tb-badge tb-badge--info">4 Entries</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_EXPENSES.map((ex) => (
                <div key={ex.id} className="tb-spot-row">
                  <div>
                    <strong>{ex.title}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>{ex.date} · {ex.category}</div>
                  </div>
                  <strong>₹{ex.amount.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>
        );

      case 'reservations':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Dining Reservations</strong>
              <span className="tb-badge tb-badge--info">Click to check-in</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_RESERVATIONS.map((res) => {
                const seated = resSeated[res.id] ? 'Seated' : res.status;
                return (
                  <button
                    key={res.id}
                    type="button"
                    className="tb-spot-row tb-spot-row--interactive"
                    onClick={() => setResSeated((prev) => ({ ...prev, [res.id]: !prev[res.id] }))}
                  >
                    <div>
                      <strong>{res.time} · {res.guest}</strong>
                      <div style={{ fontSize: 11, color: '#475569' }}>{res.area} · Table {res.table} ({res.partySize} guests)</div>
                    </div>
                    <span className={`tb-badge ${seated === 'Seated' ? 'tb-badge--ok' : seated === 'Confirmed' ? 'tb-badge--info' : 'tb-badge--warn'}`}>
                      {seated}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'customers':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Regular Guest Directory</strong>
              <span className="tb-badge tb-badge--ok">Visit History</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_CUSTOMERS.map((c) => (
                <div key={c.id} className="tb-spot-row">
                  <div>
                    <strong>{c.name}</strong>
                    <div style={{ fontSize: 11, color: '#475569' }}>{c.preference} · {c.visits} visits</div>
                  </div>
                  <strong>₹{c.sampleSpend.toLocaleString('en-IN')}</strong>
                </div>
              ))}
            </div>
          </div>
        );

      case 'reports': {
        const w = DEMO_REPORTS_SERIES[reportTab];
        const max = Math.max(...w.bars.map((b) => b.value));
        return (
          <div className="tb-spot-stack">
            <div className="tb-spot-metrics">
              <div className="tb-spot-metric">
                <span>Sales Volume</span>
                <strong>₹{w.totalSales.toLocaleString('en-IN')}</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Total Orders</span>
                <strong>{w.orderCount}</strong>
              </div>
              <div className="tb-spot-metric">
                <span>Expenses</span>
                <strong>₹{w.expenseTotal.toLocaleString('en-IN')}</strong>
              </div>
            </div>
            <div className="tb-spot-box">
              <div className="tb-spot-box__head">
                <strong>Outlet Performance</strong>
                <div className="tb-spot-pills">
                  {(['today', 'week', 'month'] as const).map((rKey) => (
                    <button
                      key={rKey}
                      type="button"
                      className={`tb-spot-pill ${reportTab === rKey ? 'is-active' : ''}`}
                      onClick={() => setReportTab(rKey)}
                    >
                      {rKey}
                    </button>
                  ))}
                </div>
              </div>
              <div className="tb-spot-bars">
                {w.bars.map((b) => {
                  const pct = Math.round((b.value / max) * 100);
                  return (
                    <div key={b.label} className="tb-spot-bar-col">
                      <div
                        className="tb-spot-bar"
                        style={{
                          height: `${Math.max(18, Math.round((pct / 100) * 64))}px`,
                          backgroundColor: b.value === max ? '#c23b00' : 'rgba(194,59,0,0.28)',
                        }}
                      />
                      <span>{b.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      }

      case 'staff':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Staff Access &amp; Role Permissions</strong>
              <span className="tb-badge tb-badge--info">RBAC Active</span>
            </div>
            <div className="tb-spot-list">
              {DEMO_STAFF.map((s) => (
                <div key={s.id} className="tb-spot-row">
                  <div>
                    <strong>{s.member}</strong> · {s.role}
                    <div style={{ fontSize: 11, color: '#475569' }}>{s.shift}</div>
                  </div>
                  <span className="tb-badge tb-badge--ok">Assigned</span>
                </div>
              ))}
            </div>
          </div>
        );

      case 'system-modules':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Outlet Capabilities</strong>
              <span className="tb-badge tb-badge--ok">Click to toggle</span>
            </div>
            <div className="tb-spot-list">
              {Object.keys(moduleFlags).map((name) => {
                const enabled = moduleFlags[name];
                return (
                  <button
                    key={name}
                    type="button"
                    className="tb-spot-row tb-spot-row--interactive"
                    onClick={() => setModuleFlags((prev) => ({ ...prev, [name]: !prev[name] }))}
                  >
                    <strong>{name}</strong>
                    <span className={`tb-badge ${enabled ? 'tb-badge--ok' : 'tb-badge--warn'}`}>
                      {enabled ? 'Enabled' : 'Paused'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );

      case 'settings':
        return (
          <div className="tb-spot-box">
            <div className="tb-spot-box__head">
              <strong>Print &amp; Receipt Configuration</strong>
              <div className="tb-spot-pills">
                {(['80mm', '58mm'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    className={`tb-spot-pill ${printerPaper === sz ? 'is-active' : ''}`}
                    onClick={() => setPrinterPaper(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
            <div className="tb-spot-list">
              <div className="tb-spot-row">
                <span>Main Counter Receipt Printer</span>
                <strong>{printerPaper} · USB / LAN</strong>
              </div>
              <div className="tb-spot-row">
                <span>Kitchen Station KOT Slips</span>
                <strong>South Counter, Tandoor</strong>
              </div>
              <div className="tb-spot-row">
                <span>Tax &amp; Invoice Header</span>
                <strong>INR (₹) Format</strong>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      ref={rootRef}
      className="grid"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="span-5 split-col">
        <div className="section-head" style={{ marginBottom: 10 }}>
          <h2 id="modules-h">16 Modules. One Platform for Your Restaurant.</h2>
        </div>
        <p style={{ fontSize: 16, lineHeight: 1.5, color: 'var(--p-muted)' }}>
          Explore the tools Tabill brings together to support everyday restaurant
          operations, kitchen management and business administration.
        </p>

        <div
          className="tb-mod-left-suites"
          role="tablist"
          aria-label="Tabill 16 Modules Interactive Slideshow"
        >
          {MARKETING_GROUP_ORDER.map((group) => {
            const items = TABILL_MODULES.filter((m) => m.marketingGroup === group);
            return (
              <div key={group} className="tb-mod-group">
                <div className="tb-mod-group__head">
                  <h3 style={{ margin: 0, color: 'var(--p-ink)' }}>{group}</h3>
                </div>
                <div className="tb-mod-list tb-mod-list--two">
                  {items.map((mod) => {
                    const globalIdx = TABILL_MODULES.findIndex((x) => x.id === mod.id);
                    const isActive = globalIdx === activeIndex;
                    return (
                      <div key={mod.id} className="tb-mod-item">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          className={`tb-mod-tab ${isActive ? 'is-active' : ''}`}
                          onClick={() => selectById(mod.id)}
                          onMouseEnter={() => scheduleHoverSelect(mod.id)}
                          onMouseLeave={cancelHoverTimer}
                        >
                          <span className="tb-mod-link__title">{mod.label}</span>
                          <span className="tb-mod-tab__right">
                            <span className="tb-mod-tab__idx">
                              {String(globalIdx + 1).padStart(2, '0')}
                            </span>
                            <span className="tb-mod-tab__arrow" aria-hidden="true">
                              →
                            </span>
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="span-6 start-7">
        <div
          className={`ui ui-tabill tb-ui-card tb-mod-spotlight ${paused || !inView ? 'is-paused' : ''}`}
          role="tabpanel"
          aria-live="polite"
          aria-label={`${activeMod.label} module interactive preview`}
        >
          <div className="tb-mod-spotlight__bar">
            <div className="tb-mod-spotlight__title">
              <span className="tb-mod-spotlight__icon">
                <TabillModuleIcon name={activeMod.icon} size={17} />
              </span>
              <div>
                <strong style={{ display: 'block', fontSize: 14, color: '#0f172a' }}>
                  {activeMod.label}
                </strong>
                <div style={{ fontSize: 12, color: '#475569' }}>{activeMod.marketingGroup}</div>
              </div>
            </div>

            <span className="tb-badge tb-badge--busy">
              {String(activeIndex + 1).padStart(2, '0')} / {TABILL_MODULES.length}
            </span>
          </div>

          <div className="tb-hero-progress" aria-hidden="true">
            <span ref={progressRef} className="tb-hero-progress__bar" />
          </div>

          <div ref={bodyRef} className="tb-mod-spotlight__body">
            <div className="tb-mod-spotlight__desc">
              <p style={{ margin: 0, fontSize: 13.5, color: '#1e293b', lineHeight: 1.45 }}>
                {activeMod.shortDesc}
              </p>
              <span style={{ fontSize: 11.5, color: '#475569', fontFamily: 'var(--font-mono)' }}>
                {activeMod.viewSubtitle}
              </span>
            </div>

            {renderInteractiveVisual(activeMod)}
          </div>

          <div className="tb-mod-spotlight__foot">
            <div className="tb-mod-dots" aria-hidden="true">
              {TABILL_MODULES.map((m, idx) => (
                <span key={m.id} className={idx === activeIndex ? 'is-active' : ''} />
              ))}
            </div>
            <a
              href="#app-preview"
              className="tb-hero-foot-link"
              data-select-module={activeMod.id}
              data-track="module_explore"
              data-track-module={activeMod.id}
            >
              Open {activeMod.label} in workspace →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
