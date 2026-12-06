import React, { useEffect, useState } from 'react';
import {
  SIDEBAR_GROUP_ORDER,
  TABILL_MODULES,
  type TabillModuleId,
} from '@/data/tabill-modules';
import {
  DEMO_KOT_TICKETS,
  DEMO_MENU_ITEMS,
  DEMO_RESERVATIONS,
  INITIAL_CART_QUANTITIES,
  type KotTicket,
  type ReservationRecord,
} from '@/data/tabill-demo-data';
import { TabillModuleIcon, TabillWordmark } from './TabillIcons';
import { AppPreviewWorkspaceBody } from './AppPreviewWorkspaces';

declare global {
  interface Window {
    veltronTrack?: (eventName: string, params?: Record<string, unknown>) => void;
    tabillSelectModule?: (id: TabillModuleId) => void;
  }
}

export function AppPreview() {
  const [activeModule, setActiveModule] = useState<TabillModuleId>('dashboard');
  const [cart, setCart] = useState<Record<string, number>>(() => ({
    ...INITIAL_CART_QUANTITIES,
  }));
  const [posCategory, setPosCategory] = useState<string>('All');
  const [orderMode, setOrderMode] = useState<'Dine-in' | 'Takeaway'>('Dine-in');
  const [selectedTableId, setSelectedTableId] = useState<string>('t4');
  const [kotStatusNote, setKotStatusNote] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<string>('All');
  const [menuAvailability, setMenuAvailability] = useState<Record<string, boolean>>({});
  const [kotTickets, setKotTickets] = useState<KotTicket[]>(() =>
    DEMO_KOT_TICKETS.map((k) => ({ ...k, items: [...k.items] })),
  );
  const [selectedRecipeId, setSelectedRecipeId] = useState<string>('r1');
  const [reportRange, setReportRange] = useState<'today' | 'week' | 'month'>('today');
  const [reservations, setReservations] = useState<ReservationRecord[]>(() =>
    DEMO_RESERVATIONS.map((r) => ({ ...r })),
  );
  const [enabledModules, setEnabledModules] = useState<Record<string, boolean>>({});
  const [receiptType, setReceiptType] = useState<'bill' | 'kot'>('bill');
  const [printCompact, setPrintCompact] = useState<boolean>(false);

  const trackInteraction = (detail: Record<string, unknown>) => {
    window.veltronTrack?.('pos_demo_interaction', detail);
  };

  const selectModule = (id: TabillModuleId) => {
    setActiveModule(id);
    window.veltronTrack?.('module_explore', { module: id });
  };

  useEffect(() => {
    const handler = (ev: Event) => {
      const custom = ev as CustomEvent<{ moduleId?: TabillModuleId }>;
      if (custom.detail?.moduleId) {
        setActiveModule(custom.detail.moduleId);
      }
    };
    window.tabillSelectModule = (id: TabillModuleId) => setActiveModule(id);
    window.addEventListener('tabill:select-module', handler as EventListener);
    return () => {
      window.removeEventListener('tabill:select-module', handler as EventListener);
    };
  }, []);

  const handleUpdateCart = (itemId: string, delta: number) => {
    setKotStatusNote(null);
    setCart((prev) => {
      const next = Math.max(0, (prev[itemId] || 0) + delta);
      return { ...prev, [itemId]: next };
    });
    trackInteraction({ action: 'cart_update', itemId });
  };

  const handleGenerateSampleKot = () => {
    setKotStatusNote('KOT-220 queued in demo state');
    trackInteraction({ action: 'generate_kot' });
  };

  const handleAdvanceKot = (id: string) => {
    setKotTickets((prev) =>
      prev.map((k) => {
        if (k.id !== id) return k;
        const nextStatus =
          k.status === 'Queued'
            ? 'Preparing'
            : k.status === 'Preparing'
              ? 'Ready'
              : 'Queued';
        return { ...k, status: nextStatus };
      }),
    );
    trackInteraction({ action: 'advance_kot', id });
  };

  const handleCycleReservation = (id: string) => {
    setReservations((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const next =
          r.status === 'Confirmed'
            ? 'Seated'
            : r.status === 'Seated'
              ? 'Waitlist'
              : 'Confirmed';
        return { ...r, status: next };
      }),
    );
    trackInteraction({ action: 'cycle_reservation', id });
  };

  const handleResetDemo = () => {
    setActiveModule('dashboard');
    setCart({ ...INITIAL_CART_QUANTITIES });
    setPosCategory('All');
    setOrderMode('Dine-in');
    setSelectedTableId('t4');
    setKotStatusNote(null);
    setOrderFilter('All');
    setMenuAvailability({});
    setKotTickets(DEMO_KOT_TICKETS.map((k) => ({ ...k, items: [...k.items] })));
    setSelectedRecipeId('r1');
    setReportRange('today');
    setReservations(DEMO_RESERVATIONS.map((r) => ({ ...r })));
    setEnabledModules({});
    setReceiptType('bill');
    setPrintCompact(false);
    trackInteraction({ action: 'reset_demo' });
  };

  const activeDef =
    TABILL_MODULES.find((m) => m.id === activeModule) || TABILL_MODULES[0];

  const liveCartTotal = DEMO_MENU_ITEMS.reduce(
    (sum, item) => sum + item.price * (cart[item.id] || 0),
    0,
  );
  const liveCartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div className="tb-preview-outer">
      <div className="tb-preview-head">
        <div>
          <h2 id="preview-h">Interactive Tabill Restaurant POS Workspace</h2>
          <p className="t-lead muted" style={{ marginTop: 6 }}>
            Click any module in the sidebar to inspect billing, kitchen, stock and reports.
          </p>
        </div>
        <div className="tb-preview-meta">
          <span className="tb-demo-pill">16 Live Modules · Tabill v1.0</span>
          <button
            type="button"
            className="tb-reset-link"
            onClick={handleResetDemo}
          >
            Reset workspace preview
          </button>
        </div>
      </div>

      <div className="ui ui-tabill app-frame tb-stage">
        <div
          className="tb-window"
          role="region"
          aria-label="Tabill Smart Restaurant POS Interactive Preview"
        >
          <div className="tb-window__bar">
            <div className="tb-lights" aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className="tb-window__title">
              Tabill · {activeDef.label}
            </div>
            <div className="tb-window__sample">Tabill v1.0</div>
          </div>

          <div className="tb-window__shell">
            <aside className="tb-sidebar" aria-label="Tabill Modules">
              <div className="tb-sidebar__brand">
                <TabillWordmark size={28} />
                <div className="tb-sidebar__brand-text">
                  <span className="tb-sidebar__brand-title">Tabill</span>
                  <span className="tb-sidebar__brand-sub">Smart Restaurant POS</span>
                </div>
              </div>

              <div className="tb-sidebar__user">
                <div>
                  <span className="tb-sidebar__user-kicker">SIGNED IN AS</span>
                  <span className="tb-sidebar__user-name">admin</span>
                  <span className="tb-sidebar__user-role">SUPER ADMIN</span>
                </div>
              </div>

              <div className="tb-sidebar__scroll">
                {SIDEBAR_GROUP_ORDER.map((group) => (
                  <div key={group} className="tb-sidebar__group">
                    <span className="tb-sidebar__group-label">{group}</span>
                    {TABILL_MODULES.filter((m) => m.sidebarGroup === group).map(
                      (mod) => {
                        const isActive = mod.id === activeModule;
                        return (
                          <button
                            key={mod.id}
                            type="button"
                            className={`tb-sidebar__item ${isActive ? 'is-active' : ''}`}
                            aria-label={mod.label}
                            aria-current={isActive ? 'page' : undefined}
                            title={mod.label}
                            onClick={() => selectModule(mod.id)}
                          >
                            <TabillModuleIcon name={mod.icon} size={16} />
                            <span className="tb-sidebar__item-label">
                              {mod.label}
                            </span>
                          </button>
                        );
                      },
                    )}
                  </div>
                ))}
              </div>

              <div className="tb-sidebar__footer">
                Tabill v1.0 · High-Speed Core
              </div>
            </aside>

            <div className="tb-workspace">
              <div className="tb-workspace__header">
                <div className="tb-workspace__crumb">
                  <span style={{ color: '#b83800', display: 'inline-flex' }}>
                    <TabillModuleIcon name={activeDef.icon} size={16} />
                  </span>
                  <h4>{activeDef.label}</h4>
                  <span className="tb-workspace__sub">
                    · {activeDef.viewSubtitle}
                  </span>
                </div>
                <div className="tb-workspace__actions">
                  <button
                    type="button"
                    className="tb-app-btn"
                    onClick={() => selectModule('kot')}
                  >
                    KOT Queue
                  </button>
                  <button
                    type="button"
                    className="tb-app-btn tb-app-btn--primary"
                    onClick={() => selectModule('pos')}
                  >
                    + New Order ({liveCartCount})
                  </button>
                </div>
              </div>

              <div className="tb-workspace__body">
                <AppPreviewWorkspaceBody
                  activeModule={activeModule}
                  onSelectModule={selectModule}
                  cart={cart}
                  onUpdateCart={handleUpdateCart}
                  posCategory={posCategory}
                  onPosCategory={setPosCategory}
                  orderMode={orderMode}
                  onOrderMode={setOrderMode}
                  selectedTableId={selectedTableId}
                  onSelectTable={(id) => {
                    setSelectedTableId(id);
                    trackInteraction({ action: 'select_table', id });
                  }}
                  kotStatusNote={kotStatusNote}
                  onGenerateSampleKot={handleGenerateSampleKot}
                  orderFilter={orderFilter}
                  onOrderFilter={setOrderFilter}
                  menuAvailability={menuAvailability}
                  onToggleMenuAvailability={(id) => {
                    setMenuAvailability((prev) => ({
                      ...prev,
                      [id]: prev[id] === false,
                    }));
                    trackInteraction({ action: 'toggle_menu_item', id });
                  }}
                  kotTickets={kotTickets}
                  onAdvanceKot={handleAdvanceKot}
                  selectedRecipeId={selectedRecipeId}
                  onSelectRecipe={(id) => {
                    setSelectedRecipeId(id);
                    trackInteraction({ action: 'select_recipe', id });
                  }}
                  reportRange={reportRange}
                  onReportRange={(r) => {
                    setReportRange(r);
                    trackInteraction({ action: 'report_range', range: r });
                  }}
                  reservations={reservations}
                  onCycleReservation={handleCycleReservation}
                  enabledModules={enabledModules}
                  onToggleSystemModule={(id) => {
                    setEnabledModules((prev) => ({
                      ...prev,
                      [id]: prev[id] === false,
                    }));
                    trackInteraction({ action: 'toggle_module_setting', id });
                  }}
                  receiptType={receiptType}
                  onReceiptType={setReceiptType}
                  printCompact={printCompact}
                  onTogglePrintCompact={() => setPrintCompact((v) => !v)}
                />
              </div>
            </div>

            {/* Integrated Active Counter Cart Inspector Docket at >= 1280px (inside .tb-window bounds) */}
            <aside
              className="tb-float-kot"
              aria-label="Active Counter Order Summary"
            >
              <div className="tb-float-kot__head">
                <strong style={{ color: '#b83800', fontSize: 13 }}>Counter Order</strong>
                <span className="tb-badge tb-badge--busy">{liveCartCount} items</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ color: '#475569', fontSize: 12 }}>Order Subtotal</span>
                <strong style={{ color: '#0f172a', fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
                  ₹{liveCartTotal.toLocaleString('en-IN')}
                </strong>
              </div>
              <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.45 }}>
                Table T-04 · Dine-in billing linked with Kitchen Tickets.
              </div>
              <div style={{ borderTop: '1px solid #eef2f6', paddingTop: 10, display: 'grid', gap: 6, fontSize: 12, color: '#334155' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Outlet</span>
                  <strong>Veltron Kitchen</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Active KOTs</span>
                  <strong>{kotTickets.filter((k) => k.status !== 'Ready').length} in kitchen</strong>
                </div>
              </div>
              <button
                type="button"
                className="tb-app-btn tb-app-btn--primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: 'auto' }}
                onClick={() => selectModule('pos')}
              >
                Open POS Cart
              </button>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
