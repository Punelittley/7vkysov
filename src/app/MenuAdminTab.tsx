import { useState, useEffect } from "react";
import { asset, products as defaultProducts, type Product } from "./Site";

const CATS: Product["category"][] = [
  "Пицца",
  "Холодные роллы",
  "Запечённые",
  "Темпурные роллы",
  "Хосомаки",
  "Сеты",
  "Горячие закуски",
  "Соусы",
];

export default function MenuAdminTab({ authPin }: { authPin: string }) {
  const [items, setItems] = useState<Product[]>(defaultProducts);
  const [cat, setCat] = useState<string>("Пицца");
  const [draft, setDraft] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch(asset("/api/menu.php"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok && Array.isArray(d.products) && d.products.length > 0) setItems(d.products);
      })
      .catch(() => {
        try {
          const s = localStorage.getItem("7vkysov_custom_menu");
          if (s) setItems(JSON.parse(s));
        } catch {}
      });
  }, []);

  const persist = async (next: Product[], msg: string) => {
    setItems(next);
    setSaving(true);
    setNotice("");
    try { localStorage.setItem("7vkysov_custom_menu", JSON.stringify(next)); } catch {}
    try {
      const r = await fetch(asset("/api/menu.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Terminal-Pin": authPin },
        body: JSON.stringify({ products: next }),
      });
      setNotice(r.ok ? msg : "Сохранено локально");
    } catch {
      setNotice("Сохранено локально");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (p: Product) => {
    setDraft({
      ...p,
      nutrition: p.nutrition ? { ...p.nutrition } : { kcal: 0, protein: 0, fat: 0, carbs: 0 },
      sizes: p.sizes ? p.sizes.map((s) => ({ ...s })) : undefined,
    });
    setNotice("");
  };

  const startNew = () => {
    const maxId = items.reduce((m, p) => Math.max(m, p.id), 1000);
    setDraft({
      id: maxId + 1,
      name: "Новая позиция",
      category: cat as Product["category"],
      description: "Состав блюда",
      price: 350,
      weight: "250 г",
      nutrition: { kcal: 220, protein: 9, fat: 8, carbs: 24 },
      image: "/images/pizza-pepperoni.webp",
      hidden: false,
    });
    setNotice("");
  };

  const saveDraft = async () => {
    if (!draft) return;
    const exists = items.some((p) => p.id === draft.id);
    const clean: Product = {
      ...draft,
      name: draft.name.trim() || "Без названия",
      price: draft.sizes?.length ? draft.sizes[0].price : Number(draft.price) || 0,
    };
    const next = exists ? items.map((p) => (p.id === clean.id ? clean : p)) : [clean, ...items];
    await persist(next, "Сохранено на сайте");
    setDraft(null);
  };

  const uploadPhoto = async (file: File) => {
    if (!draft) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const r = await fetch(asset("/api/menu.php"), {
        method: "POST",
        headers: { "X-Terminal-Pin": authPin },
        body: fd,
      });
      const d = await r.json();
      if (r.ok && d?.ok && d.url) {
        setDraft({ ...draft, image: d.url });
        setNotice("Фото загружено — нажмите «Сохранить»");
      } else {
        setNotice(d?.error || "Ошибка загрузки фото");
      }
    } catch {
      setNotice("Ошибка загрузки фото");
    } finally {
      setUploading(false);
    }
  };

  const list = items.filter((p) => p.category === cat);
  const setNut = (k: "kcal" | "protein" | "fat" | "carbs", val: number) => {
    if (!draft) return;
    const base = draft.nutrition || { kcal: 0, protein: 0, fat: 0, carbs: 0 };
    setDraft({ ...draft, nutrition: { ...base, [k]: val } });
  };

  return (
    <div className="pos-reports">
      <div className="report-period-bar">
        <h2>Редактор меню (Админ)</h2>
        <div className="pos-actions">
          {notice && <span className="admin-notice">{notice}</span>}
          <button type="button" className="pos-primary-btn" onClick={startNew}>+ Добавить позицию</button>
        </div>
      </div>

      <div className="pos-filters">
        {CATS.map((c) => (
          <button key={c} type="button" className={`pos-tab ${cat === c ? "active" : ""}`} onClick={() => { setCat(c); setDraft(null); }}>
            {c} ({items.filter((p) => p.category === c).length})
          </button>
        ))}
      </div>

      {draft && (
        <div className="admin-editor-card">
          <h3>{items.some((p) => p.id === draft.id) ? `Редактирование: ${draft.name}` : "Новая позиция"}</h3>
          <div className="admin-form-grid">
            <label>Название<input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} /></label>
            <label>Категория<select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value as Product["category"] })}>{CATS.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
            <label>Цена (₽)<input type="number" value={draft.price} onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })} /></label>
            <label>Вес / порция<input value={draft.weight || ""} onChange={(e) => setDraft({ ...draft, weight: e.target.value })} /></label>
            <label className="span-2">Состав<textarea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></label>
          </div>

          {draft.sizes && draft.sizes.length > 0 && (
            <div className="admin-sizes-box">
              <span>Размеры и цены:</span>
              <div className="admin-sizes-row">
                {draft.sizes.map((s, i) => (
                  <div key={i} className="admin-size-item">
                    <input value={s.label} onChange={(e) => { const ns = [...(draft.sizes || [])]; ns[i] = { ...s, label: e.target.value }; setDraft({ ...draft, sizes: ns }); }} />
                    <input type="number" value={s.price} onChange={(e) => { const ns = [...(draft.sizes || [])]; ns[i] = { ...s, price: Number(e.target.value) }; setDraft({ ...draft, sizes: ns }); }} />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="admin-kbju-row">
            <label>Ккал<input type="number" value={draft.nutrition?.kcal ?? 0} onChange={(e) => setNut("kcal", Number(e.target.value))} /></label>
            <label>Белки<input type="number" step="0.1" value={draft.nutrition?.protein ?? 0} onChange={(e) => setNut("protein", Number(e.target.value))} /></label>
            <label>Жиры<input type="number" step="0.1" value={draft.nutrition?.fat ?? 0} onChange={(e) => setNut("fat", Number(e.target.value))} /></label>
            <label>Углеводы<input type="number" step="0.1" value={draft.nutrition?.carbs ?? 0} onChange={(e) => setNut("carbs", Number(e.target.value))} /></label>
          </div>

          <div className="admin-photo-row">
            <img src={asset(draft.image)} alt={draft.name} className="admin-thumb-lg" />
            <div className="admin-photo-controls">
              <label className="pos-btn">
                {uploading ? "Загрузка..." : "Загрузить фото (JPG/PNG/WebP)"}
                <input type="file" accept="image/jpeg,image/png,image/webp" style={{ display: "none" }} onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPhoto(f); }} />
              </label>
              <small>{draft.image}</small>
            </div>
          </div>

          <div className="order-button-group" style={{ marginTop: "12px" }}>
            <button type="button" className="btn-action accept" disabled={saving} onClick={saveDraft}>{saving ? "Сохранение..." : "Сохранить"}</button>
            <button type="button" className="btn-secondary" onClick={() => setDraft(null)}>Отмена</button>
          </div>
        </div>
      )}

      <div className="admin-menu-list">
        {list.map((p) => (
          <div className={`admin-menu-row ${p.hidden ? "is-hidden" : ""}`} key={p.id}>
            <img src={asset(p.image)} alt={p.name} className="admin-thumb" />
            <div className="admin-menu-info">
              <div className="admin-menu-title">
                <b>{p.name}</b>
                {p.hidden && <span className="tag-rejected">Стоп-лист</span>}
              </div>
              <small>{p.description}</small>
              <div className="admin-menu-meta">
                <span>{p.sizes?.length ? p.sizes.map((s) => `${s.label}: ${s.price} ₽`).join(" · ") : `${p.price} ₽`}</span>
                {p.weight && <span>· {p.weight}</span>}
              </div>
            </div>
            <div className="order-button-group">
              <button type="button" className="pos-btn" onClick={() => startEdit(p)}>Редактировать</button>
              <button type="button" className="btn-secondary" onClick={() => persist(items.map((x) => (x.id === p.id ? { ...x, hidden: !x.hidden } : x)), p.hidden ? "Возвращено в меню" : "Добавлено в стоп-лист")}>
                {p.hidden ? "Показать" : "Стоп-лист"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
