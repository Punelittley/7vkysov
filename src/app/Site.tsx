import { useEffect, useMemo, useState } from "react";

export const asset = (url: string) => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  const base = import.meta.env.BASE_URL || "/";
  const cleanBase = base.endsWith("/") ? base : `${base}/`;
  const cleanUrl = url.startsWith("/") ? url.slice(1) : url;
  return `${cleanBase}${cleanUrl}`;
};

export type Category = string;

export const DEFAULT_ACTIVE_CATEGORIES: string[] = [
  "Пицца",
  "Холодные роллы",
  "Запечённые",
  "Темпурные роллы",
  "Хосомаки",
  "Сеты",
  "Горячие закуски",
];

export type RealOrderItem = {
  id: number;
  name: string;
  sizeLabel?: string;
  price: number;
  quantity: number;
  itemTotal: number;
  image: string;
};

export type RealOrder = {
  id: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  paymentMethod: string;
  items: RealOrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  promoCode?: string;
  discount?: number;
  createdAt: string;
  createdDate?: string;
  timestamp: number;
  status: "new" | "accepted" | "cooking" | "delivering" | "completed" | "rejected";
};

export type SizeOption = {
  label: string;
  price: number;
};

export type NutritionInfo = {
  kcal: number;
  protein: number;
  fat: number;
  carbs: number;
};

export type Product = {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  weight?: string;
  nutrition?: NutritionInfo;
  image: string;
  badge?: string;
  sizes?: SizeOption[];
  hidden?: boolean;
};

