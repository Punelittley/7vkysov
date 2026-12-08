import { useState, useEffect, useCallback } from "react";
import { asset } from "./Site";

type PromoRecord = {
  id: number;
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  firstOrderOnly: boolean;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  active: boolean;
  createdAt: string;
};

export default function PromoAdminTab({ authPin }: { authPin: string }) {
  const [promos, setPromos] = useState<PromoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState<number>(10);
  const [firstOrderOnly, setFirstOrderOnly] = useState<boolean>(true);
  const [minOrder, setMinOrder] = useState<number>(0);
  const [maxUses, setMaxUses] = useState<string>("");

  const loadPromos = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(asset("/api/promocodes.php"), {
        headers: { "X-Terminal-Pin": authPin },
        cache: "no-store",
      });
      if (r.ok) {
        const d = await r.json();
        if (d?.ok && Array.isArray(d.promocodes)) {
          setPromos(d.promocodes);
          setLoading(false);
          return;
        }
      }
    } catch {}
    try {
      const saved = localStorage.getItem("7vkysov_promocodes");
      if (saved) setPromos(JSON.parse(saved));
    } catch {}
    setLoading(false);
  }, [authPin]);

  useEffect(() => {
    loadPromos();
  }, [loadPromos]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = code.trim().toUpperCase();
    if (!cleanCode) {
      setNotice("Введите код промокода");
      return;
    }
    setBusy(true);
    setNotice("");
    try {
      const r = await fetch(asset("/api/promocodes.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({
          action: "create",
          code: cleanCode,
          discountType,
          discountValue: Number(discountValue) || 10,
          firstOrderOnly,
          minOrder: Number(minOrder) || 0,
          maxUses: maxUses.trim() === "" ? null : Number(maxUses),
        }),
      });
      const d = await r.json().catch(() => null);
      if (r.ok && d?.ok) {
        setCode("");
        setMaxUses("");
        setNotice(`Промокод «${cleanCode}» создан`);
        await loadPromos();
        setBusy(false);
        return;
      }
      setNotice(d?.error || "Не удалось создать промокод");
      setBusy(false);
      return;
    } catch {
      const localItem: PromoRecord = {
        id: Date.now(),
        code: cleanCode,
        discountType,
        discountValue: Number(discountValue) || 10,
        firstOrderOnly,
        minOrder: Number(minOrder) || 0,
        maxUses: maxUses.trim() === "" ? null : Number(maxUses),
        usedCount: 0,
        active: true,
        createdAt: new Date().toLocaleString("ru-RU"),
      };
      const next = [localItem, ...promos];
      setPromos(next);
      try { localStorage.setItem("7vkysov_promocodes", JSON.stringify(next)); } catch {}
      setCode("");
      setNotice("Сохранено локально");
      setBusy(false);
    }
  };

  const handleToggle = async (p: PromoRecord) => {
    setBusy(true);
    try {
      const r = await fetch(asset("/api/promocodes.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({ action: "toggle", id: p.id, active: !p.active }),
      });
      if (r.ok) {
        await loadPromos();
        setNotice(p.active ? `Промокод «${p.code}» отключён` : `Промокод «${p.code}» включён`);
      }
    } catch {
      const next = promos.map((x) => (x.id === p.id ? { ...x, active: !x.active } : x));
      setPromos(next);
      try { localStorage.setItem("7vkysov_promocodes", JSON.stringify(next)); } catch {}
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (p: PromoRecord) => {
    if (!window.confirm(`Удалить промокод «${p.code}»?`)) return;
    setBusy(true);
    try {
      const r = await fetch(asset("/api/promocodes.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({ action: "delete", id: p.id }),
      });
      if (r.ok) {
        await loadPromos();
        setNotice(`Промокод «${p.code}» удалён`);
      }
    } catch {
      const next = promos.filter((x) => x.id !== p.id);
      setPromos(next);
      try { localStorage.setItem("7vkysov_promocodes", JSON.stringify(next)); } catch {}
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pos-reports">
      <div className="report-period-bar">
        <h2>Промокоды (Админ)</h2>
        <div className="pos-actions">
          {notice && <span className="admin-notice">{notice}</span>}
          <button type="button" className="pos-btn" onClick={loadPromos} disabled={loading}>
            Обновить
          </button>
        </div>
      </div>

      <form className="admin-editor-card" onSubmit={handleCreate}>
        <h3>Создать промокод</h3>
        <div className="admin-form-grid">
          <label>
            Код промокода (латиница/цифры)
            <input
              required
              placeholder="Например: FIRST10 или PIZZA15"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </label>
          <label>
            Тип скидки
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}
            >
              <option value="percent">Процент (%)</option>
              <option value="fixed">Фиксированная сумма (₽)</option>
            </select>
          </label>
          <label>
            Размер скидки ({discountType === "percent" ? "%" : "₽"})
            <input
              type="number"
              min={1}
              max={discountType === "percent" ? 90 : 50000}
              required
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
            />
          </label>
          <label>
            Мин. сумма заказа (₽, 0 = без ограничения)
            <input
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(Number(e.target.value))}
            />
          </label>
          <label>
            Лимит использований (пусто = без лимита)
            <input
              type="number"
              min={1}
              placeholder="Без лимита"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
            />
          </label>
          <label className="promo-check-label">
            <input
              type="checkbox"
              checked={firstOrderOnly}
              onChange={(e) => setFirstOrderOnly(e.target.checked)}
            />
            <span>Только на первый заказ (проверка по телефону)</span>
          </label>
        </div>
        <div className="order-button-group" style={{ marginTop: "12px" }}>
          <button type="submit" className="btn-action accept" disabled={busy}>
            {busy ? "Сохранение..." : "+ Создать промокод"}
          </button>
        </div>
      </form>

      <div className="admin-menu-list">
        {loading ? (
          <div className="pos-empty">Загрузка промокодов...</div>
        ) : promos.length === 0 ? (
          <div className="pos-empty">Промокодов пока нет. Создайте первый выше.</div>
        ) : (
          promos.map((p) => (
            <div className={`admin-menu-row ${!p.active ? "is-hidden" : ""}`} key={p.id}>
              <div className="admin-menu-info">
                <div className="admin-menu-title">
                  <b style={{ fontSize: "16px", letterSpacing: "0.5px" }}>{p.code}</b>
                  <span className={p.active ? "tag-active" : "tag-rejected"}>
                    {p.active ? "Активен" : "Отключён"}
                  </span>
                  {p.firstOrderOnly && <span className="tag-info">Первый заказ</span>}
                </div>
                <div className="admin-menu-meta">
                  <span>
                    Скидка: <b>{p.discountType === "fixed" ? `${p.discountValue} ₽` : `${p.discountValue}%`}</b>
                  </span>
                  {p.minOrder > 0 && <span> · От {p.minOrder} ₽</span>}
                  <span>
                    {" "}· Использован: <b>{p.usedCount}</b>
                    {p.maxUses !== null ? ` / ${p.maxUses}` : " раз"}
                  </span>
                  <span> · Создан {p.createdAt}</span>
                </div>
              </div>
              <div className="order-button-group">
                <button type="button" className="pos-btn" disabled={busy} onClick={() => handleToggle(p)}>
                  {p.active ? "Отключить" : "Включить"}
                </button>
                <button type="button" className="btn-secondary" disabled={busy} onClick={() => handleDelete(p)}>
                  Удалить
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
