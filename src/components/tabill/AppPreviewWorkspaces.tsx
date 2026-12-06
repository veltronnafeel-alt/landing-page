import React from 'react';
import type { TabillModuleId } from '@/data/tabill-modules';
import {
  DEMO_CUSTOMERS,
  DEMO_EXPENSES,
  DEMO_INVENTORY,
  DEMO_MENU_ITEMS,
  DEMO_ORDERS,
  DEMO_RECIPES,
  DEMO_REPORTS_SERIES,
  DEMO_RESERVATIONS,
  DEMO_STAFF,
  DEMO_TABLES,
  DEMO_WASTAGE,
  type KotTicket,
  type MenuItem,
  type ReservationRecord,
} from '@/data/tabill-demo-data';

export interface WorkspaceProps {
  activeModule: TabillModuleId;
  onSelectModule: (id: TabillModuleId) => void;
  cart: Record<string, number>;
  onUpdateCart: (itemId: string, delta: number) => void;
  posCategory: string;
  onPosCategory: (cat: string) => void;
  orderMode: 'Dine-in' | 'Takeaway';
  onOrderMode: (mode: 'Dine-in' | 'Takeaway') => void;
  selectedTableId: string;
  onSelectTable: (id: string) => void;
  kotStatusNote: string | null;
  onGenerateSampleKot: () => void;
  orderFilter: string;
  onOrderFilter: (f: string) => void;
  menuAvailability: Record<string, boolean>;
  onToggleMenuAvailability: (id: string) => void;
  kotTickets: KotTicket[];
  onAdvanceKot: (id: string) => void;
  selectedRecipeId: string;
  onSelectRecipe: (id: string) => void;
  reportRange: 'today' | 'week' | 'month';
  onReportRange: (r: 'today' | 'week' | 'month') => void;
  reservations: ReservationRecord[];
  onCycleReservation: (id: string) => void;
  enabledModules: Record<string, boolean>;
  onToggleSystemModule: (id: string) => void;
  receiptType: 'bill' | 'kot';
  onReceiptType: (t: 'bill' | 'kot') => void;
  printCompact: boolean;
  onTogglePrintCompact: () => void;
}

const formatInr = (val: number) => `₹${val.toLocaleString('en-IN')}`;