export const products: Product[] = [
  // Временная позиция для тестовой оплаты (удалить после проверки эквайринга)
  {
    id: 999,
    name: "Тестовая оплата",
    category: "Пицца",
    description: "Временная позиция на 10 ₽ для проверки работы онлайн-эквайринга",
    price: 10,
    badge: "Тест",
    image: "/images/pizza-pepperoni.webp",
  },

  // Пицца
  {
    id: 70,
    name: "Итальянская классика",
    category: "Пицца",
    description: "Соус Цезарь, смесь сыров, спелые томаты, ароматный базилик",
    price: 390,
    weight: "380 / 580 / 740 г",
    nutrition: { kcal: 242, protein: 10.4, fat: 9.8, carbs: 27.6 },
    badge: "Классика",
    image: "/images/pizza-margarita.webp",
    sizes: [
      { label: "20 см", price: 390 },
      { label: "30 см", price: 640 },
      { label: "35 см", price: 780 },
    ],
  },
  {
    id: 71,
    name: "Пепперони Лайт",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, пикантные колбаски пепперони, нежный творожный сыр, орегано и сушёный чеснок",
    price: 450,
    weight: "410 / 620 / 790 г",
    nutrition: { kcal: 278, protein: 11.8, fat: 13.4, carbs: 27.2 },
    badge: "Хит",
    image: "/images/pizza-pepperoni.webp",
    sizes: [
      { label: "20 см", price: 450 },
      { label: "30 см", price: 760 },
      { label: "35 см", price: 920 },
    ],
  },
  {
    id: 72,
    name: "Грибной дымок",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, копчёная куриная грудка, шампиньоны, маринованные огурчики, спелые томаты",
    price: 430,
    weight: "420 / 640 / 810 г",
    nutrition: { kcal: 236, protein: 11.2, fat: 8.9, carbs: 27.4 },
    badge: "Хит",
    image: "/images/pizza-palermo.webp",
    sizes: [
      { label: "20 см", price: 430 },
      { label: "30 см", price: 730 },
      { label: "35 см", price: 890 },
    ],
  },
  {
    id: 73,
    name: "Сытная классика",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, нежная ветчина, копчёная грудинка, свежие томаты",
    price: 440,
    weight: "430 / 650 / 820 г",
    nutrition: { kcal: 268, protein: 11.5, fat: 12.6, carbs: 26.8 },
    badge: "Сытно",
    image: "/images/pizza-gourmet.webp",
    sizes: [
      { label: "20 см", price: 440 },
      { label: "30 см", price: 750 },
      { label: "35 см", price: 910 },
    ],
  },
  {
    id: 74,
    name: "Оливковая",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, сервелат, свежие томаты, маслины",
    price: 430,
    weight: "400 / 610 / 780 г",
    nutrition: { kcal: 262, protein: 10.6, fat: 12.4, carbs: 26.9 },
    image: "/images/pizza-sicily.webp",
    sizes: [
      { label: "20 см", price: 430 },
      { label: "30 см", price: 730 },
      { label: "35 см", price: 880 },
    ],
  },
  {
    id: 75,
    name: "Брутальная",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, куриная грудка, сервелат, хрустящий бекон, спелые томаты",
    price: 470,
    weight: "440 / 670 / 850 г",
    nutrition: { kcal: 284, protein: 12.4, fat: 14.1, carbs: 26.5 },
    badge: "Хит",
    image: "/images/pizza-bbq.webp",
    sizes: [
      { label: "20 см", price: 470 },
      { label: "30 см", price: 790 },
      { label: "35 см", price: 960 },
    ],
  },
  {
    id: 76,
    name: "Мясной удар",
    category: "Пицца",
    description: "Фирменный соус, смесь сыров, ветчина, грудинка, сервелат, охотничьи колбаски, свежие томаты",
    price: 490,
    weight: "460 / 700 / 890 г",
    nutrition: { kcal: 298, protein: 13.1, fat: 15.6, carbs: 26.2 },
    badge: "Максимум мяса",
    image: "/images/pizza-meat.webp",
    sizes: [
      { label: "20 см", price: 490 },
      { label: "30 см", price: 840 },
      { label: "35 см", price: 1020 },
    ],
  },

  // Холодные роллы
  {
    id: 201,
    name: "Филадельфия классик",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, охлаждённый лосось, свежий огурец",
    price: 520,
    weight: "250 г · 8 шт",
    nutrition: { kcal: 198, protein: 9.2, fat: 8.6, carbs: 20.8 },
    badge: "Хит",
    image: "/images/roll-philadelphia.webp",
  },
  {
    id: 202,
    name: "Калифорния",
    category: "Холодные роллы",
    description: "Нори, рис, снежный краб, авокадо, свежий огурец, икра масаго",
    price: 440,
    weight: "235 г · 8 шт",
    nutrition: { kcal: 176, protein: 6.8, fat: 5.9, carbs: 23.6 },
    badge: "Классика",
    image: "/images/roll-california.webp",
  },
  {
    id: 203,
    name: "Креветони",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, тигровая креветка, свежий огурец",
    price: 460,
    weight: "240 г · 8 шт",
    nutrition: { kcal: 184, protein: 8.9, fat: 6.4, carbs: 22.1 },
    badge: "Хит",
    image: "/images/roll-tempura.webp",
  },
  {
    id: 204,
    name: "Нежность",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, куриная грудка, свежий огурец, кунжут",
    price: 360,
    weight: "235 г · 8 шт",
    nutrition: { kcal: 189, protein: 9.4, fat: 6.8, carbs: 22.4 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 205,
    name: "Цезарь",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, куриная грудка, листья салата, фирменная шапочка, соус «Цезарь»",
    price: 380,
    weight: "250 г · 8 шт",
    nutrition: { kcal: 212, protein: 9.6, fat: 9.2, carbs: 22.5 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 206,
    name: "Фьюжен",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, куриная грудка, фирменная сливочная шапочка",
    price: 390,
    weight: "245 г · 8 шт",
    nutrition: { kcal: 216, protein: 9.5, fat: 9.8, carbs: 22.3 },
    image: "/images/roll-baked.webp",
  },
  {
    id: 207,
    name: "Тортилья",
    category: "Холодные роллы",
    description: "Пшеничная тортилья, творожный сыр, куриная грудка, спелый томат, свежий огурец, соус «Цезарь»",
    price: 370,
    weight: "230 г · 8 шт",
    nutrition: { kcal: 224, protein: 10.1, fat: 10.4, carbs: 22.0 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 208,
    name: "Веги",
    category: "Холодные роллы",
    description: "Нори, рис, творожный сыр, свежий огурец, спелый томат, кунжут",
    price: 290,
    weight: "215 г · 8 шт",
    nutrition: { kcal: 152, protein: 4.1, fat: 4.8, carbs: 23.0 },
    badge: "Лёгкий",
    image: "/images/roll-california.webp",
  },

  // Запечённые
  {
    id: 221,
    name: "Запечённый с лососем",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, лосось, свежий огурец, запечённая сырная шапочка",
    price: 530,
    weight: "275 г · 8 шт",
    nutrition: { kcal: 238, protein: 10.2, fat: 12.1, carbs: 21.8 },
    badge: "Тёплый",
    image: "/images/roll-baked.webp",
  },
  {
    id: 222,
    name: "Запечённый с креветкой",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, тигровая креветка, свежий огурец, запечённая сырная шапочка",
    price: 510,
    weight: "270 г · 8 шт",
    nutrition: { kcal: 226, protein: 9.8, fat: 10.9, carbs: 22.1 },
    badge: "Хит",
    image: "/images/roll-baked.webp",
  },
  {
    id: 223,
    name: "Запечённый с курицей",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, куриная грудка, спелый томат, запечённая сырная шапочка",
    price: 420,
    weight: "265 г · 8 шт",
    nutrition: { kcal: 229, protein: 10.4, fat: 11.2, carbs: 21.6 },
    image: "/images/roll-baked.webp",
  },
  {
    id: 224,
    name: "Калифорния запечённый",
    category: "Запечённые",
    description: "Нори, рис, снежный краб, авокадо, свежий огурец, икра масаго, запечённая сырная шапочка",
    price: 480,
    weight: "270 г · 8 шт",
    nutrition: { kcal: 218, protein: 7.9, fat: 10.4, carbs: 23.2 },
    image: "/images/roll-california.webp",
  },
  {
    id: 225,
    name: "Цезарь запечённый",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, куриная грудка, листья салата, запечённая сырная шапочка, соус «Цезарь»",
    price: 430,
    weight: "275 г · 8 шт",
    nutrition: { kcal: 234, protein: 10.1, fat: 11.8, carbs: 21.7 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 226,
    name: "Тортилья запечённая",
    category: "Запечённые",
    description: "Пшеничная тортилья, творожный сыр, куриная грудка, спелый томат, свежий огурец, соус «Цезарь», запечённая шапочка",
    price: 420,
    weight: "260 г · 8 шт",
    nutrition: { kcal: 246, protein: 10.5, fat: 12.4, carbs: 23.0 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 227,
    name: "Нежность запечённый",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, куриная грудка, свежий огурец, кунжут, запечённая сырная шапочка",
    price: 410,
    weight: "265 г · 8 шт",
    nutrition: { kcal: 231, protein: 10.2, fat: 11.4, carbs: 21.8 },
    image: "/images/roll-baked.webp",
  },
  {
    id: 228,
    name: "Филадельфия запечённая",
    category: "Запечённые",
    description: "Нори, рис, творожный сыр, охлаждённый лосось, свежий огурец, нежная запечённая сырная шапочка",
    price: 550,
    weight: "280 г · 8 шт",
    nutrition: { kcal: 244, protein: 10.4, fat: 12.8, carbs: 21.5 },
    badge: "Хит",
    image: "/images/roll-philadelphia.webp",
  },

  // Темпурные роллы
  {
    id: 241,
    name: "Темпура с лососем",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, лосось, свежий огурец, хрустящий кляр и сухари панко",
    price: 520,
    weight: "275 г · 8 шт",
    nutrition: { kcal: 262, protein: 9.8, fat: 13.2, carbs: 26.1 },
    badge: "Горячий",
    image: "/images/roll-tempura.webp",
  },
  {
    id: 242,
    name: "Темпура с креветкой",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, тигровая креветка, авокадо, хрустящий кляр и сухари панко",
    price: 500,
    weight: "270 г · 8 шт",
    nutrition: { kcal: 254, protein: 9.4, fat: 12.5, carbs: 25.9 },
    badge: "Хит",
    image: "/images/roll-tempura.webp",
  },
  {
    id: 243,
    name: "Темпура с курицей",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, куриная грудка, спелый томат, соус «Цезарь», хрустящий кляр",
    price: 420,
    weight: "265 г · 8 шт",
    nutrition: { kcal: 258, protein: 9.9, fat: 12.8, carbs: 25.8 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 244,
    name: "Хрустящий краб",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, снежный краб, свежий огурец, икра масаго, хрустящий кляр",
    price: 450,
    weight: "270 г · 8 шт",
    nutrition: { kcal: 249, protein: 7.8, fat: 11.9, carbs: 27.6 },
    image: "/images/roll-tempura.webp",
  },
  {
    id: 245,
    name: "Острый тунец темпура",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, тунец, зелёный лук, спайси-соус, хрустящий кляр",
    price: 490,
    weight: "270 г · 8 шт",
    nutrition: { kcal: 256, protein: 10.6, fat: 12.4, carbs: 25.5 },
    badge: "Острый",
    image: "/images/roll-tempura.webp",
  },
  {
    id: 246,
    name: "Филадельфия темпура",
    category: "Темпурные роллы",
    description: "Нори, рис, двойной творожный сыр, лосось, нежный авокадо, хрустящий кляр",
    price: 540,
    weight: "280 г · 8 шт",
    nutrition: { kcal: 271, protein: 9.7, fat: 14.3, carbs: 25.8 },
    badge: "Хит",
    image: "/images/roll-philadelphia.webp",
  },
  {
    id: 247,
    name: "Сырный бекон темпура",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, копчёный бекон, сыр чеддер, хрустящий кляр",
    price: 460,
    weight: "275 г · 8 шт",
    nutrition: { kcal: 289, protein: 9.8, fat: 16.4, carbs: 25.4 },
    badge: "Сытно",
    image: "/images/roll-tempura.webp",
  },
  {
    id: 248,
    name: "Овощной темпура",
    category: "Темпурные роллы",
    description: "Нори, рис, творожный сыр, авокадо, свежий огурец, болгарский перец, хрустящий кляр",
    price: 360,
    weight: "255 г · 8 шт",
    nutrition: { kcal: 218, protein: 4.5, fat: 9.8, carbs: 27.9 },
    image: "/images/roll-california.webp",
  },

  // Хосомаки
  {
    id: 261,
    name: "Хосомаки с лососем",
    category: "Хосомаки",
    description: "Нори, рис, охлаждённый лосось",
    price: 260,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 158, protein: 7.8, fat: 3.4, carbs: 24.1 },
    image: "/images/roll-philadelphia.webp",
  },
  {
    id: 262,
    name: "Хосомаки с креветкой",
    category: "Хосомаки",
    description: "Нори, рис, тигровая креветка",
    price: 250,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 146, protein: 7.4, fat: 1.6, carbs: 25.2 },
    image: "/images/roll-tempura.webp",
  },
  {
    id: 263,
    name: "Хосомаки с огурцом",
    category: "Хосомаки",
    description: "Нори, рис, свежий огурец, кунжут",
    price: 160,
    weight: "105 г · 6 шт",
    nutrition: { kcal: 118, protein: 2.6, fat: 0.9, carbs: 24.8 },
    image: "/images/roll-california.webp",
  },
  {
    id: 264,
    name: "Хосомаки «Лето»",
    category: "Хосомаки",
    description: "Нори, рис, спелый томат, свежий огурец",
    price: 170,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 116, protein: 2.5, fat: 0.5, carbs: 25.4 },
    image: "/images/roll-california.webp",
  },
  {
    id: 265,
    name: "Хосомаки с куриной грудкой",
    category: "Хосомаки",
    description: "Нори, рис, нежная куриная грудка",
    price: 190,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 149, protein: 8.1, fat: 1.8, carbs: 24.9 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 266,
    name: "Хосомаки с тунцом",
    category: "Хосомаки",
    description: "Нори, рис, охлаждённый тунец",
    price: 250,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 148, protein: 8.4, fat: 1.4, carbs: 25.1 },
    image: "/images/roll-philadelphia.webp",
  },
  {
    id: 267,
    name: "Сливочный маки",
    category: "Хосомаки",
    description: "Нори, рис, нежный творожный сыр",
    price: 180,
    weight: "110 г · 6 шт",
    nutrition: { kcal: 172, protein: 4.3, fat: 5.8, carbs: 25.3 },
    image: "/images/roll-philadelphia.webp",
  },

  // Сеты
  {
    id: 281,
    name: "Сет «7 вкусов» (48 шт.)",
    category: "Сеты",
    description: "Большой фирменный сет: Филадельфия классик, Калифорния, Креветони, Запечённый с лососем, Темпура с креветкой, Хосомаки с лососем",
    price: 1890,
    weight: "1320 г · 48 шт",
    nutrition: { kcal: 214, protein: 8.9, fat: 9.2, carbs: 23.8 },
    badge: "Хит доставки",
    image: "/images/hero-rolls.webp",
  },
  {
    id: 282,
    name: "Сет «Контраст» (32 шт.)",
    category: "Сеты",
    description: "Сочетание холодных свежих роллов и горячих позиций под шапочкой: Филадельфия (8 шт.), Креветони (8 шт.), Запечённая Калифорния (8 шт.), Темпура с курицей (8 шт.)",
    price: 1490,
    weight: "980 г · 32 шт",
    nutrition: { kcal: 218, protein: 9.1, fat: 9.6, carbs: 23.6 },
    badge: "Хит",
    image: "/images/hero-rolls.webp",
  },
  {
    id: 283,
    name: "Сет «Большая компания» (40 шт.)",
    category: "Сеты",
    description: "Флагманский набор на 4–5 человек: Филадельфия (8 шт.), Калифорния (8 шт.), Нежность (8 шт.), Запечённый с креветкой (8 шт.), Хрустящий краб темпура (8 шт.)",
    price: 1790,
    weight: "1240 г · 40 шт",
    nutrition: { kcal: 216, protein: 8.8, fat: 9.3, carbs: 24.1 },
    badge: "На компанию",
    image: "/images/hero-rolls.webp",
  },
  {
    id: 284,
    name: "Сет «Классика на двоих» (24 шт.)",
    category: "Сеты",
    description: "Идеальный стартовый набор с самыми узнаваемыми вкусами: Филадельфия (8 шт.), Калифорния (8 шт.), Хосомаки с лососем (4 шт.), Хосомаки с креветкой (4 шт.)",
    price: 1120,
    weight: "680 г · 24 шт",
    nutrition: { kcal: 179, protein: 8.0, fat: 6.2, carbs: 22.8 },
    image: "/images/roll-philadelphia.webp",
  },
  {
    id: 285,
    name: "Сет «Тёплый вечер» (24 шт.)",
    category: "Сеты",
    description: "Сытный набор из горячих и запечённых позиций: Запечённый с лососем (8 шт.), Запечённый с курицей (8 шт.), Темпура с креветкой (8 шт.)",
    price: 1290,
    weight: "810 г · 24 шт",
    nutrition: { kcal: 240, protein: 10.0, fat: 11.9, carbs: 23.1 },
    badge: "Тёплый",
    image: "/images/roll-baked.webp",
  },
  {
    id: 286,
    name: "Сет «Лайт / Куриный» (24 шт.)",
    category: "Сеты",
    description: "Понятный сет без сырой рыбы и морепродуктов: Нежность (8 шт.), Цезарь (8 шт.), Тортилья (8 шт.)",
    price: 990,
    weight: "715 г · 24 шт",
    nutrition: { kcal: 208, protein: 9.7, fat: 8.8, carbs: 22.3 },
    image: "/images/roll-caesar.webp",
  },
  {
    id: 287,
    name: "Сет «Экономный студент» (24 шт.)",
    category: "Сеты",
    description: "Лёгкий и выгодный набор мини-роллов: Хосомаки с огурцом (6 шт.), Хосомаки «Лето» (6 шт.), Хосомаки с куриной грудкой (6 шт.), Сливочный маки (6 шт.)",
    price: 620,
    weight: "435 г · 24 шт",
    nutrition: { kcal: 139, protein: 4.4, fat: 2.2, carbs: 25.1 },
    badge: "Выгодно",
    image: "/images/roll-california.webp",
  },

  // Горячие закуски
  {
    id: 311,
    name: "Картофель фри",
    category: "Горячие закуски",
    description: "Хрустящий золотистый картофель фри с морской солью. Идеально с чесночным соусом или барбекю",
    price: 285,
    weight: "150 г / 250 г",
    nutrition: { kcal: 312, protein: 3.4, fat: 15.0, carbs: 41.0 },
    badge: "Хит",
    image: "/images/fries.webp",
    sizes: [
      { label: "150 г", price: 285 },
      { label: "MAX 250 г", price: 445 },
    ],
  },
  {
    id: 312,
    name: "Наггетсы куриные",
    category: "Горячие закуски",
    description: "Сочное куриное филе в хрустящей золотистой панировке",
    price: 245,
    weight: "5 шт / 8 шт",
    nutrition: { kcal: 278, protein: 14.8, fat: 15.6, carbs: 19.4 },
    badge: "Хит",
    image: "/images/nuggets.webp",
    sizes: [
      { label: "5 шт", price: 245 },
      { label: "8 шт", price: 395 },
    ],
  },

  // Соусы
  {
    id: 301,
    name: "Чесночный соус",
    category: "Соусы",
    description: "Нежный сливочно-чесночный соус к пицце и горячим роллам",
    price: 45,
    weight: "40 г",
    nutrition: { kcal: 340, protein: 1.8, fat: 35.0, carbs: 4.2 },
    image: "/images/sauce-garlic.webp",
  },
  {
    id: 302,
    name: "Барбекю соус",
    category: "Соусы",
    description: "Ароматный дымный соус барбекю для бортиков пиццы",
    price: 45,
    weight: "40 г",
    nutrition: { kcal: 155, protein: 1.2, fat: 0.4, carbs: 36.5 },
    image: "/images/sauce-bbq.webp",
  },
  {
    id: 303,
    name: "Спайси соус",
    category: "Соусы",
    description: "Фирменный острый кремовый соус для роллов и сетов",
    price: 45,
    weight: "40 г",
    nutrition: { kcal: 385, protein: 1.6, fat: 39.2, carbs: 6.4 },
    image: "/images/sauce-spicy.webp",
  },
  {
    id: 304,
    name: "Терияки соус",
    category: "Соусы",
    description: "Классический сладковато-пряный японский соус",
    price: 45,
    weight: "40 г",
    nutrition: { kcal: 142, protein: 3.1, fat: 0.2, carbs: 31.8 },
    image: "/images/sauce-teriyaki.webp",
  },
  {
    id: 305,
    name: "Унаги соус",
    category: "Соусы",
    description: "Густой карамелизированный соус для роллов и темпуры",
    price: 45,
    weight: "40 г",
    nutrition: { kcal: 168, protein: 2.8, fat: 0.2, carbs: 38.6 },
    image: "/images/sauce-unagi.webp",
  },

  // Супы
  {
    id: 66,
    name: "Борщ",
    category: "Супы",
    description: "Наваристый домашний борщ со свежей зеленью. Подается с чесночными гренками из бородинского хлеба, ароматным салом и густой сметаной",
    price: 480,
    weight: "450 г",
    badge: "Фирменный",
    image: "/images/soup-borscht.jpg",
  },
  {
    id: 67,
    name: "Солянка мясная «Лучшая»",
    category: "Супы",
    description: "Насыщенный мясной сборный суп с оливками, солеными огурчиками, лимоном, каперсами и сметаной — по мнению гостей кафе",
    price: 510,
    weight: "450 г",
    badge: "Хит",
    image: "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 68,
    name: "Лапша куриная",
    category: "Супы",
    description: "Легкий согревающий суп на прозрачном курином бульоне с домашней яичной лапшой, нежным филе и свежей зеленью",
    price: 300,
    weight: "450 г",
    badge: "Классика",
    image: "https://images.unsplash.com/photo-1588566565463-180a5b2090f2?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 69,
    name: "Грибной суп-пюре",
    category: "Супы",
    description: "Нежнейший крем-суп из отборных лесных грибов и шампиньонов со сливочным вкусом, подается с хрустящими крутонами",
    price: 500,
    weight: "370 г",
    badge: "Нежный",
    image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=88",
  },

  // Салаты
  {
    id: 57,
    name: "Цезарь с курицей",
    category: "Салаты",
    description: "Хрустящие листья салата, сочное куриное филе, томаты черри, золотистые крутоны, сыр пармезан и соус Цезарь",
    price: 650,
    weight: "200 г",
    badge: "Классика",
    image: "https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 58,
    name: "Цезарь с лангустинами",
    category: "Салаты",
    description: "Обжаренные лангустины, листья салата, томаты черри, хрустящие крутоны, сыр пармезан и фирменный соус Цезарь",
    price: 740,
    weight: "200 г",
    badge: "Изысканно",
    image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 59,
    name: "Цезарь с лососем",
    category: "Салаты",
    description: "Нежнейший слабосоленый лосось, хрустящие листья салата, томаты черри, крутоны, сыр пармезан и авторский соус Цезарь",
    price: 740,
    weight: "200 г",
    badge: "Хит",
    image: "/images/salad-caesar-salmon.jpg",
  },
  {
    id: 60,
    name: "Греческий",
    category: "Салаты",
    description: "Свежие огурцы, спелые томаты, сладкий болгарский перец, красный лук, маслины, сыр фета и оливковое масло с орегано",
    price: 520,
    weight: "200 г",
    badge: "Свежее",
    image: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 61,
    name: "Салат с говядиной",
    category: "Салаты",
    description: "Нежная говядина, свежие огурцы, томаты, болгарский перец, обжаренные грибы, микс листьев салата и масляная заправка",
    price: 620,
    weight: "160 г",
    badge: "Сытно",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 62,
    name: "Салат с кальмарами",
    category: "Салаты",
    description: "Нежный кальмар, спелые томаты, сладкий болгарский перец, свежие листья салата и ароматная масляная заправка",
    price: 540,
    weight: "240 г",
    badge: "Морепродукты",
    image: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 63,
    name: "Марго",
    category: "Салаты",
    description: "Копченая куриная грудка, сладкий болгарский перец, консервированные ананасы, пекинская капуста, голландский сыр и маслины",
    price: 540,
    weight: "200 г",
    badge: "Фирменный",
    image: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 64,
    name: "Поке с лососем",
    category: "Салаты",
    description: "Свежий лосось, рис, бобы эдамаме, спелый томат, свежий огурец, яйцо и фирменная заправка",
    price: 740,
    weight: "330 г",
    badge: "Тренд",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 65,
    name: "Поке с цыпленком",
    category: "Салаты",
    description: "Нежное куриное филе, рис, свежий огурец, бобы эдамаме, томаты, яйцо и авторский соус",
    price: 560,
    weight: "350 г",
    badge: "Популярное",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1000&q=88",
  },

  // Закуски
  {
    id: 50,
    name: "Овощная тарелка",
    category: "Закуски",
    description: "Хрустящие огурчики, болгарский перец, томаты, свежий редис, красный лук, свежая зелень и нежный фирменный соус",
    price: 540,
    weight: "180 г",
    badge: "Свежее",
    image: "/images/appetizer-vegetables.jpg",
  },
  {
    id: 51,
    name: "Мясная тарелка",
    category: "Закуски",
    description: "Ассорти благородных мясных деликатесов и сыровяленых колбас, подается с дижонской горчицей и зеленью",
    price: 860,
    weight: "260 г",
    badge: "Хит",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 52,
    name: "Закуска по-русски",
    category: "Закуски",
    description: "Традиционная русская закуска: маринованные огурцы, грибы, квашеная капуста, пряное сало и отварной картофель",
    price: 400,
    weight: "230 г",
    badge: "Традиция",
    image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 53,
    name: "Сырная тарелка",
    category: "Закуски",
    description: "Изысканное плато отборных благородных сыров с цветочным медом, грецкими орехами и свежим виноградом",
    price: 1130,
    weight: "250/50/10 г",
    badge: "Изысканно",
    image: "https://images.unsplash.com/photo-1631379578550-7038263db699?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 54,
    name: "Рыбное плато",
    category: "Закуски",
    description: "Лосось слабосоленый собственного посола, обжаренные сочные лангустины, дольки лимона и маслины",
    price: 1160,
    weight: "80/80/30 г",
    badge: "Деликатес",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 55,
    name: "Лосось собственного посола",
    category: "Закуски",
    description: "Нежные ломтики атлантического лосося шеф-посола с сочным лимоном и хрустящими тостами",
    price: 790,
    weight: "80/30 г",
    badge: "Шеф-посол",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 56,
    name: "Оливки / маслины",
    category: "Закуски",
    description: "Отборные крупные греческие оливки и маслины с прованскими травами и оливковым маслом",
    price: 240,
    weight: "90 г",
    image: "https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=1000&q=88",
  },
  // Кофе
  {
    id: 41,
    name: "Американо",
    category: "Кофе",
    description: "Классический бодрящий эспрессо с добавлением горячей воды для идеального сбалансированного вкуса",
    price: 150,
    weight: "200 г",
    badge: "Классика",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 42,
    name: "Капучино",
    category: "Кофе",
    description: "Идеальный баланс насыщенного эспрессо, горячего молока и густой шелковистой молочной пенки",
    price: 260,
    weight: "300 г",
    badge: "Хит",
    image: "/images/coffee-cappuccino.jpg",
  },
  {
    id: 43,
    name: "Раф",
    category: "Кофе",
    description: "Нежнейший сливочно-кофейный напиток на основе эспрессо, взбитого со сливками и ванильным сахаром",
    price: 270,
    weight: "300 г",
    badge: "Нежный",
    image: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 44,
    name: "Латте",
    category: "Кофе",
    description: "Мягкий кофейный напиток с большим количеством вспененного молока и деликатной пенкой",
    price: 270,
    weight: "250 г",
    badge: "Популярное",
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 45,
    name: "Латте малина",
    category: "Кофе",
    description: "Бархатистый латте с яркими нотками спелой лесной малины и ароматной молочной пенкой",
    price: 290,
    weight: "300 г",
    badge: "Авторский",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 46,
    name: "Латте яблочный пирог",
    category: "Кофе",
    description: "Уютный согревающий латте с ароматом запеченного домашнего яблочного пирога и пряной корицы",
    price: 290,
    weight: "300 г",
    badge: "Сезонный",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 47,
    name: "Латте слив / кокос",
    category: "Кофе",
    description: "Экзотический мягкий латте с кокосовым вкусом и нежной сливочной текстурой",
    price: 290,
    weight: "300 г",
    image: "https://images.unsplash.com/photo-1529892485617-25f63cd7b1e9?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 48,
    name: "Кофе + десерт",
    category: "Кофе",
    description: "Специальный выгодный сет: чашка нежного капучино и сливочный чизкейк на выбор",
    price: 470,
    weight: "300 г",
    badge: "Сет дня",
    image: "/images/coffee-cappuccino.jpg",
  },
  {
    id: 49,
    name: "Сиропы в ассортименте",
    category: "Кофе",
    description: "Яблочный пирог, соленая карамель, корица, имбирный пряник, карамель, шоколадное печенье, попкорн, миндаль, кокос, малина",
    price: 60,
    badge: "Топпинг",
    image: "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=88",
  },
  // Коктейли и Овершейки
  {
    id: 38,
    name: "Овершейк «Змейка»",
    category: "Коктейли и Овершейки",
    description: "Праздничный милкшейк с шапкой взбитых сливок, мармеладными змейками, нежным маршмеллоу и сладкой посыпкой",
    price: 450,
    weight: "400 г",
    badge: "Хит",
    image: "/images/overshakes.jpg",
  },
  {
    id: 39,
    name: "Овершейк «Радужный»",
    category: "Коктейли и Овершейки",
    description: "Яркий овершейк с взбитыми сливками, разноцветными драже, маршмеллоу, мармеладом и сладким декором",
    price: 490,
    weight: "450 г",
    badge: "Праздник",
    image: "/images/overshakes.jpg",
  },
  {
    id: 40,
    name: "Молочный коктейль в ассортименте",
    category: "Коктейли и Овершейки",
    description: "На натуральном пломбире: ванильный, клубничный, малиновый, кокосовый, миндальный, дыня, карамель, банан, бабл гам, арбуз, шоколад",
    price: 290,
    weight: "300 г",
    badge: "Любимое",
    image: "/images/overshakes.jpg",
  },

  // Классический чай
  {
    id: 33,
    name: "Черный / зеленый / улун",
    category: "Классический чай",
    description: "Крупнолистовой чай в стеклянном чайнике на выбор: насыщенный черный, нежный зеленый или молочный улун",
    price: 320,
    weight: "600 мл",
    badge: "Классика",
    image: "/images/tea-classic.jpg",
  },
  {
    id: 34,
    name: "Гречишный чай",
    category: "Классический чай",
    description: "Натуральный гречишный чай Ку Цяо с мягким ароматом свежего овсяного печенья и сдобной выпечки",
    price: 350,
    weight: "600 мл",
    badge: "Популярное",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 35,
    name: "Черный «Брызги шампанского»",
    category: "Классический чай",
    description: "Премиальный купаж черного чая с лепестками василька, ягодами клубники и легким ароматом игристого",
    price: 320,
    weight: "600 мл",
    badge: "Хит",
    image: "/images/tea-classic.jpg",
  },
  {
    id: 36,
    name: "Черный / зеленый с мятой",
    category: "Классический чай",
    description: "Освежающий листовой черный или зеленый чай с листьями отборной душистой мяты",
    price: 350,
    weight: "600 мл",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 37,
    name: "Травяной сбор",
    category: "Классический чай",
    description: "Успокаивающий купаж полезных трав: чабрец, ромашка, мята, душица и цветы липы",
    price: 350,
    weight: "600 мл",
    badge: "Без кофеина",
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=1000&q=88",
  },

  // Авторский чай
  {
    id: 28,
    name: "Облепиха-апельсин",
    category: "Авторский чай",
    description: "Яркий витаминный чай с алтайской облепихой, дольками свежего апельсина и легкими цитрусовыми нотками",
    price: 170,
    badge: "Хит",
    image: "/images/tea-seabuckthorn.jpg",
    sizes: [
      { label: "250 мл", price: 170 },
      { label: "600 мл", price: 370 },
    ],
  },
  {
    id: 29,
    name: "Облепиха-груша",
    category: "Авторский чай",
    description: "Согревающий натуральный чай с ягодами облепихи, сладкой десертной грушей и пряностями",
    price: 170,
    badge: "Выбор гостей",
    image: "/images/tea-seabuckthorn.jpg",
    sizes: [
      { label: "250 мл", price: 170 },
      { label: "600 мл", price: 370 },
    ],
  },
  {
    id: 30,
    name: "Облепиха-смородина",
    category: "Авторский чай",
    description: "Насыщенный чай с облепихой и черной смородиной, дарящий глубокий рубиново-золотой цвет и ягодный аромат",
    price: 170,
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "250 мл", price: 170 },
      { label: "600 мл", price: 370 },
    ],
  },
  {
    id: 31,
    name: "Малина-облепиха",
    category: "Авторский чай",
    description: "Нежное сочетание сладкой спелой малины и целебной облепихи для уюта и тепла в любой день",
    price: 170,
    badge: "Уютный",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "250 мл", price: 170 },
      { label: "600 мл", price: 370 },
    ],
  },
  {
    id: 32,
    name: "Лесные ягоды",
    category: "Авторский чай",
    description: "Ароматный сбор спелых лесных ягод: черника, брусника, клюква и малина с душистыми травами",
    price: 170,
    badge: "Ароматный",
    image: "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "250 мл", price: 170 },
      { label: "600 мл", price: 370 },
    ],
  },

  // Горячее
  {
    id: 18,
    name: "Стейк из лосося на овощной подушке",
    category: "Горячее",
    description: "Нежный стейк из лосося (на гриле или на пару) на подушке из цукини с гранатовым соусом наршараб и лимоном",
    price: 1370,
    weight: "200/30/10 г",
    badge: "Шеф рекомендует",
    image: "/images/salmon-steak.jpg",
  },
  {
    id: 19,
    name: "Цыпленок по-тирольски",
    category: "Горячее",
    description: "Сочный цыпленок с хрустящей аппетитной корочкой, запеченный по альпийскому рецепту с фирменным соусом",
    price: 750,
    weight: "400/30/30 г",
    badge: "Хит",
    image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 20,
    name: "Оджахури со свининой",
    category: "Горячее",
    description: "Традиционное сытное блюдо: обжаренная свинина, дольки молодого картофеля, томаты, лук, чеснок и зелень",
    price: 750,
    weight: "450 г",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 21,
    name: "Оджахури с курицей",
    category: "Горячее",
    description: "Нежное куриное филе, запеченное с румяным картофелем, спелыми томатами, чесноком и свежей зеленью",
    price: 750,
    weight: "450 г",
    image: "https://images.unsplash.com/photo-1532550907401-a500c9a57435?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 22,
    name: "Скоблянка с говядиной",
    category: "Горячее",
    description: "Тонкие ломтики говядины, обжаренные с лесными грибами, картофелем и луком в нежном соусе",
    price: 820,
    weight: "400 г",
    badge: "Сытно",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 23,
    name: "Говядина в кисло-сладком соусе с овощами",
    category: "Горячее",
    description: "Сочная говядина с хрустящим болгарским перцем, морковью и луком в пряном кисло-сладком соусе",
    price: 820,
    weight: "400 г",
    image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 24,
    name: "Язык запеченный с картофелем",
    category: "Горячее",
    description: "Нежный деликатесный говяжий язык, запеченный под золотистой сырной корочкой с картофелем",
    price: 790,
    weight: "350 г",
    badge: "Деликатес",
    image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 25,
    name: "Рыбка запеченная с картофелем",
    category: "Горячее",
    description: "Филе белой рыбы, томленое в духовой печи с тонкими дольками картофеля, луком и травами",
    price: 700,
    weight: "350 г",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 26,
    name: "Судак Орли",
    category: "Горячее",
    description: "Филе судака в пышном золотистом пивном кляре, подается с соусом тар-тар и свежим лимоном",
    price: 740,
    weight: "350 г",
    badge: "Классика",
    image: "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 27,
    name: "Соусы в ассортименте",
    category: "Горячее",
    description: "Кетчуп, барбекю, кисло-сладкий, чесночный, наршараб, домашняя сметана на выбор",
    price: 65,
    weight: "30 г",
    image: "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=1000&q=88",
  },

  // Паста
  {
    id: 13,
    name: "Карбонара",
    category: "Паста",
    description: "Классическая паста с обжаренным беконом, нежным сливочным соусом, тертым пармезаном и микрозеленью",
    price: 590,
    weight: "350 г",
    badge: "Хит",
    image: "/images/pasta-carbonara.jpg",
  },
  {
    id: 14,
    name: "Паста с курицей и грибами",
    category: "Паста",
    description: "Нежное филе цыпленка, обжаренные шампиньоны, сливочный соус и ароматные итальянские травы",
    price: 580,
    weight: "350 г",
    badge: "Любимое",
    image: "https://images.unsplash.com/photo-1621996346565-e3d5d6281691?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 15,
    name: "Паста с лангустинами (с черными спагетти)",
    category: "Паста",
    description: "Эффектные черные спагетти с чернилами каракатицы, сочные лангустины, черри и пикантный соус",
    price: 880,
    weight: "310 г",
    badge: "Премиум",
    image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 16,
    name: "Паста с кальмарами (с черными спагетти)",
    category: "Паста",
    description: "Черные спагетти с нежным тихоокеанским кальмаром, чесночными нотками и сливочно-томатным соусом",
    price: 730,
    weight: "350 г",
    badge: "Выбор шефа",
    image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 17,
    name: "Паста с говядиной",
    category: "Паста",
    description: "Томленая сочная говядина в насыщенном мясном соусе с прованскими травами и выдержанным пармезаном",
    price: 870,
    weight: "350 г",
    badge: "Сытно",
    image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb?auto=format&fit=crop&w=1000&q=88",
  },

  // Лимонады
  {
    id: 1,
    name: "Манго-маракуйя",
    category: "Лимонады",
    description: "Спелое тропическое манго, сочная маракуйя, газированная основа и свежая мята",
    price: 280,
    badge: "Хит",
    image: "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "300 мл", price: 280 },
      { label: "500 мл", price: 430 },
    ],
  },
  {
    id: 2,
    name: "Ягодный",
    category: "Лимонады",
    description: "Микс лесных ягод, малина, черника, легкая цитрусовая кислинка и дробленый лед",
    price: 250,
    badge: "Популярное",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "300 мл", price: 250 },
      { label: "500 мл", price: 380 },
    ],
  },
  {
    id: 3,
    name: "Облепиха-апельсин",
    category: "Лимонады",
    description: "Натуральная облепиха, свежевыжатый сок апельсина, тростниковый сахар и кубики льда",
    price: 250,
    image: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "300 мл", price: 250 },
      { label: "500 мл", price: 380 },
    ],
  },
  {
    id: 4,
    name: "Облепиха-груша",
    category: "Лимонады",
    description: "Сладкая десертная груша в гармоничном сочетании с яркой алтайской облепихой",
    price: 250,
    image: "https://images.unsplash.com/photo-1595981267035-7b04ca84a82d?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "300 мл", price: 250 },
      { label: "500 мл", price: 380 },
    ],
  },
  {
    id: 5,
    name: "Мерцающий",
    category: "Лимонады",
    description: "Волшебный мерцающий лимонад лазурного цвета с цитрусовым вкусом, долькой лимона и мятой",
    price: 200,
    badge: "Фирменный",
    image: "/images/lemonade-shimmering.jpg",
    sizes: [
      { label: "300 мл", price: 200 },
    ],
  },
  {
    id: 6,
    name: "Мохито",
    category: "Лимонады",
    description: "Освежающий классический микс: сочный лайм, мята, тростниковый сироп и газированная вода",
    price: 290,
    badge: "Классика",
    image: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1000&q=88",
    sizes: [
      { label: "300 мл", price: 290 },
      { label: "500 мл", price: 440 },
    ],
  },

  // Десерты
  {
    id: 7,
    name: "Чизкейк в ассортименте",
    category: "Десерты",
    description: "Нежнейший сливочный чизкейк с бархатистой текстурой (классический, шоколадный или ягодный)",
    price: 270,
    weight: "100 г",
    badge: "Хит",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 8,
    name: "Легендарный штрудель классический с фруктами и орехами",
    category: "Десерты",
    description: "Тонкое хрустящее тесто, сочная фруктовая начинка с орехами и корицей. Подается с шариком мороженого",
    price: 420,
    weight: "200 г",
    badge: "Легендарный",
    image: "/images/strudel-classic.jpg",
  },
  {
    id: 9,
    name: "Легендарный штрудель с грушей и орехами",
    category: "Десерты",
    description: "Ароматный штрудель со спелой грушей, грецкими орехами и золотистой корочкой. Подается с мороженым",
    price: 420,
    weight: "200 г",
    badge: "Выбор гостей",
    image: "/images/strudel-classic.jpg",
  },
  {
    id: 10,
    name: "Венские вафли с мороженым",
    category: "Десерты",
    description: "Свежеиспеченные пышные венские вафли с хрустящей корочкой и шариком сливочного пломбира",
    price: 270,
    weight: "150 г",
    image: "https://images.unsplash.com/photo-1562376552-0d160a2f238d?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 11,
    name: "Венские вафли с банановым мороженым и шоколадным топингом",
    category: "Десерты",
    description: "Золотистые теплые вафли, нежное банановое мороженое и теплый шоколадный топинг",
    price: 290,
    weight: "180 г",
    badge: "Сладко",
    image: "https://images.unsplash.com/photo-1504754524776-8f4f37790ca0?auto=format&fit=crop&w=1000&q=88",
  },
  {
    id: 12,
    name: "Венские вафли с клубничным мороженым и топингом",
    category: "Десерты",
    description: "Ароматные венские вафли, яркое клубничное мороженое и натуральный ягодный топинг",
    price: 290,
    weight: "180 г",
    image: "https://images.unsplash.com/photo-1484723091739-30a097e8f929?auto=format&fit=crop&w=1000&q=88",
  },
];

