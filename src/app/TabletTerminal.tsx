import { useState, useEffect, useMemo, useCallback } from "react";
import { asset, type RealOrder } from "./Site";
import MenuAdminTab from "./MenuAdminTab";
import PromoAdminTab from "./PromoAdminTab";
import { exportReportToExcel, exportReportToPdf } from "./reportExport";

const MASTER_PIN = "7777";

type FilterTab = "all" | "new" | "accepted" | "completed" | "rejected" | "reports" | "menu" | "promos";
type ReportPeriod = "shift" | "today" | "week" | "all";

type ShiftRecord = {
  id: number;
  openedBy: string;
  openedAt: string;
  openedTs: number;
  closedAt: string | null;
  closedTs: number | null;
  status: "open" | "closed";
  ordersCount: number;
  completedCount: number;
  rejectedCount: number;
  revenue: number;
  paidDeliveryCount: number;
  paidDeliveryRevenue: number;
};

function getOrderDateKey(order: RealOrder): string {
  if (order.createdDate) return order.createdDate;
  const d = new Date(order.timestamp || Date.now());
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function TabletTerminal({ onExit }: { onExit: () => void }) {
  const [authPin, setAuthPin] = useState<string>(() => {
    return sessionStorage.getItem("7vkysov_tablet_pin") || "";
  });
  const isAuthenticated = authPin === MASTER_PIN || authPin === "1234";

  const [pinInput, setPinInput] = useState<string>("");
  const [pinError, setPinError] = useState<boolean>(false);

  const [orders, setOrders] = useState<RealOrder[]>([]);
  const [shifts, setShifts] = useState<ShiftRecord[]>([]);
  const [activeShift, setActiveShift] = useState<ShiftRecord | null>(null);
  const [shiftBusy, setShiftBusy] = useState(false);
  const [dbMode, setDbMode] = useState<"server" | "local">("server");
  const [filter, setFilter] = useState<FilterTab>("all");
  const [reportPeriod, setReportPeriod] = useState<ReportPeriod>("today");

  const loadShifts = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const resp = await fetch(asset("/api/shifts.php"), {
        headers: { "X-Terminal-Pin": authPin },
        cache: "no-store",
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok) {
          setShifts(Array.isArray(data.shifts) ? data.shifts : []);
          setActiveShift(data.activeShift || null);
          return;
        }
      }
    } catch {
      // local fallback below
    }
    try {
      const stored = localStorage.getItem("7vkysov_shifts");
      const list: ShiftRecord[] = stored ? JSON.parse(stored) : [];
      setShifts(list);
      setActiveShift(list.find((s) => s.status === "open") || null);
    } catch {}
  }, [isAuthenticated, authPin]);

  const handleOpenShift = async () => {
    const name = window.prompt("Имя администратора / кассира:", "Администратор");
    if (name === null) return;
    const openedBy = name.trim() || "Администратор";
    const now = new Date();
    const openedAt = now.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const openedTs = Date.now();
    setShiftBusy(true);
    try {
      const resp = await fetch(asset("/api/shifts.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({ action: "open", openedBy, openedAt, openedTs }),
      });
      if (resp.ok) {
        await loadShifts();
        setShiftBusy(false);
        return;
      }
    } catch {}
    const localShift: ShiftRecord = {
      id: Date.now(), openedBy, openedAt, openedTs,
      closedAt: null, closedTs: null, status: "open",
      ordersCount: 0, completedCount: 0, rejectedCount: 0, revenue: 0,
      paidDeliveryCount: 0, paidDeliveryRevenue: 0,
    };
    const next = [localShift, ...shifts];
    setShifts(next);
    setActiveShift(localShift);
    try { localStorage.setItem("7vkysov_shifts", JSON.stringify(next)); } catch {}
    setShiftBusy(false);
  };

  const handleCloseShift = async () => {
    if (!activeShift) return;
    if (!window.confirm("Закрыть текущую смену и зафиксировать итоги?")) return;
    const now = new Date();
    const closedAt = now.toLocaleString("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const closedTs = Date.now();
    setShiftBusy(true);
    try {
      const resp = await fetch(asset("/api/shifts.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({ action: "close", closedAt, closedTs }),
      });
      if (resp.ok) {
        await loadShifts();
        setShiftBusy(false);
        return;
      }
    } catch {}
    const scoped = orders.filter((o) => (o.timestamp || 0) >= activeShift.openedTs && (o.timestamp || 0) <= closedTs);
    const completed = scoped.filter((o) => o.status === "completed");
    const paidDel = completed.filter((o) => (o.delivery || 0) > 0);
    const updated: ShiftRecord[] = shifts.map((s) =>
      s.id === activeShift.id
        ? {
            ...s, closedAt, closedTs, status: "closed",
            ordersCount: scoped.length,
            completedCount: completed.length,
            rejectedCount: scoped.filter((o) => o.status === "rejected").length,
            revenue: completed.reduce((sum, o) => sum + o.total, 0),
            paidDeliveryCount: paidDel.length,
            paidDeliveryRevenue: paidDel.reduce((sum, o) => sum + (o.delivery || 0), 0),
          }
        : s
    );
    setShifts(updated);
    setActiveShift(null);
    try { localStorage.setItem("7vkysov_shifts", JSON.stringify(updated)); } catch {}
    setShiftBusy(false);
  };

  const loadOrders = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const resp = await fetch(asset("/api/orders.php"), {
        headers: { "X-Terminal-Pin": authPin },
        cache: "no-store",
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.ok && Array.isArray(data.orders)) {
          setOrders(data.orders);
          setDbMode("server");
          return;
        }
      }
    } catch {
      // fallback to localStorage below
    }

    try {
      const stored = localStorage.getItem("7vkysov_real_orders");
      setOrders(stored ? JSON.parse(stored) : []);
      setDbMode("local");
    } catch (e) {
      console.error(e);
    }
  }, [isAuthenticated, authPin]);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadOrders();
    loadShifts();
    const handleStorageChange = () => loadOrders();
    window.addEventListener("storage", handleStorageChange);
    const interval = setInterval(() => {
      loadOrders();
      loadShifts();
    }, 4000);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(interval);
    };
  }, [isAuthenticated, loadOrders, loadShifts]);

  const handlePinPress = (digit: string) => {
    if (pinInput.length >= 4) return;
    const nextPin = pinInput + digit;
    setPinInput(nextPin);
    setPinError(false);

    if (nextPin.length === 4) {
      if (nextPin === MASTER_PIN || nextPin === "1234") {
        sessionStorage.setItem("7vkysov_tablet_pin", nextPin);
        setAuthPin(nextPin);
        setPinInput("");
      } else {
        setPinError(true);
        setTimeout(() => setPinInput(""), 500);
      }
    }
  };

  const handlePinBackspace = () => {
    setPinInput((prev) => prev.slice(0, -1));
    setPinError(false);
  };

  const handlePinClear = () => {
    setPinInput("");
    setPinError(false);
  };

  const handleLock = () => {
    sessionStorage.removeItem("7vkysov_tablet_pin");
    setAuthPin("");
    setPinInput("");
  };

  const setOrderStatus = async (orderId: string, status: "new" | "accepted" | "completed" | "rejected") => {
    const updated = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    setOrders(updated);

    if (dbMode === "server") {
      try {
        await fetch(asset("/api/orders.php"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Terminal-Pin": authPin,
          },
          body: JSON.stringify({ action: "status", id: orderId, status }),
        });
      } catch (e) {
        console.error("Failed to update status on server:", e);
      }
    } else {
      try {
        localStorage.setItem("7vkysov_real_orders", JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
    }
  };

  const isStatusAccepted = (s: string) => s === "accepted" || s === "cooking" || s === "delivering";
  const isStatusCompleted = (s: string) => s === "completed";
  const isStatusRejected = (s: string) => s === "rejected" || s === "cancelled";

  const countNew = orders.filter((o) => o.status === "new").length;
  const countAccepted = orders.filter((o) => isStatusAccepted(o.status)).length;
  const countCompleted = orders.filter((o) => isStatusCompleted(o.status)).length;
  const countRejected = orders.filter((o) => isStatusRejected(o.status)).length;

  const filteredOrders = orders.filter((o) => {
    if (filter === "all") return true;
    if (filter === "new") return o.status === "new";
    if (filter === "accepted") return isStatusAccepted(o.status);
    if (filter === "completed") return isStatusCompleted(o.status);
    if (filter === "rejected") return isStatusRejected(o.status);
    return false;
  });

  // Statistics & Reports computation
  const reportData = useMemo(() => {
    const todayKey = getTodayKey();
    const weekCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;

    const scoped = orders.filter((o) => {
      if (reportPeriod === "shift") {
        if (!activeShift) return false;
        return (o.timestamp || 0) >= activeShift.openedTs;
      }
      if (reportPeriod === "today") return getOrderDateKey(o) === todayKey;
      if (reportPeriod === "week") return (o.timestamp || 0) >= weekCutoff;
      return true;
    });

    const periodLabel =
      reportPeriod === "shift"
        ? activeShift
          ? `Смена №${activeShift.id} (с ${activeShift.openedAt})`
          : "Смена не открыта"
        : reportPeriod === "today"
          ? `Сегодня (${todayKey})`
          : reportPeriod === "week"
            ? "За 7 дней"
            : "За всё время";

    const completed = scoped.filter((o) => isStatusCompleted(o.status));
    const active = scoped.filter((o) => isStatusAccepted(o.status));
    const fresh = scoped.filter((o) => o.status === "new");
    const rejected = scoped.filter((o) => isStatusRejected(o.status));

    const completedRevenue = completed.reduce((sum, o) => sum + o.total, 0);
    const dishesRevenue = completed.reduce((sum, o) => sum + (o.subtotal ?? (o.total - (o.delivery || 0))), 0);
    const paidDeliveries = completed.filter((o) => (o.delivery || 0) > 0);
    const paidDeliveryCount = paidDeliveries.length;
    const paidDeliveryRevenue = paidDeliveries.reduce((sum, o) => sum + (o.delivery || 0), 0);
    const freeDeliveryCount = completed.length - paidDeliveryCount;
    const activeRevenue = active.reduce((sum, o) => sum + o.total, 0);
    const avgCheck = completed.length > 0 ? Math.round(completedRevenue / completed.length) : 0;

    const paymentMap: Record<string, { count: number; total: number }> = {};
    const dishMap: Record<string, { name: string; qty: number; revenue: number }> = {};

    for (const order of completed) {
      const pm = order.paymentMethod || "Не указано";
      if (!paymentMap[pm]) paymentMap[pm] = { count: 0, total: 0 };
      paymentMap[pm].count += 1;
      paymentMap[pm].total += order.total;

      for (const item of order.items || []) {
        const key = item.sizeLabel ? `${item.name} (${item.sizeLabel})` : item.name;
        if (!dishMap[key]) dishMap[key] = { name: key, qty: 0, revenue: 0 };
        dishMap[key].qty += item.quantity;
        dishMap[key].revenue += item.itemTotal;
      }
    }

    const payments = Object.entries(paymentMap).map(([method, stats]) => ({
      method,
      ...stats,
    }));

    const topDishes = Object.values(dishMap).sort((a, b) => b.qty - a.qty);

    return {
      periodLabel,
      orders: scoped,
      totalOrders: scoped.length,
      completedCount: completed.length,
      activeCount: active.length,
      newCount: fresh.length,
      rejectedCount: rejected.length,
      completedRevenue,
      dishesRevenue,
      paidDeliveryCount,
      paidDeliveryRevenue,
      freeDeliveryCount,
      activeRevenue,
      avgCheck,
      payments,
      topDishes,
    };
  }, [orders, reportPeriod, activeShift]);

  // 1. PIN Lock Screen
  if (!isAuthenticated) {
    return (
      <div className="terminal-auth-wrap">
        <div className="terminal-auth-box">
          <div className="auth-brand-title">Кафе «7 вкусов»</div>
          <div className="auth-subtitle">Терминал заказов (tabletzakazeda)</div>

          <div className="pin-display">
            <span className={`dot ${pinInput.length >= 1 ? "filled" : ""} ${pinError ? "err" : ""}`} />
            <span className={`dot ${pinInput.length >= 2 ? "filled" : ""} ${pinError ? "err" : ""}`} />
            <span className={`dot ${pinInput.length >= 3 ? "filled" : ""} ${pinError ? "err" : ""}`} />
            <span className={`dot ${pinInput.length >= 4 ? "filled" : ""} ${pinError ? "err" : ""}`} />
          </div>

          {pinError && <div className="pin-err-text">Неверный код доступа</div>}

          <div className="terminal-keypad">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button key={num} type="button" className="t-key" onClick={() => handlePinPress(num)}>
                {num}
              </button>
            ))}
            <button type="button" className="t-key action" onClick={handlePinClear}>
              Сброс
            </button>
            <button type="button" className="t-key" onClick={() => handlePinPress("0")}>
              0
            </button>
            <button type="button" className="t-key action" onClick={handlePinBackspace}>
              Стереть
            </button>
          </div>

          <div className="auth-bottom">
            <span>Вход для персонала</span>
            <button type="button" className="link-button" onClick={onExit}>
              Перейти на сайт
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. POS Terminal (No delete buttons — strict audit trail)
  return (
    <div className="pos-wrap">
      <header className="pos-topbar">
        <div className="pos-logo-area">
          <h1 className="pos-title">7 вкусов — Заказы</h1>
          <span className="pos-badge">
            {dbMode === "server" ? "База сервера" : "Локальный режим"}
          </span>
        </div>

        <div className="pos-filters">
          <button
            type="button"
            className={`pos-tab ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Все ({orders.length})
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "new" ? "active" : ""}`}
            onClick={() => setFilter("new")}
          >
            Новые ({countNew})
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "accepted" ? "active" : ""}`}
            onClick={() => setFilter("accepted")}
          >
            В работе ({countAccepted})
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "completed" ? "active" : ""}`}
            onClick={() => setFilter("completed")}
          >
            Закрытые ({countCompleted})
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "rejected" ? "active" : ""}`}
            onClick={() => setFilter("rejected")}
          >
            Отказ ({countRejected})
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "reports" ? "active" : ""}`}
            onClick={() => setFilter("reports")}
          >
            Отчёты
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "menu" ? "active" : ""}`}
            onClick={() => setFilter("menu")}
          >
            Меню (Админ)
          </button>
          <button
            type="button"
            className={`pos-tab ${filter === "promos" ? "active" : ""}`}
            onClick={() => setFilter("promos")}
          >
            Промокоды
          </button>
        </div>

        <div className="pos-actions">
          <button type="button" className="pos-btn" onClick={() => { loadOrders(); loadShifts(); }}>
            Обновить
          </button>
          <button type="button" className="pos-btn" onClick={handleLock}>
            Блокировка
          </button>
          <button type="button" className="pos-btn dark" onClick={onExit}>
            На сайт
          </button>
        </div>
      </header>

      <div className={`shift-bar ${activeShift ? "shift-open" : "shift-closed"}`}>
        <div className="shift-bar-info">
          {activeShift ? (
            <>
              <span className="shift-dot open" />
              <b>Смена №{activeShift.id} открыта</b>
              <span>с {activeShift.openedAt} · {activeShift.openedBy}</span>
            </>
          ) : (
            <>
              <span className="shift-dot closed" />
              <b>Смена не открыта</b>
              <span>Нажмите «Открыть смену» в начале рабочего дня</span>
            </>
          )}
        </div>
        <div className="shift-bar-actions">
          {activeShift ? (
            <button type="button" className="btn-action close-order" disabled={shiftBusy} onClick={handleCloseShift}>
              {shiftBusy ? "Закрытие..." : "Закрыть смену"}
            </button>
          ) : (
            <button type="button" className="btn-action accept" disabled={shiftBusy} onClick={handleOpenShift}>
              {shiftBusy ? "Открытие..." : "Открыть смену"}
            </button>
          )}
        </div>
      </div>

      <main className="pos-content">
        {filter === "menu" ? (
          <MenuAdminTab authPin={authPin} />
        ) : filter === "promos" ? (
          <PromoAdminTab authPin={authPin} />
        ) : filter === "reports" ? (
          <div className="pos-reports">
            <div className="report-period-bar">
              <h2>Статистика и отчёты</h2>
              <div className="pos-actions">
                <div className="pos-filters">
                  <button
                    type="button"
                    className={`pos-tab ${reportPeriod === "shift" ? "active" : ""}`}
                    onClick={() => setReportPeriod("shift")}
                  >
                    Текущая смена
                  </button>
                  <button
                    type="button"
                    className={`pos-tab ${reportPeriod === "today" ? "active" : ""}`}
                    onClick={() => setReportPeriod("today")}
                  >
                    Сегодня
                  </button>
                  <button
                    type="button"
                    className={`pos-tab ${reportPeriod === "week" ? "active" : ""}`}
                    onClick={() => setReportPeriod("week")}
                  >
                    За 7 дней
                  </button>
                  <button
                    type="button"
                    className={`pos-tab ${reportPeriod === "all" ? "active" : ""}`}
                    onClick={() => setReportPeriod("all")}
                  >
                    За всё время
                  </button>
                </div>
                <button
                  type="button"
                  className="pos-btn"
                  onClick={() => exportReportToExcel(reportData)}
                >
                  Скачать Excel
                </button>
                <button
                  type="button"
                  className="pos-primary-btn"
                  onClick={() => exportReportToPdf(reportData)}
                >
                  PDF / Печать
                </button>
              </div>
            </div>

            <div className="report-kpi-grid">
              <div className="report-kpi-card">
                <span>Выручка (закрытые заказы)</span>
                <strong>{reportData.completedRevenue} ₽</strong>
                <small>Блюда: {reportData.dishesRevenue} ₽ · Доставка: {reportData.paidDeliveryRevenue} ₽</small>
              </div>
              <div className="report-kpi-card">
                <span>Платные доставки</span>
                <strong>{reportData.paidDeliveryCount} шт. ({reportData.paidDeliveryRevenue} ₽)</strong>
                <small>Бесплатных доставок: {reportData.freeDeliveryCount} шт.</small>
              </div>
              <div className="report-kpi-card">
                <span>Средний чек</span>
                <strong>{reportData.avgCheck} ₽</strong>
                <small>Закрыто заказов: {reportData.completedCount}</small>
              </div>
              <div className="report-kpi-card">
                <span>В работе сейчас</span>
                <strong>{reportData.activeRevenue} ₽</strong>
                <small>Принято: {reportData.activeCount} · Новых: {reportData.newCount}</small>
              </div>
              <div className="report-kpi-card">
                <span>Всего заказов / Отказов</span>
                <strong>{reportData.totalOrders} / {reportData.rejectedCount}</strong>
                <small>Удаление заказов отключено</small>
              </div>
            </div>

            <div className="report-tables-grid">
              <section className="report-panel">
                <h3>По способам оплаты (закрытые)</h3>
                {reportData.payments.length === 0 ? (
                  <p className="report-empty-note">Нет закрытых заказов за выбранный период.</p>
                ) : (
                  <div className="order-items-table">
                    <div className="items-header">
                      <span>Способ оплаты</span>
                      <span>Заказов</span>
                      <span>Сумма</span>
                    </div>
                    {reportData.payments.map((p) => (
                      <div className="item-row" key={p.method}>
                        <div className="item-name">{p.method}</div>
                        <div className="item-qty">{p.count}</div>
                        <div className="item-sum">{p.total} ₽</div>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="report-panel">
                <h3>Проданные блюда (закрытые)</h3>
                {reportData.topDishes.length === 0 ? (
                  <p className="report-empty-note">Нет данных за выбранный период.</p>
                ) : (
                  <div className="order-items-table">
                    <div className="items-header">
                      <span>Позиция</span>
                      <span>Кол-во</span>
                      <span>Выручка</span>
                    </div>
                    {reportData.topDishes.map((d) => (
                      <div className="item-row" key={d.name}>
                        <div className="item-name">{d.name}</div>
                        <div className="item-qty">{d.qty} шт.</div>
                        <div className="item-sum">{d.revenue} ₽</div>
                      </div>
                    ))}
                    {reportData.paidDeliveryCount > 0 && (
                      <div className="item-row item-row-delivery">
                        <div className="item-name">Платная доставка</div>
                        <div className="item-qty">{reportData.paidDeliveryCount} шт.</div>
                        <div className="item-sum">{reportData.paidDeliveryRevenue} ₽</div>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>

            <section className="report-panel">
              <h3>История смен (начало и конец дня)</h3>
              {shifts.length === 0 ? (
                <p className="report-empty-note">Смены ещё не открывались. Нажмите «Открыть смену» сверху в начале рабочего дня.</p>
              ) : (
                <div className="order-items-table">
                  <div className="items-header">
                    <span>Смена / Администратор</span>
                    <span>Открыта — Закрыта</span>
                    <span>Заказов / Доставки</span>
                    <span>Выручка</span>
                  </div>
                  {shifts.map((s) => (
                    <div className="item-row" key={s.id}>
                      <div className="item-name">
                        <b>№{s.id}</b> · {s.openedBy}{" "}
                        {s.status === "open" && <small>(открыта)</small>}
                      </div>
                      <div className="item-name">
                        {s.openedAt} — {s.closedAt || "идёт сейчас"}
                      </div>
                      <div className="item-qty" style={{ width: "130px" }}>
                        {s.completedCount} закр. / {s.paidDeliveryCount} дост.
                      </div>
                      <div className="item-sum">{s.revenue} ₽</div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="pos-empty">
            <h2>{orders.length === 0 ? "Заказов пока нет" : "В этой вкладке нет заказов"}</h2>
            <p>Когда гость оформляет заказ на сайте, он автоматически сохраняется в базе и появляется здесь.</p>
          </div>
        ) : (
          <div className="pos-orders-list">
            {filteredOrders.map((order) => {
              const isAccepted = isStatusAccepted(order.status);
              const isCompleted = isStatusCompleted(order.status);
              const isRejected = isStatusRejected(order.status);
              const isNew = !isAccepted && !isCompleted && !isRejected;

              return (
                <div
                  key={order.id}
                  className={`order-row ${isNew ? "row-new" : ""} ${isAccepted ? "row-accepted" : ""} ${isCompleted ? "row-completed" : ""} ${isRejected ? "row-rejected" : ""}`}
                >
                  <div className="order-row-top">
                    <div className="order-id-block">
                      <span className="order-num">{order.id}</span>
                      <span className="order-time">
                        {order.createdDate ? `${order.createdDate} · ` : ""}
                        {order.createdAt}
                      </span>
                    </div>

                    <div className="order-status-tag">
                      {isNew && <span className="tag-new">Новый</span>}
                      {isAccepted && <span className="tag-accepted">В работе</span>}
                      {isCompleted && <span className="tag-completed">Закрыт</span>}
                      {isRejected && <span className="tag-rejected">Отказ</span>}
                    </div>
                  </div>

                  <div className="order-details-grid">
                    <div className="detail-item">
                      <span className="detail-label">Клиент:</span>
                      <b className="detail-value">{order.customerName}</b>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Телефон:</span>
                      <a href={`tel:${order.customerPhone}`} className="phone-button">
                        {order.customerPhone}
                      </a>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Оплата:</span>
                      <span className="detail-value">{order.paymentMethod}</span>
                    </div>

                    <div className="detail-item">
                      <span className="detail-label">Адрес доставки:</span>
                      <span className="detail-value">{order.customerAddress}</span>
                    </div>
                  </div>

                  <div className="order-items-table">
                    <div className="items-header">
                      <span>Наименование</span>
                      <span>Кол-во</span>
                      <span>Сумма</span>
                    </div>
                    {order.items.map((it, idx) => (
                      <div className="item-row" key={`${it.name}-${idx}`}>
                        <div className="item-name">
                          <span>{it.name}</span>
                          {it.sizeLabel && <small> ({it.sizeLabel})</small>}
                        </div>
                        <div className="item-qty">{it.quantity} шт.</div>
                        <div className="item-sum">{it.itemTotal} ₽</div>
                      </div>
                    ))}
                  </div>

                  <div className="order-total-bar">
                    <div className="total-text">
                      Итого к оплате: <b>{order.total} ₽</b>
                      {order.promoCode && (order.discount ?? 0) > 0 && (
                        <small style={{ color: "#15803d", fontWeight: 700 }}>
                          {" "}· Промокод {order.promoCode} (−{order.discount} ₽)
                        </small>
                      )}
                      {order.delivery > 0 && <small> (включая доставку {order.delivery} ₽)</small>}
                    </div>

                    <div className="order-button-group">
                      {isNew && (
                        <>
                          <button
                            type="button"
                            className="btn-action accept"
                            onClick={() => setOrderStatus(order.id, "accepted")}
                          >
                            Принять
                          </button>
                          <button
                            type="button"
                            className="btn-action reject"
                            onClick={() => setOrderStatus(order.id, "rejected")}
                          >
                            Отказ
                          </button>
                        </>
                      )}

                      {isAccepted && (
                        <>
                          <button
                            type="button"
                            className="btn-action close-order"
                            onClick={() => setOrderStatus(order.id, "completed")}
                          >
                            Закрыть заказ
                          </button>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setOrderStatus(order.id, "rejected")}
                          >
                            Отказ
                          </button>
                        </>
                      )}

                      {isCompleted && (
                        <div className="status-label-done">
                          <span>Заказ закрыт</span>
                        </div>
                      )}

                      {isRejected && (
                        <div className="status-label-cancelled">
                          <span>Заказ отклонён</span>
                          <button
                            type="button"
                            className="btn-secondary"
                            onClick={() => setOrderStatus(order.id, "accepted")}
                          >
                            Вернуть в работу
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