export function AppPreviewWorkspaceBody(props: WorkspaceProps) {
  const { activeModule } = props;

  const cartLines = DEMO_MENU_ITEMS.filter((m) => (props.cart[m.id] || 0) > 0).map(
    (m) => ({
      ...m,
      qty: props.cart[m.id],
      lineTotal: m.price * props.cart[m.id],
    }),
  );
  const cartSubtotal = cartLines.reduce((sum, l) => sum + l.lineTotal, 0);
  const cartCount = cartLines.reduce((sum, l) => sum + l.qty, 0);

  if (activeModule === 'dashboard') {
    const activeTables = DEMO_TABLES.filter((t) => t.status !== 'Available').length;
    const pendingKots = props.kotTickets.filter((k) => k.status !== 'Ready').length;
    const bars = DEMO_REPORTS_SERIES.today.bars;
    const maxVal = Math.max(...bars.map((b) => b.value));

    return (
      <div>
        <div className="tb-kpi-grid">
          <div className="tb-kpi-card">
            <span>Daily Sales</span>
            <strong>{formatInr(48620 + cartSubtotal)}</strong>
            <small>Today · Counter &amp; Dining</small>
          </div>
          <div className="tb-kpi-card">
            <span>Orders Logged</span>
            <strong>114</strong>
            <small>Dine-in &amp; Takeaway</small>
          </div>
          <div className="tb-kpi-card">
            <span>Active Tables</span>
            <strong>
              {activeTables} / {DEMO_TABLES.length}
            </strong>
            <small>Main Hall &amp; Courtyard</small>
          </div>
          <div className="tb-kpi-card">
            <span>Pending KOTs</span>
            <strong>{pendingKots}</strong>
            <small>Kitchen stations</small>
          </div>
        </div>

        <div className="tb-split-2">
          <div className="tb-panel-box">
            <div className="tb-panel-box__head">
              <span className="tb-panel-box__title">Hourly Sales Trend (₹)</span>
              <button
                type="button"
                className="tb-app-btn"
                onClick={() => props.onSelectModule('reports')}
              >
                Open Reports
              </button>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))`,
                gap: 8,
                alignItems: 'end',
                height: 112,
                paddingTop: 10,
              }}
            >
              {bars.map((b) => {
                const h = Math.round((b.value / maxVal) * 78);
                return (
                  <div
                    key={b.label}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        maxWidth: 32,
                        height: h,
                        borderRadius: '6px 6px 2px 2px',
                        background:
                          b.value === maxVal ? '#c23b00' : 'rgba(194, 59, 0, 0.25)',
                      }}
                      title={`${b.label}: ${formatInr(b.value)}`}
                    />
                    <span style={{ fontSize: 11, color: '#475569' }}>{b.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="tb-panel-box">
            <div className="tb-panel-box__head">
              <span className="tb-panel-box__title">Module Shortcuts</span>
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              <button
                type="button"
                className="tb-app-btn tb-app-btn--primary"
                style={{ justifyContent: 'space-between' }}
                onClick={() => props.onSelectModule('pos')}
              >
                <span>Open POS Billing ({cartCount} items)</span>
                <span>{formatInr(cartSubtotal)}</span>
              </button>
              <button
                type="button"
                className="tb-app-btn"
                style={{ justifyContent: 'space-between' }}
                onClick={() => props.onSelectModule('kot')}
              >
                <span>Kitchen Tickets (KOT)</span>
                <span>{pendingKots} active</span>
              </button>
              <button
                type="button"
                className="tb-app-btn"
                style={{ justifyContent: 'space-between' }}
                onClick={() => props.onSelectModule('inventory')}
              >
                <span>Inventory Ledger</span>
                <span>6 items tracked</span>
              </button>
            </div>
          </div>
        </div>

        <div className="tb-panel-box" style={{ marginTop: 12 }}>
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">Recent Counter &amp; Table Orders</span>
            <button
              type="button"
              className="tb-app-btn"
              onClick={() => props.onSelectModule('orders')}
            >
              View All Orders
            </button>
          </div>
          <div className="tb-table-scroll">
            <table className="tb-data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Table / Guest</th>
                  <th>Items</th>
                  <th>Status</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_ORDERS.slice(0, 3).map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>{o.tableOrGuest}</td>
                    <td>{o.itemsSummary}</td>
                    <td>
                      <span
                        className={`tb-badge ${
                          o.status === 'Billed'
                            ? 'tb-badge--ok'
                            : o.status === 'Ready'
                              ? 'tb-badge--info'
                              : 'tb-badge--busy'
                        }`}
                      >
                        {o.status}
                      </span>
                    </td>
                    <td>{formatInr(o.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'pos') {
    const categories = ['All', 'South Indian', 'Tandoor', 'Mains', 'Beverages'];
    const filteredItems = DEMO_MENU_ITEMS.filter(
      (item) =>
        (props.posCategory === 'All' || item.category === props.posCategory) &&
        props.menuAvailability[item.id] !== false,
    );
    const activeTable =
      DEMO_TABLES.find((t) => t.id === props.selectedTableId)?.label || 'T-04';

    return (
      <div className="tb-pos-grid">
        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">Menu Selection</span>
            <div className="tb-chip-row" style={{ marginBottom: 0 }}>
              {(['Dine-in', 'Takeaway'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  className={`tb-chip ${props.orderMode === mode ? 'is-active' : ''}`}
                  onClick={() => props.onOrderMode(mode)}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="tb-chip-row">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`tb-chip ${props.posCategory === cat ? 'is-active' : ''}`}
                onClick={() => props.onPosCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="tb-pos-items">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="tb-pos-item-btn"
                onClick={() => props.onUpdateCart(item.id, 1)}
              >
                <small style={{ color: '#475569', fontSize: 11 }}>
                  {item.code} · {item.veg ? 'Veg' : 'Non-Veg'}
                </small>
                <strong>{item.name}</strong>
                <span>{formatInr(item.price)} · + Add</span>
              </button>
            ))}
          </div>
        </div>

        <div className="tb-panel-box" style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">
              Current Order ({props.orderMode === 'Dine-in' ? activeTable : 'Counter'})
            </span>
            <span className="tb-badge tb-badge--busy">{cartCount} items</span>
          </div>

          <div style={{ flex: '1 1 auto' }}>
            {cartLines.length === 0 ? (
              <p style={{ color: '#475569', padding: '16px 0' }}>
                Select dishes from the menu to build an order.
              </p>
            ) : (
              cartLines.map((line) => (
                <div key={line.id} className="tb-cart-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: '#0f172a' }}>{line.name}</div>
                    <div style={{ fontSize: 11, color: '#475569' }}>
                      {formatInr(line.price)} each
                    </div>
                  </div>
                  <div className="tb-qty-ctrl">
                    <button
                      type="button"
                      className="tb-qty-btn"
                      aria-label={`Decrease quantity of ${line.name}`}
                      onClick={() => props.onUpdateCart(line.id, -1)}
                    >
                      −
                    </button>
                    <span style={{ minWidth: 18, textAlign: 'center', fontWeight: 600 }}>
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      className="tb-qty-btn"
                      aria-label={`Increase quantity of ${line.name}`}
                      onClick={() => props.onUpdateCart(line.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div
            style={{
              borderTop: '1px solid #e2e8f0',
              paddingTop: 10,
              marginTop: 10,
              display: 'grid',
              gap: 8,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 15 }}>
              <span>Order Subtotal</span>
              <span>{formatInr(cartSubtotal)}</span>
            </div>
            {props.kotStatusNote ? (
              <div className="tb-badge tb-badge--ok" role="status">
                {props.kotStatusNote}
              </div>
            ) : null}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="tb-app-btn tb-app-btn--primary"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={props.onGenerateSampleKot}
              >
                Create KOT Ticket
              </button>
              <button
                type="button"
                className="tb-app-btn"
                onClick={() => props.onSelectModule('settings')}
              >
                Preview Receipt
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'tables') {
    const selected =
      DEMO_TABLES.find((t) => t.id === props.selectedTableId) || DEMO_TABLES[0];
    return (
      <div className="tb-pos-grid">
        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">Dining Floor Layout</span>
            <span style={{ fontSize: 12, color: '#475569' }}>Select a table</span>
          </div>
          <div className="tb-tables-grid">
            {DEMO_TABLES.map((t) => {
              const badgeCls =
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
                  className={`tb-table-tile ${selected.id === t.id ? 'is-selected' : ''}`}
                  onClick={() => props.onSelectTable(t.id)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <strong style={{ fontSize: 14 }}>{t.label}</strong>
                    <span style={{ fontSize: 11, color: '#475569' }}>{t.seats} seats</span>
                  </div>
                  <span style={{ fontSize: 11, color: '#475569' }}>{t.zone}</span>
                  <span className={`tb-badge ${badgeCls}`}>{t.status}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">Selected Table: {selected.label}</span>
          </div>
          <div style={{ display: 'grid', gap: 10 }}>
            <div>
              <span style={{ fontSize: 11, color: '#475569' }}>Section &amp; Capacity</span>
              <div style={{ fontWeight: 600 }}>
                {selected.zone} · {selected.seats} covers
              </div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#475569' }}>Current Status</span>
              <div style={{ fontWeight: 600 }}>{selected.status}</div>
            </div>
            <div>
              <span style={{ fontSize: 11, color: '#475569' }}>Guest / Order Reference</span>
              <div style={{ fontWeight: 600 }}>
                {selected.guest || 'Open for walk-in seating'}
                {selected.orderNo ? ` (${selected.orderNo})` : ''}
              </div>
            </div>
            {selected.amount ? (
              <div>
                <span style={{ fontSize: 11, color: '#475569' }}>Running Bill</span>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#b83800' }}>
                  {formatInr(selected.amount)}
                </div>
              </div>
            ) : null}
            <button
              type="button"
              className="tb-app-btn tb-app-btn--primary"
              onClick={() => props.onSelectModule('pos')}
            >
              Open Table in POS
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'orders') {
    const filters = ['All', 'Preparing', 'Ready', 'Billed'];
    const rows = DEMO_ORDERS.filter(
      (o) => props.orderFilter === 'All' || o.status === props.orderFilter,
    );
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Customer Order Records</span>
          <div className="tb-chip-row" style={{ marginBottom: 0 }}>
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                className={`tb-chip ${props.orderFilter === f ? 'is-active' : ''}`}
                onClick={() => props.onOrderFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Time</th>
                <th>Type</th>
                <th>Table / Guest</th>
                <th>Items</th>
                <th>Status</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((o) => (
                <tr key={o.id}>
                  <td>{o.id}</td>
                  <td>{o.time}</td>
                  <td>{o.type}</td>
                  <td>{o.tableOrGuest}</td>
                  <td>{o.itemsSummary}</td>
                  <td>
                    <span
                      className={`tb-badge ${
                        o.status === 'Billed'
                          ? 'tb-badge--ok'
                          : o.status === 'Ready'
                            ? 'tb-badge--info'
                            : 'tb-badge--busy'
                      }`}
                    >
                      {o.status}
                    </span>
                  </td>
                  <td>{formatInr(o.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'menu') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Restaurant Menu Catalog</span>
          <span style={{ fontSize: 12, color: '#475569' }}>Toggle item availability</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Dish Name</th>
                <th>Code</th>
                <th>Category</th>
                <th>Diet</th>
                <th>Price</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_MENU_ITEMS.map((m: MenuItem) => {
                const isAvail = props.menuAvailability[m.id] !== false;
                return (
                  <tr key={m.id}>
                    <td>{m.name}</td>
                    <td>{m.code}</td>
                    <td>{m.category}</td>
                    <td>{m.veg ? 'Veg' : 'Non-Veg'}</td>
                    <td>{formatInr(m.price)}</td>
                    <td>
                      <button
                        type="button"
                        className={`tb-chip ${isAvail ? 'is-active' : ''}`}
                        onClick={() => props.onToggleMenuAvailability(m.id)}
                      >
                        {isAvail ? 'Available' : 'Paused'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'kot') {
    return (
      <div className="tb-pos-items">
        {props.kotTickets.map((kot) => {
          const badgeCls =
            kot.status === 'Ready'
              ? 'tb-badge--ok'
              : kot.status === 'Preparing'
                ? 'tb-badge--busy'
                : 'tb-badge--warn';
          return (
            <div key={kot.id} className="tb-panel-box">
              <div className="tb-panel-box__head">
                <div>
                  <div className="tb-panel-box__title">
                    {kot.id} · {kot.table}
                  </div>
                  <div style={{ fontSize: 11, color: '#475569' }}>
                    {kot.station} · {kot.elapsed}
                  </div>
                </div>
                <span className={`tb-badge ${badgeCls}`}>{kot.status}</span>
              </div>
              <ul style={{ margin: '8px 0 12px', padding: 0, listStyle: 'none' }}>
                {kot.items.map((it, idx) => (
                  <li
                    key={idx}
                    style={{
                      padding: '4px 0',
                      borderBottom: '1px solid #eef2f6',
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <span>
                      <strong>{it.qty}×</strong> {it.name}
                    </span>
                    {it.note ? (
                      <small style={{ color: '#b83800' }}>{it.note}</small>
                    ) : null}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="tb-app-btn"
                onClick={() => props.onAdvanceKot(kot.id)}
              >
                Update Status ({kot.status})
              </button>
            </div>
          );
        })}
      </div>
    );
  }

  if (activeModule === 'inventory') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Ingredient Quantities &amp; Stock Records</span>
          <span style={{ fontSize: 12, color: '#475569' }}>Kitchen ledger</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Category</th>
                <th>On Hand</th>
                <th>Storage Zone</th>
                <th>State</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_INVENTORY.map((inv) => (
                <tr key={inv.id}>
                  <td>{inv.name}</td>
                  <td>{inv.category}</td>
                  <td>
                    {inv.qty} {inv.unit}
                  </td>
                  <td>{inv.storage}</td>
                  <td>
                    <span
                      className={`tb-badge ${
                        inv.status === 'Stocked' ? 'tb-badge--ok' : 'tb-badge--warn'
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'recipes') {
    const activeRecipe =
      DEMO_RECIPES.find((r) => r.id === props.selectedRecipeId) || DEMO_RECIPES[0];
    const bomSum = activeRecipe.ingredients.reduce((a, b) => a + b.unitCost, 0);
    return (
      <div className="tb-pos-grid">
        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">Select Menu Dish</span>
          </div>
          <div style={{ display: 'grid', gap: 8 }}>
            {DEMO_RECIPES.map((rec) => (
              <button
                key={rec.id}
                type="button"
                className={`tb-pos-item-btn ${
                  activeRecipe.id === rec.id ? 'is-selected' : ''
                }`}
                style={{
                  borderColor: activeRecipe.id === rec.id ? '#c23b00' : undefined,
                  background: activeRecipe.id === rec.id ? '#fff3eb' : undefined,
                }}
                onClick={() => props.onSelectRecipe(rec.id)}
              >
                <strong>{rec.dishName}</strong>
                <small style={{ color: '#475569' }}>
                  {rec.category} · {rec.portionYield}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">BOM: {activeRecipe.dishName}</span>
            <span className="tb-badge tb-badge--info">Unit Est: {formatInr(bomSum)}</span>
          </div>
          <div className="tb-table-scroll">
            <table className="tb-data-table">
              <thead>
                <tr>
                  <th>Ingredient</th>
                  <th>Qty</th>
                  <th>Est.</th>
                </tr>
              </thead>
              <tbody>
                {activeRecipe.ingredients.map((ing) => (
                  <tr key={ing.name}>
                    <td>{ing.name}</td>
                    <td>{ing.qty}</td>
                    <td>{formatInr(ing.unitCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'wastage') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Food Wastage Log</span>
          <span style={{ fontSize: 12, color: '#475569' }}>Discarded items &amp; quantities</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Ingredient / Dish</th>
                <th>Logged</th>
                <th>Quantity</th>
                <th>Reason</th>
                <th>Est. Value</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_WASTAGE.map((w) => (
                <tr key={w.id}>
                  <td>{w.item}</td>
                  <td>{w.date}</td>
                  <td>{w.qty}</td>
                  <td>
                    <span className="tb-badge tb-badge--warn">{w.reason}</span>
                  </td>
                  <td>{formatInr(w.estimatedLoss)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'expenses') {
    const total = DEMO_EXPENSES.reduce((s, e) => s + e.amount, 0);
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Restaurant Operating Expenses</span>
          <span className="tb-badge tb-badge--busy">Total Logged: {formatInr(total)}</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Expense Item</th>
                <th>Recorded</th>
                <th>Category</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_EXPENSES.map((ex) => (
                <tr key={ex.id}>
                  <td>{ex.title}</td>
                  <td>{ex.date}</td>
                  <td>
                    <span className="tb-badge tb-badge--info">{ex.category}</span>
                  </td>
                  <td>{formatInr(ex.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'reservations') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Dining Reservations</span>
          <span style={{ fontSize: 12, color: '#475569' }}>Click status to cycle</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Guest Name</th>
                <th>Time</th>
                <th>Party Size</th>
                <th>Table / Zone</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {props.reservations.map((res) => (
                <tr key={res.id}>
                  <td>{res.guest}</td>
                  <td>{res.time}</td>
                  <td>{res.partySize} guests</td>
                  <td>
                    {res.table} ({res.area})
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`tb-chip ${res.status === 'Seated' ? 'is-active' : ''}`}
                      onClick={() => props.onCycleReservation(res.id)}
                    >
                      {res.status}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'customers') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Guest &amp; Customer Directory</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Visits</th>
                <th>Dining Preference</th>
                <th>Last Visit</th>
                <th>Recorded Spend</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_CUSTOMERS.map((c) => (
                <tr key={c.id}>
                  <td>{c.name}</td>
                  <td>{c.visits}</td>
                  <td>{c.preference}</td>
                  <td>{c.lastVisit}</td>
                  <td>{formatInr(c.sampleSpend)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'reports') {
    const series = DEMO_REPORTS_SERIES[props.reportRange];
    const maxBar = Math.max(...series.bars.map((b) => b.value));
    return (
      <div>
        <div className="tb-panel-box">
          <div className="tb-panel-box__head">
            <span className="tb-panel-box__title">
              Sales &amp; Operational Summary · {series.label}
            </span>
            <div className="tb-chip-row" style={{ marginBottom: 0 }}>
              {(['today', 'week', 'month'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  className={`tb-chip ${props.reportRange === r ? 'is-active' : ''}`}
                  onClick={() => props.onReportRange(r)}
                >
                  {r === 'today' ? 'Today' : r === 'week' ? '7 Days' : 'Month'}
                </button>
              ))}
            </div>
          </div>
          <div className="tb-kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <div className="tb-kpi-card">
              <span>Sales Volume</span>
              <strong>{formatInr(series.totalSales)}</strong>
            </div>
            <div className="tb-kpi-card">
              <span>Order Count</span>
              <strong>{series.orderCount}</strong>
            </div>
            <div className="tb-kpi-card">
              <span>Logged Expenses</span>
              <strong>{formatInr(series.expenseTotal)}</strong>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${series.bars.length}, minmax(0, 1fr))`,
              gap: 10,
              alignItems: 'end',
              height: 160,
              marginTop: 16,
              padding: '12px 6px 0',
              borderTop: '1px solid #eef2f6',
            }}
          >
            {series.bars.map((b) => {
              const h = Math.round((b.value / maxBar) * 116);
              return (
                <div
                  key={b.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span style={{ fontSize: 11, color: '#475569' }}>
                    {formatInr(b.value)}
                  </span>
                  <div
                    style={{
                      width: '100%',
                      maxWidth: 42,
                      height: h,
                      borderRadius: '6px 6px 2px 2px',
                      background: b.value === maxBar ? '#c23b00' : 'rgba(194, 59, 0, 0.28)',
                    }}
                  />
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#1e293b' }}>
                    {b.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeModule === 'staff') {
    return (
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Staff &amp; Role Access Overview</span>
        </div>
        <div className="tb-table-scroll">
          <table className="tb-data-table">
            <thead>
              <tr>
                <th>Staff Name</th>
                <th>Role</th>
                <th>Module Scope</th>
                <th>Shift</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_STAFF.map((s) => (
                <tr key={s.id}>
                  <td>{s.member}</td>
                  <td>
                    <span className="tb-badge tb-badge--busy">{s.role}</span>
                  </td>
                  <td>{s.scope}</td>
                  <td>{s.shift}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (activeModule === 'system-modules') {
    const items = [
      { id: 'pos', title: 'Counter POS & Billing', note: 'Order entry and billing cart' },
      { id: 'kot', title: 'KOT / Kitchen Tickets', note: 'Station prep tracking' },
      { id: 'tables', title: 'Dining Floor Tables', note: 'Table status and covers' },
      { id: 'inventory', title: 'Ingredient Inventory', note: 'Stock quantity ledger' },
      { id: 'recipes', title: 'Recipes (BOM)', note: 'Menu ingredient breakdown' },
      { id: 'reservations', title: 'Reservations', note: 'Booking schedule & waitlist' },
    ];
    return (
      <div className="tb-pos-items">
        {items.map((mod) => {
          const on = props.enabledModules[mod.id] !== false;
          return (
            <div key={mod.id} className="tb-panel-box">
              <div className="tb-panel-box__head">
                <div>
                  <div className="tb-panel-box__title">{mod.title}</div>
                  <div style={{ fontSize: 12, color: '#475569' }}>{mod.note}</div>
                </div>
                <button
                  type="button"
                  className={`tb-chip ${on ? 'is-active' : ''}`}
                  aria-pressed={on}
                  onClick={() => props.onToggleSystemModule(mod.id)}
                >
                  {on ? 'Active' : 'Off'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="tb-pos-grid">
      <div className="tb-panel-box">
        <div className="tb-panel-box__head">
          <span className="tb-panel-box__title">Receipt &amp; Print Configuration</span>
        </div>
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <span style={{ display: 'block', fontSize: 12, color: '#475569', marginBottom: 6 }}>
              Slip Format
            </span>
            <div className="tb-chip-row">
              <button
                type="button"
                className={`tb-chip ${props.receiptType === 'bill' ? 'is-active' : ''}`}
                onClick={() => props.onReceiptType('bill')}
              >
                Customer Bill (80mm)
              </button>
              <button
                type="button"
                className={`tb-chip ${props.receiptType === 'kot' ? 'is-active' : ''}`}
                onClick={() => props.onReceiptType('kot')}
              >
                Kitchen KOT Slip
              </button>
            </div>
          </div>
          <div>
            <button
              type="button"
              className={`tb-chip ${props.printCompact ? 'is-active' : ''}`}
              aria-pressed={props.printCompact}
              onClick={props.onTogglePrintCompact}
            >
              {props.printCompact ? 'Compact spacing: ON' : 'Compact spacing: OFF'}
            </button>
          </div>
        </div>
      </div>

      <div className="tb-panel-box" style={{ display: 'flex', justifyContent: 'center' }}>
        <div
          className="tb-receipt-paper"
          style={{ width: '100%', padding: props.printCompact ? 10 : 16 }}
        >
          <div style={{ textAlign: 'center', fontWeight: 700, borderBottom: '1px dashed #cbd5e1', paddingBottom: 6, marginBottom: 8 }}>
            VELTRON TABILL OUTLET
            <div style={{ fontWeight: 400, fontSize: 11 }}>
              {props.receiptType === 'bill' ? 'Counter Bill Layout · Chennai' : 'Kitchen Ticket KOT-218 · South'}
            </div>
          </div>
          {cartLines.length > 0 ? (
            cartLines.map((l) => (
              <div
                key={l.id}
                style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}
              >
                <span>
                  {l.qty}x {l.name.slice(0, 18)}
                </span>
                {props.receiptType === 'bill' ? (
                  <span>{formatInr(l.lineTotal)}</span>
                ) : (
                  <span>Prep</span>
                )}
              </div>
            ))
          ) : (
            <div>No items in cart.</div>
          )}
          {props.receiptType === 'bill' ? (
            <div
              style={{
                borderTop: '1px dashed #cbd5e1',
                marginTop: 8,
                paddingTop: 6,
                display: 'flex',
                justifyContent: 'space-between',
                fontWeight: 700,
              }}
            >
              <span>Subtotal</span>
              <span>{formatInr(cartSubtotal)}</span>
            </div>
          ) : null}
          <div style={{ textAlign: 'center', marginTop: 8, fontSize: 10, color: '#475569' }}>
            Tabill v1.0 · Print Layout Preview
          </div>
        </div>
      </div>
    </div>
  );
}