// Временно скрыты категории до запуска полного меню через 1–1.5 месяца:
// const fullCategories: Category[] = ["Все", "Пицца", "Холодные роллы", "Запечённые", "Темпурные роллы", "Хосомаки", "Сеты", "Закуски", "Салаты", "Супы", "Горячее", "Паста", "Кофе", "Коктейли и Овершейки", "Авторский чай", "Классический чай", "Лимонады", "Десерты"];
const categories: Category[] = ["Все", "Пицца", "Холодные роллы", "Запечённые", "Темпурные роллы", "Хосомаки", "Сеты", "Горячие закуски"];
const activeCategorySet = new Set<Category>(["Пицца", "Холодные роллы", "Запечённые", "Темпурные роллы", "Хосомаки", "Сеты", "Горячие закуски"]);

function Icon({ name, size = 20 }: { name: "cart" | "arrow" | "close" | "minus" | "plus" | "check" | "phone" | "pin" | "scooter" | "gift"; size?: number }) {
  const paths = {
    cart: <><circle cx="9" cy="20" r="1"/><circle cx="19" cy="20" r="1"/><path d="M3 4h2l2.5 11h11l2-7H7"/></>,
    arrow: <><path d="M5 12h14"/><path d="m15 8 4 4-4 4"/></>,
    close: <><path d="m6 6 12 12"/><path d="m18 6-12 12"/></>,
    minus: <path d="M5 12h14"/>,
    plus: <><path d="M5 12h14"/><path d="M12 5v14"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.69 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.33 1.84.56 2.8.69A2 2 0 0 1 22 16.9Z"/>,
    pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
    scooter: <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 18h6.5l2.2-6H12l-1.7-4H7"/><path d="M15 8h3l2 4"/><path d="M4 12h5"/></>,
    gift: <><rect x="3" y="8" width="18" height="13" rx="1"/><path d="M12 8v13M3 12h18"/><path d="M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h3.5A2.5 2.5 0 1 0 13 5.5V8Z"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

export default function Site() {
  const [menuProducts, setMenuProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem("7vkysov_custom_menu");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return products;
  });
  const [customCategories, setCustomCategories] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("7vkysov_custom_categories");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return DEFAULT_ACTIVE_CATEGORIES;
  });
  const [category, setCategory] = useState<Category>("Все");
  const [orderStatus, setOrderStatus] = useState(() => {
    const h = new Date().getHours();
    const within = h >= 11 && h < 22;
    return {
      acceptingOrders: within,
      shiftOpen: true,
      withinHours: within,
      workHours: "11:00–22:00",
      reason: within ? null : ("closed_hours" as string | null),
    };
  });

  useEffect(() => {
    let active = true;
    const checkStatus = () => {
      fetch(asset("/api/shifts.php?public=1"), { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d) => {
          if (!active || !d?.ok) return;
          setOrderStatus({
            acceptingOrders: Boolean(d.acceptingOrders),
            shiftOpen: Boolean(d.shiftOpen),
            withinHours: Boolean(d.withinHours),
            workHours: d.workHours || "11:00–22:00",
            reason: d.reason || null,
          });
        })
        .catch(() => {
          const h = new Date().getHours();
          const within = h >= 11 && h < 22;
          if (!active) return;
          setOrderStatus((prev) => ({
            ...prev,
            acceptingOrders: within,
            withinHours: within,
            reason: within ? null : "closed_hours",
          }));
        });
    };
    checkStatus();
    const timer = window.setInterval(checkStatus, 60000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>(() => {
    const initial: Record<number, string> = {};
    products.forEach((p) => {
      if (p.sizes && p.sizes.length > 0) {
        initial[p.id] = p.sizes[0].label;
      }
    });
    return initial;
  });

  useEffect(() => {
    let active = true;
    fetch(asset("/api/menu.php"), { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data?.ok) return;
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCustomCategories(data.categories.filter((c: string) => c && c !== "Соусы"));
        }
        if (!Array.isArray(data.products) || data.products.length === 0) return;
        setMenuProducts(data.products);
        setSelectedSizes((prev) => {
          const next = { ...prev };
          data.products.forEach((p: Product) => {
            if (p.sizes && p.sizes.length > 0 && !next[p.id]) {
              next[p.id] = p.sizes[0].label;
            }
          });
          return next;
        });
      })
      .catch(() => {
        // use fallback menu
      });
    return () => {
      active = false;
    };
  }, []);

  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [ordered, setOrdered] = useState(false);
  const [payment, setPayment] = useState("cash");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountType: "percent" | "fixed";
    discountValue: number;
    firstOrderOnly: boolean;
    minOrder: number;
  } | null>(null);
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [legalDoc, setLegalDoc] = useState<"privacy" | "offer" | null>(null);
  const [cookieAccepted, setCookieAccepted] = useState(() => {
    try {
      return localStorage.getItem("7vkysov_cookie_ok") === "1";
    } catch {
      return true;
    }
  });

  const acceptCookies = () => {
    setCookieAccepted(true);
    try {
      localStorage.setItem("7vkysov_cookie_ok", "1");
    } catch {
      // ignore storage errors
    }
  };

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError("Введите промокод");
      return;
    }
    setPromoLoading(true);
    setPromoError("");
    try {
      const resp = await fetch(asset("/api/promocodes.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "validate", code, subtotal, phone: customerPhone.trim() }),
      });
      const data = await resp.json();
      if (resp.ok && data?.ok && data.promo) {
        setAppliedPromo({
          code: data.promo.code,
          discountType: data.promo.discountType,
          discountValue: data.promo.discountValue,
          firstOrderOnly: Boolean(data.promo.firstOrderOnly),
          minOrder: Number(data.promo.minOrder || 0),
        });
        setPromoInput(data.promo.code);
        setPromoError("");
      } else {
        setAppliedPromo(null);
        setPromoError(data?.error || "Промокод не найден или неактивен");
      }
    } catch {
      if (code === "FIRST10") {
        setAppliedPromo({ code: "FIRST10", discountType: "percent", discountValue: 10, firstOrderOnly: true, minOrder: 0 });
        setPromoError("");
      } else {
        setAppliedPromo(null);
        setPromoError("Промокод не найден");
      }
    } finally {
      setPromoLoading(false);
    }
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0 || submitting) return;
    setOrderError("");
    if (!orderStatus.acceptingOrders) {
      setOrderError(`Сейчас заказы не принимаются. Приём заказов ежедневно с ${orderStatus.workHours}.`);
      return;
    }

    setSubmitting(true);

    const paymentTitles: Record<string, string> = {
      card: "Картой онлайн",
      sbp: "СБП (по QR-коду)",
      cash: "При получении (наличные или карта)",
    };

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");

    const newOrder: RealOrder = {
      id: `№${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: customerName.trim() || "Гость",
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim() || "В кафе / Самовывоз",
      paymentMethod: paymentTitles[payment] || payment,
      items: cartItems.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        sizeLabel: item.sizeLabel,
        price: item.price,
        quantity: item.quantity,
        itemTotal: item.itemTotal,
        image: item.product.image,
      })),
      subtotal,
      delivery,
      total,
      promoCode: appliedPromo?.code || "",
      discount,
      createdAt: now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
      createdDate: `${yyyy}-${mm}-${dd}`,
      timestamp: Date.now(),
      status: "new",
    };

    try {
      const resp = await fetch(asset("/api/orders.php"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newOrder),
      });
      const data = await resp.json().catch(() => null);
      if (!resp.ok) {
        if (resp.status === 403 || data?.code === "ORDERS_CLOSED" || data?.code === "SHIFT_CLOSED") {
          setOrderStatus((prev) => ({ ...prev, acceptingOrders: false }));
        }
        setOrderError(data?.error || "Не удалось оформить заказ. Попробуйте ещё раз.");
        setSubmitting(false);
        return;
      }
      if (data?.order?.id) {
        newOrder.id = data.order.id;
      }
    } catch (err) {
      console.warn("API unavailable, using local fallback:", err);
    }

    try {
      const existing = JSON.parse(localStorage.getItem("7vkysov_real_orders") || "[]");
      localStorage.setItem("7vkysov_real_orders", JSON.stringify([newOrder, ...existing]));
      window.dispatchEvent(new Event("storage"));
    } catch (err) {
      console.error("Failed to save real order locally:", err);
    }

    setSubmitting(false);
    setOrdered(true);
  };

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    }), { threshold: .12 });
    document.querySelectorAll(".reveal").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [category]);

  const menuCategories = useMemo<Category[]>(() => ["Все", ...customCategories], [customCategories]);
  const activeCatSet = useMemo(() => new Set<string>(customCategories), [customCategories]);

  const activeProducts = useMemo(
    () => menuProducts.filter((p) => !p.hidden && activeCatSet.has(p.category)),
    [menuProducts, activeCatSet]
  );
  const sauceProducts = useMemo(
    () => menuProducts.filter((p) => !p.hidden && p.category === "Соусы"),
    [menuProducts]
  );
  const visible = category === "Все" ? activeProducts : activeProducts.filter((p) => p.category === category);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .map(([key, quantity]) => {
        const [idStr, sizeLabel] = key.split(":");
        const product = menuProducts.find((p) => p.id === Number(idStr));
        if (!product) return null;
        const sizeOption = product.sizes?.find((s) => s.label === sizeLabel);
        const price = sizeOption ? sizeOption.price : product.price;
        const displaySubtext = sizeOption ? sizeOption.label : product.weight;
        return {
          key,
          product,
          sizeLabel: displaySubtext,
          price,
          quantity,
          itemTotal: price * quantity,
        };
      })
      .filter(Boolean) as {
        key: string;
        product: Product;
        sizeLabel?: string;
        price: number;
        quantity: number;
        itemTotal: number;
      }[];
  }, [cart, menuProducts]);

  const count = useMemo(() => cartItems.reduce((sum, item) => sum + item.quantity, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.itemTotal, 0), [cartItems]);
  const discount = useMemo(() => {
    if (!appliedPromo || subtotal <= 0) return 0;
    if (appliedPromo.minOrder > 0 && subtotal < appliedPromo.minOrder) return 0;
    return appliedPromo.discountType === "fixed"
      ? Math.min(subtotal, appliedPromo.discountValue)
      : Math.round((subtotal * Math.min(100, appliedPromo.discountValue)) / 100);
  }, [appliedPromo, subtotal]);
  const isTestOnly = cartItems.length > 0 && cartItems.every((item) => item.product.id === 999);
  const delivery = !isTestOnly && subtotal > 0 && subtotal < 1500 ? 249 : 0;
  const total = Math.max(0, subtotal - discount) + delivery;

  const changeCart = (key: string, amount: number) => {
    setCart((current) => {
      const next = { ...current, [key]: (current[key] ?? 0) + amount };
      if (next[key] <= 0) delete next[key];
      return next;
    });
  };

  return (
    <div className="site-shell">
      <header className="topbar">
        <a className="brand" href="#top">
          <img src={asset("/images/logo.webp")} alt="Кафе 7 вкусов" className="brand-logo-img" />
          <div className="brand-info">
            <b>7 вкусов</b>
            <small>уют · вкус · настроение</small>
          </div>
        </a>
        <nav>
          <a href="#menu">Меню</a>
          <a href="#about">О нас</a>
          <a href="#contacts">Контакты</a>
        </nav>
        <div className="topbar-actions">
          <a href="#contacts" className="topbar-badge topbar-badge-address">
            <Icon name="pin" size={14} />
            <span>ул. Ленина, 38</span>
          </a>
          <a href="tel:+79033116009" className="topbar-badge topbar-badge-phone">
            <Icon name="phone" size={14} />
            <span>8 903 311-60-09</span>
          </a>
          <button className="cart-button" onClick={() => setCartOpen(true)} aria-label="Корзина">
            <Icon name="cart" size={17} />
            <span>Корзина</span>
            {count > 0 && <b>{count}</b>}
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <img src={asset("/images/restaurant-table-hero.webp")} alt="Доставка пиццы и роллов Семь вкусов" />
          <div className="hero-shade" />

          {/* Symmetrical parallel dishes */}
          <div className="hero-dish hero-dish-left hero-dish-rolls" aria-hidden="true">
            <img src={asset("/images/hero-rolls-plate.png")} alt="Сет свежих роллов" fetchPriority="high" />
          </div>
          <div className="hero-dish hero-dish-right" aria-hidden="true">
            <img src={asset("/images/hero-pizza-board.png")} alt="Пицца Пепперони" fetchPriority="high" />
          </div>

          <div className="hero-copy">
            <h1>
              Доставка пиццы и роллов<br />
              <em>к вашему столу</em>
            </h1>
            <p>Горячая пицца из печи и свежие роллы с быстрой доставкой по Белорецку.</p>
            <div className="hero-actions">
              <a className="primary" href="#menu">
                Заказать доставку
                <Icon name="arrow" size={18} />
              </a>
              <a className="text-link" href="tel:+79033116009">
                <Icon name="phone" size={20} />
                Позвонить: 8 903 311-60-09
              </a>
            </div>
            <div className="mobile-hero-facts" aria-label="Условия доставки">
              <span><Icon name="scooter" size={25} /> Доставка — <b>249 ₽</b></span>
              <span><Icon name="gift" size={25} /> Бесплатно от <b>1 500 ₽</b></span>
            </div>
          </div>
          <div className="hero-meta">
            <span><b>5.0</b> оценка гостей</span>
            <span><b>249 ₽</b> доставка по городу</span>
            <span><b>от 30 мин</b> приготовление и доставка</span>
            <span><b>11:00–22:00</b> приём заказов</span>
          </div>
        </section>

        <section className="menu" id="menu">
          {!orderStatus.acceptingOrders && (
            <div className="closed-orders-banner" role="status">
              <strong>Сейчас заказы не принимаются</strong>
              <span>
                {orderStatus.reason === "shift_closed"
                  ? `Смена закрыта. Приём заказов ежедневно с ${orderStatus.workHours}.`
                  : `Приём заказов ежедневно с ${orderStatus.workHours}.`}
              </span>
            </div>
          )}

          <div className="section-head reveal" style={{ justifyContent: "center", textAlign: "center", marginBottom: "30px" }}>
            <div>
              <h2 style={{ textAlign: "center" }}>
                Что будете<br />
                <em>сегодня?</em>
              </h2>
            </div>
          </div>

          <div className="filters" style={{ justifyContent: "center" }}>
            {menuCategories.map((item) => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="product-grid">
            {visible.map((product, index) => {
              const hasSizes = (product.sizes?.length ?? 0) > 1;
              const activeSize = selectedSizes[product.id] || product.sizes?.[0]?.label;
              const sizeOption = product.sizes?.find((s) => s.label === activeSize);
              const currentPrice = sizeOption ? sizeOption.price : product.price;
              const itemKey = hasSizes ? `${product.id}:${activeSize}` : `${product.id}`;
              const inCartQty = cart[itemKey] ?? 0;

              return (
                <article className="product-card reveal" key={product.id}>
                  <div className="product-image">
                    <img
                      src={asset(product.image)}
                      alt={product.name}
                      loading={index >= 3 ? "lazy" : "eager"}
                      decoding="async"
                    />
                    {product.badge && <span>{product.badge}</span>}
                  </div>
                  <div className="product-info">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <small>{product.category}</small>
                      {product.weight && (
                        <small style={{ color: "#71807b", fontWeight: 700 }}>{product.weight}</small>
                      )}
                    </div>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    {product.nutrition && (
                      <div className="nutrition-line">
                        На 100 г: {product.nutrition.kcal} ккал · Б {product.nutrition.protein} г · Ж {product.nutrition.fat} г · У {product.nutrition.carbs} г
                      </div>
                    )}

                    {hasSizes && product.sizes && (
                      <div className="size-selector">
                        {product.sizes.map((s) => (
                          <button
                            key={s.label}
                            type="button"
                            className={activeSize === s.label ? "active" : ""}
                            onClick={() => setSelectedSizes((prev) => ({ ...prev, [product.id]: s.label }))}
                          >
                            {s.label} · {s.price} ₽
                          </button>
                        ))}
                      </div>
                    )}

                    <div>
                      <strong>
                        {currentPrice} ₽
                        {product.weight && !hasSizes && (
                          <small style={{ fontSize: "12px", fontWeight: "normal", color: "#71807b", marginLeft: "4px" }}>
                            / {product.weight}
                          </small>
                        )}
                      </strong>

                      {inCartQty > 0 ? (
                        <div className="stepper">
                          <button onClick={() => changeCart(itemKey, -1)} aria-label="Уменьшить">
                            <Icon name="minus" size={16} />
                          </button>
                          <span>{inCartQty}</span>
                          <button onClick={() => changeCart(itemKey, 1)} aria-label="Увеличить">
                            <Icon name="plus" size={16} />
                          </button>
                        </div>
                      ) : (
                        <button className="add" onClick={() => changeCart(itemKey, 1)}>
                          В корзину <Icon name="plus" size={17} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="sauces-block reveal">
            <div className="sauces-head">
              <h3>Соусы к вашему заказу</h3>
              <span>Дополнительно к пицце и роллам</span>
            </div>
            <div className="sauces-grid">
              {sauceProducts.map((sauce) => {
                const itemKey = `${sauce.id}`;
                const inCartQty = cart[itemKey] ?? 0;

                return (
                  <article className="sauce-card" key={sauce.id}>
                    <div className="sauce-image">
                      <img src={asset(sauce.image)} alt={sauce.name} loading="lazy" decoding="async" />
                    </div>
                    <div className="sauce-info">
                      <h4>{sauce.name}</h4>
                      {sauce.nutrition && (
                        <div className="sauce-nutrition">
                          {sauce.weight} · {sauce.nutrition.kcal} ккал (Б {sauce.nutrition.protein} / Ж {sauce.nutrition.fat} / У {sauce.nutrition.carbs})
                        </div>
                      )}
                      <div className="sauce-footer">
                        <strong>{sauce.price} ₽</strong>
                        {inCartQty > 0 ? (
                          <div className="stepper sauce-stepper">
                            <button onClick={() => changeCart(itemKey, -1)} aria-label="Уменьшить">
                              <Icon name="minus" size={14} />
                            </button>
                            <span>{inCartQty}</span>
                            <button onClick={() => changeCart(itemKey, 1)} aria-label="Увеличить">
                              <Icon name="plus" size={14} />
                            </button>
                          </div>
                        ) : (
                          <button className="sauce-add" onClick={() => changeCart(itemKey, 1)} aria-label={`Добавить ${sauce.name}`}>
                            <Icon name="plus" size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="story" id="about">
          <div className="story-copy reveal">
            <h2>
              Горячая пицца и роллы<br />
              <em>с доставкой на дом</em>
            </h2>
            <p>Готовим из свежих продуктов сразу после вашего заказа на ул. Ленина, 38 в Белорецке. Привезём горячую пиццу и нежные роллы прямо к вашему столу.</p>
            <a href="tel:+79033116009">
              Заказать по телефону
            </a>
          </div>
          <div className="photo-stack reveal">
            <figure>
              <img src={asset("/images/pizza-pepperoni.webp")} alt="Пицца Пепперони" loading="lazy" decoding="async" />
            </figure>
            <figure>
              <img src={asset("/images/hero-rolls.webp")} alt="Сет свежих роллов" loading="lazy" decoding="async" />
            </figure>
          </div>
        </section>

        <section className="gallery-section" aria-labelledby="gallery-title">
          <div className="gallery-heading reveal">
            <div>
              <h2 id="gallery-title">
                Увидеть. Почувствовать.<br />
                <em>Попробовать.</em>
              </h2>
            </div>
            <p>Горячая пицца прямо из печи, свежие роллы и большие сеты для доставки домой или в офис.</p>
          </div>
          <div className="gallery-window reveal">
            <div className="gallery-track">
              {[
                ["/images/pizza-pepperoni.webp", "Пепперони", "01"],
                ["/images/hero-rolls.webp", "Сет 7 вкусов", "02"],
                ["/images/pizza-margarita.webp", "Маргарита", "03"],
                ["/images/roll-philadelphia.webp", "Филадельфия", "04"],
                ["/images/pizza-meat.webp", "Мясное ассорти", "05"],
                ["/images/roll-baked.webp", "Запечённые роллы", "06"],
              ].map(([image, title, number], index) => (
                <figure className={`gallery-card gallery-card-${index + 1}`} key={title}>
                  <img src={asset(image)} alt={title} decoding="async" />
                  <figcaption>
                    <span>{number}</span>
                    <b>{title}</b>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
          <div className="gallery-ticker" aria-hidden="true">
            <div className="gallery-ticker-track">
              {[
                { text: "Горячая пицца" },
                { text: "Свежие роллы" },
                { text: "Доставка 249 ₽" },
                { text: "Бесплатно от 1 500 ₽" },
                { text: "Фирменные сеты" },
                { text: "Двойная моцарелла" },
                { text: "Запечённые роллы" },
                { text: "Карта и СБП" },
                { text: "Горячая пицца" },
                { text: "Свежие роллы" },
                { text: "Доставка 249 ₽" },
                { text: "Бесплатно от 1 500 ₽" },
                { text: "Фирменные сеты" },
                { text: "Двойная моцарелла" },
                { text: "Запечённые роллы" },
                { text: "Карта и СБП" },
              ].map((item, index) => (
                <div className="ticker-pill" key={`${item.text}-${index}`}>
                  <span className="ticker-dot" />
                  <span className="ticker-text">{item.text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="reasons">
          <div className="reasons-intro reveal">
            <h2>
              Быстрая доставка<br />
              <em>по Белорецку</em>
            </h2>
          </div>
          <div className="reason-list">
            {[
              ["01", "Горячая пицца из печи", "Тонкое тесто, тягучая моцарелла и щедрая начинка — привозим в термосумках, чтобы пицца оставалась горячей."],
              ["02", "Свежие роллы и сеты", "Классические, запечённые и темпура роллы готовим из-под ножа сразу после оформления вашего заказа."],
              ["03", "Доставка 249 ₽ (бесплатно от 1 500 ₽)", "Время приготовления и доставки — от 30 минут (справочно). Приём заказов ежедневно с 11:00 до 22:00. Оплата картой, через СБП или наличными."],
            ].map(([number, title, text], index) => (
              <article className="reason reveal" style={{ transitionDelay: `${index * 90}ms` }} key={number}>
                <span>{number}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="reviews">
          <div className="reviews-score reveal">
            <span>5.0</span>
            <div>
              <b>★★★★★</b>
              <small>средняя оценка гостей</small>
            </div>
          </div>
          <blockquote className="reveal">
            <p>«Заказали пиццу «Пепперони Лайт» и «Сытная классика» на ужин всей семьёй — привезли горячими, тесто тонкое и хрустящее, а начинки и сыра не пожалели. Теперь заказываем только здесь!».</p>
            <footer>
              <b>Светлана</b>
              <span>Ноябрь 2026</span>
            </footer>
          </blockquote>
          <div className="review-note reveal">
            <span>Более 500 отзывов</span>
            <p>Спасибо, что выбираете «7 вкусов» для семейных праздников и тёплых моментов.</p>
          </div>
        </section>

        <section
          className="delivery reveal"
          style={{
            backgroundImage: `linear-gradient(90deg,rgba(9,36,28,.88),rgba(9,36,28,.25)), url(${asset('/images/editorial-menu-table.webp')})`,
          }}
        >
          <span>Доставка пиццы и роллов</span>
          <h2>Горячая пицца и свежие роллы — к вашему столу</h2>
          <p>Время приготовления и доставки — от 30 минут (справочно). Доставка 249 ₽, бесплатно от 1 500 ₽. Приём заказов с 11:00 до 22:00.</p>
          <button onClick={() => document.querySelector("#menu")?.scrollIntoView({ behavior: "smooth" })}>
            Собрать заказ
          </button>
        </section>
      </main>

      <footer id="contacts">
        <div>
          <a className="footer-brand" href="#top" style={{ display: "flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
            <img src={asset("/images/logo.webp")} alt="7 вкусов" style={{ width: "46px", height: "46px", borderRadius: "50%", background: "white", padding: "2px" }} />
            <span>7 вкусов</span>
          </a>
          <p>Доставка пиццы и роллов в Белорецке</p>
          <span style={{ display: "block", marginTop: "10px", lineHeight: "1.7", color: "rgba(255,255,255,.7)" }}>
            Горячая пицца (20, 30, 35 см)<br />
            Свежие роллы и сеты<br />
            Доставка по городу — 249 ₽ (бесплатно от 1 500 ₽)
          </span>
        </div>
        <div>
          <small>Приём заказов и доставка</small>
          <a href="tel:+79033116009">8 903 311-60-09</a>
          <span>Приём заказов ежедневно с 11:00 до 22:00</span>
          <span style={{ display: "block", marginTop: "4px", fontSize: "12px", opacity: 0.78 }}>
            Время приготовления и доставки — от 30 мин (справочно)
          </span>
        </div>
        <div>
          <small>Наш адрес и документы</small>
          <b><Icon name="pin" size={17} /> ул. Ленина, 38, Белорецк</b>
          <span>Республика Башкортостан</span>
          <div className="footer-legal-links">
            <button type="button" onClick={() => setLegalDoc("privacy")}>
              Политика конфиденциальности
            </button>
            <button type="button" onClick={() => setLegalDoc("offer")}>
              Публичная оферта, доставка и возврат
            </button>
          </div>
          <a
            href="#tabletzakazeda"
            title="Вход в терминал столика"
            style={{ marginTop: "10px", display: "inline-block", opacity: 0.35, fontSize: "11px", color: "rgba(255,255,255,0.6)", textDecoration: "none" }}
          >
            Терминал (tabletzakazeda)
          </a>
        </div>
      </footer>

      {cartOpen && (
        <div className="overlay" onMouseDown={() => setCartOpen(false)}>
          <aside className="cart-drawer" onMouseDown={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <div>
                <h2>Корзина</h2>
              </div>
              <button onClick={() => setCartOpen(false)} aria-label="Закрыть">
                <Icon name="close" />
              </button>
            </div>

            {count === 0 ? (
              <div className="empty">
                <Icon name="cart" size={36} />
                <h3>Здесь пока пусто</h3>
                <p>Добавьте пиццу, роллы или сеты из меню для доставки.</p>
                <button className="primary" onClick={() => setCartOpen(false)}>
                  Выбрать позиции
                </button>
              </div>
            ) : (
              <>
                <div className="cart-list">
                  {cartItems.map((item) => (
                    <div className="cart-item" key={item.key}>
                      <img src={asset(item.product.image)} alt={item.product.name} />
                      <div>
                        <b>{item.product.name}</b>
                        {item.sizeLabel && (
                          <span className="cart-item-size">{item.sizeLabel}</span>
                        )}
                        <span>{item.price} ₽</span>
                        <div className="stepper">
                          <button onClick={() => changeCart(item.key, -1)} aria-label="Уменьшить">
                            <Icon name="minus" size={15} />
                          </button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeCart(item.key, 1)} aria-label="Увеличить">
                            <Icon name="plus" size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="promo-box">
                  <div className="promo-row">
                    <input
                      type="text"
                      placeholder="Промокод (например, FIRST10)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleApplyPromo();
                        }
                      }}
                    />
                    {appliedPromo ? (
                      <button
                        type="button"
                        className="promo-btn remove"
                        onClick={() => {
                          setAppliedPromo(null);
                          setPromoInput("");
                          setPromoError("");
                        }}
                      >
                        Убрать
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="promo-btn"
                        disabled={promoLoading}
                        onClick={handleApplyPromo}
                      >
                        {promoLoading ? "..." : "Применить"}
                      </button>
                    )}
                  </div>
                  {promoError && <small className="promo-err">{promoError}</small>}
                  {appliedPromo && (
                    <small className="promo-ok">
                      Промокод {appliedPromo.code} применён (
                      {appliedPromo.discountType === "fixed"
                        ? `−${appliedPromo.discountValue} ₽`
                        : `−${appliedPromo.discountValue}%`}
                      {appliedPromo.firstOrderOnly ? ", первый заказ" : ""})
                    </small>
                  )}
                </div>

                <div className="summary">
                  <p>
                    <span>Позиции</span>
                    <b>{subtotal} ₽</b>
                  </p>
                  {discount > 0 && (
                    <p className="summary-discount">
                      <span>Скидка ({appliedPromo?.code})</span>
                      <b>−{discount} ₽</b>
                    </p>
                  )}
                  <p>
                    <span>Доставка</span>
                    <b>{delivery ? `${delivery} ₽` : "Бесплатно"}</b>
                  </p>
                  <div>
                    <span>Итого</span>
                    <strong>{total} ₽</strong>
                  </div>
                </div>

                {!orderStatus.acceptingOrders ? (
                  <div className="closed-orders-note">
                    <b>Сейчас заказы не принимаются</b>
                    <span>Приём заказов ежедневно с {orderStatus.workHours}</span>
                  </div>
                ) : (
                  <button
                    className="primary wide"
                    onClick={() => {
                      setOrderError("");
                      setCheckout(true);
                    }}
                  >
                    Оформить заказ
                  </button>
                )}
                <small className="payment-note">
                  Время приготовления и доставки — от 30 мин (справочно) · Приём заказов 11:00–22:00
                </small>
              </>
            )}
          </aside>
        </div>
      )}

      {checkout && (
        <div className="modal-overlay">
          <div className="checkout-modal">
            <button
              className="modal-close"
              onClick={() => {
                setCheckout(false);
                setOrdered(false);
              }}
            >
              <Icon name="close" />
            </button>
            {ordered ? (
              <div className="success">
                <span>
                  <Icon name="check" size={30} />
                </span>
                <h2>Заказ оформлен!</h2>
                <p>Мы получили ваш заказ и уже готовим пиццу и роллы к доставке.</p>
                <button
                  className="primary"
                  onClick={() => {
                    setCheckout(false);
                    setCartOpen(false);
                    setOrdered(false);
                    setCart({});
                    setCustomerName("");
                    setCustomerPhone("");
                    setCustomerAddress("");
                    setPrivacyAgreed(false);
                    setAppliedPromo(null);
                    setPromoInput("");
                    setPromoError("");
                    setOrderError("");
                  }}
                >
                  Отлично
                </button>
              </div>
            ) : (
              <>
                <h2>Оформление</h2>
                <form onSubmit={handleOrderSubmit}>
                  <label>
                    Имя
                    <input
                      required
                      placeholder="Анна"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                    />
                  </label>
                  <label>
                    Телефон
                    <input
                      required
                      type="tel"
                      placeholder="+7 (903) 311-60-09"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                    />
                  </label>
                  <label>
                    Адрес доставки
                    <input
                      required
                      placeholder="ул. Ленина, 38, кв. ..."
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                    />
                  </label>
                  <fieldset>
                    <legend>Способ оплаты</legend>
                    {[
                      ["card", "Картой онлайн", "МИР · Visa · Mastercard"],
                      ["sbp", "СБП", "По QR-коду"],
                      ["cash", "При получении", "Картой или наличными"],
                    ].map(([value, title, note]) => (
                      <label className={payment === value ? "selected" : ""} key={value}>
                        <input
                          type="radio"
                          name="payment"
                          value={value}
                          checked={payment === value}
                          onChange={(e) => setPayment(e.target.value)}
                        />
                        <span>
                          <b>{title}</b>
                          <small>{note}</small>
                        </span>
                      </label>
                    ))}
                  </fieldset>
                  <label className="consent-check">
                    <input
                      type="checkbox"
                      required
                      checked={privacyAgreed}
                      onChange={(e) => setPrivacyAgreed(e.target.checked)}
                    />
                    <span>
                      Я даю согласие на обработку персональных данных (имя, телефон, адрес доставки) в соответствии с{" "}
                      <button type="button" onClick={() => setLegalDoc("privacy")}>
                        Политикой конфиденциальности
                      </button>{" "}
                      и принимаю условия{" "}
                      <button type="button" onClick={() => setLegalDoc("offer")}>
                        Публичной оферты
                      </button>
                    </span>
                  </label>
                  {orderError && <div className="checkout-error-box">{orderError}</div>}
                  <button
                    className="primary wide"
                    type="submit"
                    disabled={submitting || !orderStatus.acceptingOrders}
                  >
                    {!orderStatus.acceptingOrders
                      ? `Заказы не принимаются (${orderStatus.workHours})`
                      : submitting
                      ? "Отправка заказа..."
                      : `Подтвердить заказ · ${total} ₽`}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {legalDoc && (
        <div className="modal-overlay" style={{ zIndex: 60 }} onMouseDown={() => setLegalDoc(null)}>
          <div className="checkout-modal legal-modal" onMouseDown={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setLegalDoc(null)} aria-label="Закрыть">
              <Icon name="close" />
            </button>
            {legalDoc === "privacy" ? (
              <div className="legal-body">
                <h2>Политика конфиденциальности</h2>
                <p>Настоящая Политика обработки персональных данных составлена в соответствии с требованиями Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных» и действует в отношении всей информации, которую кафе «7 вкусов» (г. Белорецк, ул. Ленина, 38) может получить о пользователе при оформлении заказа на сайте.</p>
                <h3>1. Какие данные собираются</h3>
                <p>При оформлении заказа пользователь предоставляет только: имя, контактный номер телефона и адрес доставки. Сайт не запрашивает паспортные данные, ИНН или реквизиты банковских карт.</p>
                <h3>2. Цели обработки</h3>
                <p>Персональные данные используются исключительно для подтверждения заказа, приготовления блюд, доставки заказа по указанному адресу и обратной связи с клиентом.</p>
                <h3>3. Защита и передача третьим лицам</h3>
                <p>Данные не передаются третьим лицам, за исключением случаев, прямо предусмотренных законодательством РФ или необходимых для исполнения заказа (платёжный сервис при онлайн-оплате, курьерская доставка).</p>
                <h3>4. Файлы cookie и локальное хранилище</h3>
                <p>Сайт использует техническое локальное хранилище браузера (localStorage) и cookie для сохранения корзины и корректной работы интерфейса.</p>
                <h3>5. Отзыв согласия</h3>
                <p>Пользователь может в любой момент отозвать согласие на обработку персональных данных, обратившись по телефону 8 903 311-60-09 или по адресу: Республика Башкортостан, г. Белорецк, ул. Ленина, 38.</p>
              </div>
            ) : (
              <div className="legal-body">
                <h2>Публичная оферта, доставка и возврат</h2>
                <p>Настоящий документ является официальным предложением (публичной офертой) кафе «7 вкусов» (г. Белорецк, ул. Ленина, 38, тел. 8 903 311-60-09) на заключение договора купли-продажи продукции общественного питания с доставкой.</p>
                <h3>1. Оформление заказа</h3>
                <p>Покупатель выбирает блюда в меню, указывает имя, номер телефона, адрес доставки и способ оплаты. Заказ считается принятым после подтверждения.</p>
                <h3>2. Доставка и стоимость</h3>
                <p>Приём заказов осуществляется ежедневно с 11:00 до 22:00. Ориентировочное время приготовления и доставки по городу Белорецк — от 30 минут (справочно). Стоимость доставки — 249 ₽. При сумме заказа от 1 500 ₽ доставка бесплатная.</p>
                <h3>3. Способы оплаты</h3>
                <p>Оплата возможна банковской картой (МИР, Visa, Mastercard), через СБП или при получении заказа (наличными либо картой).</p>
                <h3>4. Отмена и возврат</h3>
                <p>Отменить заказ можно по телефону 8 903 311-60-09 до момента начала его приготовления. В случае ненадлежащего качества или ошибки комплектации покупатель вправе потребовать замену блюда или возврат денежных средств на карту, с которой производилась оплата.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {!cookieAccepted && (
        <div className="cookie-banner" role="dialog" aria-label="Уведомление о cookie">
          <span>
            Мы используем cookie и локальное хранилище для работы корзины.{" "}
            <button type="button" onClick={() => setLegalDoc("privacy")}>
              Подробнее
            </button>
          </span>
          <button type="button" className="cookie-ok" onClick={acceptCookies}>
            Понятно
          </button>
        </div>
      )}

      {count > 0 && !cartOpen && (
        <button className="mobile-cart" onClick={() => setCartOpen(true)}>
          <span>
            <Icon name="cart" /> {count}
          </span>
          <b>{total} ₽</b>
        </button>
      )}
    </div>
  );
}
