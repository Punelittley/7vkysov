import type { RealOrder } from "./Site";

export type ReportExportPayload = {
  periodLabel: string;
  totalOrders: number;
  completedCount: number;
  activeCount: number;
  newCount: number;
  rejectedCount: number;
  completedRevenue: number;
  dishesRevenue: number;
  paidDeliveryCount: number;
  paidDeliveryRevenue: number;
  freeDeliveryCount: number;
  avgCheck: number;
  payments: { method: string; count: number; total: number }[];
  topDishes: { name: string; qty: number; revenue: number }[];
  orders: RealOrder[];
};

const csvCell = (v: string | number) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export function exportReportToExcel(d: ReportExportPayload) {
  const rows: string[][] = [
    ["Отчёт Кафе 7 вкусов", d.periodLabel],
    ["Дата выгрузки", new Date().toLocaleString("ru-RU")],
    [],
    ["Показатель", "Значение"],
    ["Всего заказов", String(d.totalOrders)],
    ["Закрыто заказов", String(d.completedCount)],
    ["Отказов", String(d.rejectedCount)],
    ["Выручка итого (руб.)", String(d.completedRevenue)],
    ["Выручка за блюда (руб.)", String(d.dishesRevenue)],
    ["Платных доставок (шт.)", String(d.paidDeliveryCount)],
    ["Сумма платных доставок (руб.)", String(d.paidDeliveryRevenue)],
    ["Бесплатных доставок (шт.)", String(d.freeDeliveryCount)],
    ["Средний чек (руб.)", String(d.avgCheck)],
    [],
    ["Способ оплаты", "Заказов", "Сумма (руб.)"],
    ...d.payments.map((p) => [p.method, String(p.count), String(p.total)]),
    [],
    ["Позиция", "Кол-во", "Выручка (руб.)"],
    ...d.topDishes.map((x) => [x.name, String(x.qty), String(x.revenue)]),
    ...(d.paidDeliveryCount > 0 ? [["Платная доставка", String(d.paidDeliveryCount), String(d.paidDeliveryRevenue)]] : []),
    [],
    ["Номер", "Дата", "Время", "Статус", "Клиент", "Телефон", "Адрес", "Оплата", "Блюда", "Доставка", "Итого"],
    ...d.orders.map((o) => [
      o.id, o.createdDate || "", o.createdAt, o.status, o.customerName,
      o.customerPhone, o.customerAddress, o.paymentMethod,
      String(o.subtotal), String(o.delivery), String(o.total),
    ]),
  ];
  const csv = "\uFEFF" + rows.map((r) => r.map(csvCell).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `otchet-7vkysov-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

const esc = (s: string) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function exportReportToPdf(d: ReportExportPayload) {
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("Разрешите всплывающие окна, чтобы сохранить PDF.");
    return;
  }
  const payRows = d.payments.length
    ? d.payments.map((p) => `<tr><td>${esc(p.method)}</td><td>${p.count}</td><td>${p.total} ₽</td></tr>`).join("")
    : `<tr><td colspan="3">Нет закрытых заказов</td></tr>`;
  const dishRows = d.topDishes.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.qty} шт.</td><td>${x.revenue} ₽</td></tr>`).join("") +
    (d.paidDeliveryCount > 0 ? `<tr><td><b>Платная доставка</b></td><td><b>${d.paidDeliveryCount} шт.</b></td><td><b>${d.paidDeliveryRevenue} ₽</b></td></tr>` : "");

  win.document.write(`<!doctype html><html lang="ru"><head><meta charset="UTF-8"/><title>Отчёт 7 вкусов</title><style>body{font-family:Arial,sans-serif;margin:24px;color:#111;font-size:13px}h1{margin:0 0 6px;font-size:20px}.sub{color:#555;margin-bottom:16px}table{width:100%;border-collapse:collapse;margin:10px 0 18px}th,td{border:1px solid #ddd;padding:7px 10px;text-align:left}th{background:#f3f4f6}</style></head><body><h1>Кафе «7 вкусов» — Отчёт</h1><div class="sub">Период: ${esc(d.periodLabel)} · ${esc(new Date().toLocaleString("ru-RU"))}</div><table><tr><th>Выручка</th><th>Платные доставки</th><th>Средний чек</th><th>Заказы / Отказы</th></tr><tr><td><b>${d.completedRevenue} ₽</b> (блюда ${d.dishesRevenue} ₽)</td><td><b>${d.paidDeliveryCount} шт.</b> (${d.paidDeliveryRevenue} ₽)</td><td><b>${d.avgCheck} ₽</b></td><td><b>${d.totalOrders} / ${d.rejectedCount}</b></td></tr></table><h3>Способы оплаты</h3><table><tr><th>Способ</th><th>Заказов</th><th>Сумма</th></tr>${payRows}</table><h3>Проданные позиции</h3><table><tr><th>Позиция</th><th>Кол-во</th><th>Сумма</th></tr>${dishRows || '<tr><td colspan="3">Нет данных</td></tr>'}</table><script>window.onload=function(){window.print();}</script></body></html>`);
  win.document.close();
}
