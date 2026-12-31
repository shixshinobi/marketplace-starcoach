import type { Item } from "@/lib/item";
import { findMaker } from "./makers";
import type { PhotoId } from "./photoCredits";

/* A ساخته has the id of its photo, and the city of its سازنده. */
type SampleItem = Omit<Item, "city" | "photo" | "photoSet"> & { id: PhotoId };

const SAMPLES: SampleItem[] = [
  {
    id: "garlic-pickle",
    name: "سیرترشی هفت‌ساله",
    baha: 260,
    readiness: "ready",
    makerId: "narges",
    category: "food",
    description:
      "سیر درسته در سرکه‌ی انگور خوابیده و هفت سال در خمره مانده است. حبه‌ها نرم و کمی شیرین شده‌اند. در شیشه‌ی نیم‌کیلویی می‌آید.",
    shipping: "city",
    publishedAt: "2026-12-18",
    food: { ingredients: "سیر، سرکه‌ی انگور، نمک", keepsFor: "یک سال در جای خنک" },
  },
  {
    id: "mixed-pickle",
    name: "ترشی مخلوط",
    baha: 180,
    readiness: "ready",
    makerId: "narges",
    category: "food",
    description:
      "گل‌کلم، هویج، کرفس و فلفل دلمه‌ای، درشت خرد شده تا زیر دندان ترد بماند. تندی‌اش ملایم است. در شیشه‌ی یک‌کیلویی می‌آید.",
    shipping: "city",
    publishedAt: "2026-12-27",
    food: {
      ingredients: "گل‌کلم، هویج، کرفس، فلفل دلمه‌ای، سرکه، نمک",
      keepsFor: "شش ماه در یخچال",
    },
  },
  {
    id: "fruit-leather",
    name: "لواشک لوله‌ای آلو و زردآلو",
    baha: 140,
    readiness: "ready",
    makerId: "narges",
    category: "food",
    description:
      "میوه‌ی پخته روی سینی و زیر آفتاب خشک شده است. شکر ندارد و ترشی‌اش از خود میوه است. هر بسته دوازده لوله دارد.",
    shipping: "city",
    publishedAt: "2026-12-10",
    food: { ingredients: "آلو، زردآلو، کمی نمک", keepsFor: "سه ماه در جای خشک" },
  },
  {
    id: "sohan",
    name: "سوهان پسته‌ای",
    baha: 290,
    readiness: "ready",
    makerId: "batool",
    category: "food",
    description:
      "با جوانه‌ی گندم و کره‌ی حیوانی پخته شده و رویش پسته‌ی خردشده دارد. نازک و ترد است و به دندان نمی‌چسبد. بسته‌ی نیم‌کیلویی.",
    shipping: "iran",
    publishedAt: "2026-12-28",
    food: {
      ingredients: "جوانه‌ی گندم، کره‌ی حیوانی، شکر، زعفران، پسته",
      keepsFor: "دو ماه در جای خشک",
    },
    gift: {
      suits: ["mother", "father", "spouse", "colleague"],
      why: "سوغاتی آشناست که کنار چای همه را دور هم می‌نشاند.",
    },
  },
  {
    id: "gaz",
    name: "گز پسته‌ی خانگی",
    baha: 340,
    readiness: "ready",
    makerId: "batool",
    category: "food",
    description:
      "گز نرم و سفید با پسته‌ی درشت. گلابش کم است تا مزه‌ی پسته گم نشود. تکه‌ها در آرد خوابیده‌اند و بسته‌ی نیم‌کیلویی دارد.",
    shipping: "iran",
    publishedAt: "2026-12-14",
    food: {
      ingredients: "گزانگبین، سفیده‌ی تخم‌مرغ، پسته، گلاب، شکر",
      keepsFor: "سه ماه در جای خنک",
    },
    gift: {
      suits: ["father", "friend", "colleague"],
      why: "شیرینی سنتی و بی‌دردسری است که سلیقه‌ی خاصی نمی‌خواهد.",
    },
  },
  {
    id: "walnut-cookies",
    name: "نان گردویی",
    baha: 220,
    readiness: "made-to-order",
    makingDays: 2,
    makerId: "batool",
    category: "food",
    description:
      "رویش ترک خورده و میانش نرم است. همان روزی پخته می‌شود که فرستاده می‌شود، برای همین دو روز زودتر سفارش بدهید. جعبه‌ی بیست‌تایی.",
    shipping: "iran",
    publishedAt: "2026-12-22",
    food: { ingredients: "گردو، تخم‌مرغ، شکر، هل", keepsFor: "ده روز در ظرف دربسته" },
    gift: {
      suits: ["mother", "father", "friend", "colleague"],
      why: "تازه از تنور می‌رسد و بوی خانه می‌دهد.",
    },
  },
  {
    id: "medallion",
    name: "آویز سکه‌ای برنجی",
    baha: 650,
    readiness: "ready",
    makerId: "maryam",
    category: "jewellery",
    description:
      "نقش روی سکه با قلم کنده شده و زنجیرش هم برنجی است. رویش لاک خورده تا رنگش دیرتر عوض شود. قطر سکه دو سانتی‌متر است.",
    shipping: "iran",
    publishedAt: "2026-12-20",
    gift: {
      suits: ["spouse", "friend"],
      why: "ساده است، با هر لباسی می‌نشیند و هر روز به کار می‌آید.",
    },
  },
  {
    id: "brass-earrings",
    name: "گوشواره‌ی برنجی با مهره‌ی یاقوتی",
    baha: 280,
    readiness: "ready",
    makerId: "maryam",
    category: "jewellery",
    description:
      "بدنه‌ی مشبک برنجی با پنج مهره‌ی شیشه‌ای یاقوتی که با هر حرکت سر تکان می‌خورند. قلاب آن ضدحساسیت و سبک است.",
    shipping: "iran",
    publishedAt: "2026-12-26",
    gift: {
      suits: ["mother", "spouse", "friend"],
      why: "رنگ گرم مهره‌ها چهره را روشن می‌کند و اندازه‌اش برای همه مناسب است.",
    },
  },
  {
    id: "filigree-pendant",
    name: "آویز نقره‌ی هلالی با نگین سبز",
    baha: 980,
    readiness: "made-to-order",
    makingDays: 7,
    makerId: "maryam",
    category: "jewellery",
    description:
      "هلالی از نقره با چهار نگین سبز و ریشه‌هایی از زنجیر ریز. از گوشواره‌های قدیمی خراسان الهام گرفته و به‌شکل آویز یا گوشواره ساخته می‌شود.",
    shipping: "iran",
    publishedAt: "2026-12-05",
    gift: {
      suits: ["mother", "spouse"],
      why: "یادگاری است که سال‌ها می‌ماند و به دختر خانه می‌رسد.",
    },
  },
  {
    id: "turquoise-dish",
    name: "ظرف کشیده‌ی فیروزه‌ای",
    baha: 420,
    readiness: "ready",
    makerId: "yousef",
    category: "pottery",
    description:
      "لعاب فیروزه‌ای در کوره روی بدنه راه افتاده و خط‌های تیره ساخته است. برای میوه یا نان مناسب است و ۳۵ سانتی‌متر درازا دارد.",
    shipping: "iran",
    publishedAt: "2026-12-24",
    gift: {
      suits: ["mother", "father", "spouse", "colleague"],
      why: "روی هر میزی به چشم می‌آید و هر روز هم به کار می‌رود.",
    },
  },
  {
    id: "blue-mug",
    name: "لیوان سفالی لاجوردی",
    baha: 190,
    readiness: "ready",
    makerId: "yousef",
    category: "pottery",
    description:
      "دسته‌اش آن‌قدر جا دارد که چهار انگشت در آن بنشیند. لعاب بی‌سرب است و در ماشین ظرف‌شویی هم آسیب نمی‌بیند. ۳۰۰ میلی‌لیتر.",
    shipping: "iran",
    publishedAt: "2026-12-29",
    gift: {
      suits: ["mother", "father", "spouse", "friend", "colleague"],
      why: "هر صبح با نخستین چای به یاد شما می‌افتد.",
    },
  },
  {
    id: "glazed-jug",
    name: "تنگ سفالی خاکی",
    baha: 560,
    readiness: "made-to-order",
    makingDays: 10,
    makerId: "yousef",
    category: "pottery",
    description:
      "روی چرخ ساخته می‌شود و لعاب خاکستر دارد، پس رنگ هر کدام کمی فرق می‌کند. آب را خنک نگه می‌دارد. یک و نیم لیتر.",
    shipping: "iran",
    publishedAt: "2026-12-02",
  },
  {
    id: "blue-kilim",
    name: "گلیم لوزی سرمه‌ای",
    baha: 4800,
    readiness: "made-to-order",
    makingDays: 40,
    makerId: "golnar",
    category: "textiles",
    description:
      "لوزی‌های آتشی روی زمینه‌ی سرمه‌ای و ردیفی از پرنده در پایین. پشم دست‌ریس با رنگ گیاهی. ۱۰۰ در ۱۵۰ سانتی‌متر، اندازه‌ی دیگر هم بافته می‌شود.",
    shipping: "iran",
    publishedAt: "2026-12-12",
  },
  {
    id: "orange-kilim",
    name: "گلیم پاییزی",
    baha: 3900,
    readiness: "made-to-order",
    makingDays: 35,
    makerId: "golnar",
    category: "textiles",
    description:
      "نارنجی، قهوه‌ای و کرم با نقش‌های ستون‌به‌ستون. دو رویش یکسان است و می‌شود پشت‌ورو انداخت. ۹۰ در ۱۴۰ سانتی‌متر.",
    shipping: "iran",
    publishedAt: "2026-11-28",
  },
  {
    id: "striped-kilim",
    name: "گلیم راه‌راه هفت‌رنگ",
    baha: 2700,
    readiness: "ready",
    makerId: "golnar",
    category: "textiles",
    description:
      "هر راه نقش خودش را دارد و دور تا دور آن حاشیه‌ی دندان‌موشی است. بافته شده و آماده‌ی فرستادن است. ۷۰ در ۱۱۰ سانتی‌متر.",
    shipping: "iran",
    publishedAt: "2026-12-21",
    gift: {
      suits: ["mother", "spouse"],
      why: "رنگ‌هایش گوشه‌ای از خانه را زنده می‌کند.",
    },
  },
  {
    id: "walnut-spoon",
    name: "قاشق چوب گردو",
    baha: 120,
    readiness: "ready",
    makerId: "sohrab",
    category: "wood-leather",
    description:
      "از یک تکه چوب گردو تراشیده شده و با روغن خوراکی چرب شده است. تابه را خط نمی‌اندازد. درازایش ۲۵ سانتی‌متر است.",
    shipping: "iran",
    publishedAt: "2026-12-16",
    gift: {
      suits: ["mother", "friend", "colleague"],
      why: "کوچک و کاربردی است و در هیچ آشپزخانه‌ای زیادی نیست.",
    },
  },
  {
    id: "leather-wallet",
    name: "کیف پول چرمی دو‌رنگ",
    baha: 580,
    readiness: "made-to-order",
    makingDays: 5,
    makerId: "sohrab",
    category: "wood-leather",
    description:
      "چرم گاوی مشکی و قهوه‌ای با دوخت دستی. جای شش کارت و اسکناس دارد. اگر بخواهید، دو حرف از نام روی آن کوبیده می‌شود.",
    shipping: "iran",
    publishedAt: "2026-12-19",
    gift: {
      suits: ["father", "spouse", "colleague"],
      why: "با دو حرف از نامش، فقط برای خود او ساخته می‌شود.",
    },
  },
  {
    id: "wood-bowl",
    name: "کاسه‌ی گردوشکن",
    baha: 690,
    readiness: "ready",
    makerId: "sohrab",
    category: "wood-leather",
    description:
      "کاسه‌ای از ریشه‌ی چوب با چکش کوچک خودش. گردو را در میان کاسه بشکنید و همان‌جا تعارف کنید. پهنایش ۲۸ سانتی‌متر است.",
    shipping: "iran",
    publishedAt: "2026-12-08",
    gift: {
      suits: ["father", "friend"],
      why: "شب‌نشینی را گرم می‌کند و هم ظرف است، هم سرگرمی.",
    },
  },
  {
    id: "khatam-board",
    name: "تخته‌نرد خاتم",
    readiness: "made-to-order",
    makingDays: 20,
    makerId: "elaheh",
    category: "decor",
    description:
      "خاتم‌کاری با چوب، استخوان و سیم برنج، و پشتش صفحه‌ی شطرنج است. مهره‌ها هم همراهش می‌آیند. اندازه و نقش با گفت‌وگو مشخص می‌شود.",
    shipping: "iran",
    publishedAt: "2026-12-23",
    gift: {
      suits: ["father", "friend"],
      why: "بازی قدیمی خانواده است و وقتی بسته باشد، تابلویی روی دیوار.",
    },
  },
  {
    id: "khatam-sugar-bowl",
    name: "شکردان نقش خاتم",
    baha: 1450,
    readiness: "ready",
    makerId: "elaheh",
    category: "decor",
    description:
      "بدنه‌ی فلزی با پوششی از نقش ریز خاتم و درِ برجسته. بیشتر برای تماشاست، ولی شکلات و نبات را هم خوب نگه می‌دارد.",
    shipping: "iran",
    publishedAt: "2026-12-06",
    gift: {
      suits: ["mother", "colleague"],
      why: "جلوه‌ی مهمان‌خانه می‌شود و نشانی از اصفهان دارد.",
    },
  },
  {
    id: "copper-pots",
    name: "دیگچه‌ی مسی چکش‌خورده",
    readiness: "made-to-order",
    makingDays: 15,
    makerId: "elaheh",
    category: "decor",
    description:
      "با چکش دستی شکل گرفته و درونش سفیدگری شده است. هم روی اجاق می‌رود و هم روی طاقچه. بها به اندازه و وزن مس بستگی دارد.",
    shipping: "iran",
    publishedAt: "2026-11-30",
  },
  {
    id: "red-termeh",
    name: "کوسن ترمه‌ی اناری",
    baha: 390,
    readiness: "ready",
    makerId: "aida",
    category: "textiles",
    description:
      "ترمه‌ی اناری یزد با نقش بته‌جقه و پشت مخمل. زیپ پنهان دارد و رویه‌اش جدا می‌شود. ۴۵ در ۴۵ سانتی‌متر، بدون لایی.",
    shipping: "iran",
    publishedAt: "2026-12-25",
    gift: {
      suits: ["mother", "spouse"],
      why: "سرخی انار به مبل ساده هم حال شب یلدا می‌دهد.",
    },
  },
  {
    id: "green-termeh",
    name: "کوسن ترمه‌ی فیروزه‌ای",
    baha: 390,
    readiness: "ready",
    makerId: "aida",
    category: "textiles",
    description:
      "نقش ترنج فیروزه‌ای روی زمینه‌ی تیره. پارچه‌اش ضخیم است و زود چروک نمی‌شود. ۴۵ در ۴۵ سانتی‌متر، بدون لایی.",
    shipping: "iran",
    publishedAt: "2026-12-17",
    gift: {
      suits: ["mother", "spouse", "friend"],
      why: "نقشی اصیل است که در خانه‌ی امروزی هم غریبه نیست.",
    },
  },
  {
    id: "blue-termeh",
    name: "کوسن ترمه‌ی لاجوردی",
    baha: 420,
    readiness: "made-to-order",
    makingDays: 4,
    makerId: "aida",
    category: "textiles",
    description:
      "لاجوردی و مسی، با حاشیه‌ی باریک گل‌دار. اندازه‌ی دلخواه شما دوخته می‌شود و می‌توانید جفت هم سفارش بدهید.",
    shipping: "iran",
    publishedAt: "2026-12-09",
  },
];

export const ITEMS: readonly Item[] = SAMPLES.map((item) => {
  const file = (width: number) => `/photos/${item.id}-${width}.webp`;
  return {
    ...item,
    city: findMaker(item.makerId)!.city,
    photo: file(480),
    photoSet: `${file(480)} 480w, ${file(800)} 800w`,
  };
});

export const findItem = (id: string) => ITEMS.find((item) => item.id === id);
