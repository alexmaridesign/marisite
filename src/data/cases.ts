import { typograph } from "@/lib/typograph";

// Every case on the site, in carousel order. The main page (carousel, case reader) and the
// section pages read the same list. categories: the section pages a case belongs to;
// every case is also shown on «Все кейсы» (/cases).
export type CaseCategory = "identity" | "merch" | "illustrations" | "apps" | "social";

/** Section names: the filters and the last line of a card. */
export const caseCategoryLabels: Record<CaseCategory, string> = {
  identity: "Айдентика",
  merch: "Мерч",
  illustrations: "Иллюстрации",
  apps: "Приложения",
  social: "Соцсети",
};

export type CaseMedia = { src: string; alt: string; caption?: string; crop?: "placeholder" };

// Approved case content goes in story without changing the reader layout.
// Empty sections show their placeholder text, as before.
type CaseStory = {
  about?: string[];
  task?: { paragraphs?: string[]; items?: string[] };
  stages?: { title?: string; paragraphs?: string[]; media?: CaseMedia[] }[];
  result?: { paragraphs?: string[]; media?: CaseMedia[] };
  cover?: CaseMedia;
};

/** The invitation at the end of a case; its look is in case-cta.css under the slug of the case. */
type CaseInvitation = {
  title: string;
  text: string;
  /** The service the brief opens with. */
  service: "Айдентика" | "Мерч" | "Упаковка" | "Полиграфия" | "Иллюстрации";
  image: string;
};

export type CaseItem = {
  slug: string;
  /** The slug before a rename: links to it are already out there. */
  formerSlug?: string;
  company: string;
  label: string;
  type: string;
  categories: CaseCategory[];
  count: string;
  companyImage: string;
  caseImage?: string;
  companyArtwork: boolean;
  title: string;
  short: string;
  copy: string;
  /** The project name on a card, when copy is too long for one. The case itself shows copy. */
  cardTitle?: string;
  story?: CaseStory;
  /** Every case has one; the Meren Coffee app draws its own on its page. */
  cta?: CaseInvitation;
  /** A case with a page of its own: every way into it leads there instead of the case reader. */
  page?: string;
};

const rawCases: CaseItem[] = [
  {
    slug: "meren-coffee",
    company: "МеренКофе",
    label: "кофейный бренд",
    type: "айдентика / упаковка",
    categories: ["identity"],
    count: "24 материала",
    companyImage: "/assets/company-meren-coffee.webp",
    caseImage: "/assets/case-meren-coffee.webp",
    companyArtwork: true,
    title: "МеренКофе",
    short: "МеренКофе",
    copy: "Я\u00a0собираю знак, упаковку, визуалы и\u00a0правила кампании.",
    cardTitle: "Айдентика и упаковка",
    cta: {
      title: "Соберём бренд вашей кофейни?",
      text: "От знака до стаканчика, который хочется сфотографировать.",
      service: "Айдентика",
      image: "/assets/case-meren-coffee.webp",
    },
  },
  {
    slug: "mirai",
    company: "Mirai",
    label: "логотип",
    type: "логотип",
    categories: ["identity"],
    count: "1 логотип",
    companyImage: "/assets/company-mirai.webp",
    companyArtwork: true,
    title: "Mirai",
    short: "Mirai",
    copy: "Логотип Mirai.",
    cta: {
      title: "Зажжём ваш логотип?",
      text: "Найду знак, который видно издалека, даже без неона.",
      service: "Айдентика",
      image: "/assets/company-mirai.webp",
    },
  },
  {
    slug: "round",
    company: "Round",
    label: "логотип",
    type: "логотип",
    categories: ["identity"],
    count: "1 логотип",
    companyImage: "/assets/company-round.webp",
    companyArtwork: true,
    title: "Round",
    short: "Round",
    copy: "Логотип Round.",
    cta: {
      title: "Закруглим идею в логотип?",
      text: "Расскажите о бренде, а форму я найду.",
      service: "Айдентика",
      image: "/assets/company-round.webp",
    },
  },
  {
    slug: "sofacinic",
    company: "Sofacinic",
    label: "бренд ухода",
    type: "бренд / digital",
    categories: ["identity"],
    count: "20 материалов",
    companyImage: "/assets/company-sofacinic.webp",
    companyArtwork: true,
    title: "Sofacinic",
    short: "Sofacinic",
    copy: "Я\u00a0проектирую визуальный язык, лендинг и\u00a0digital-носители.",
    cardTitle: "Визуальный язык и лендинг",
    cta: {
      title: "Позаботимся о вашем бренде?",
      text: "Продумаю визуальный язык, лендинг и всё, что вокруг них.",
      service: "Айдентика",
      image: "/assets/company-sofacinic.webp",
    },
  },
  {
    slug: "meren-coffee-app",
    company: "МеренКофе",
    label: "кофейный бренд",
    type: "дизайн приложения",
    categories: ["apps"],
    count: "1 приложение",
    companyImage: "/assets/company-meren-coffee.webp",
    caseImage: "/assets/meren-app/cover.webp",
    companyArtwork: true,
    page: "/meren-coffee-app",
    title: "МеренКофе: приложение",
    short: "МеренКофе",
    copy: "Дизайн приложения МеренКофе.",
    cardTitle: "Дизайн приложения",
  },
  {
    slug: "pinhead-tee",
    company: "Pinhead",
    label: "креативная студия",
    type: "мерч",
    categories: ["merch"],
    count: "1 материал",
    caseImage: "/assets/case-pinhead.webp",
    companyImage: "/assets/company-pinhead.webp",
    companyArtwork: true,
    title: "Pinhead",
    short: "Pinhead",
    copy: "Футболка с\u00a0принтом Forever Sexy Forever Busy.",
    cardTitle: "Футболка Forever Sexy Forever Busy",
    cta: {
      title: "Что напишем на вашей футболке?",
      text: "Придумаю принт, с которым не страшно и в воду.",
      service: "Мерч",
      image: "/assets/case-pinhead.webp",
    },
  },
  {
    slug: "pinhead-shoes",
    company: "Pinhead",
    label: "мерч",
    type: "мерч",
    categories: ["merch"],
    count: "1 превью",
    companyImage: "/assets/company-pinhead-travel.webp",
    caseImage: "/assets/case-pinhead-shoe.webp",
    companyArtwork: true,
    title: "Pinhead",
    short: "Pinhead",
    copy: "Обувь Pinhead.",
    cta: {
      title: "Обуем вашу команду?",
      text: "Сделаю мерч, в котором захочется уйти в горы.",
      service: "Мерч",
      image: "/assets/case-pinhead-shoe.webp",
    },
  },
  {
    slug: "drug-shirt",
    company: "Друг",
    label: "теннис",
    type: "мерч",
    categories: ["merch"],
    count: "1 превью",
    companyImage: "/assets/company-drug-court.webp",
    caseImage: "/assets/case-drug-tennis-shirt.webp",
    companyArtwork: true,
    title: "Друг",
    short: "Друг",
    copy: "Футболка «Друг».",
    cta: {
      title: "Теперь ваша подача",
      text: "Расскажите о клубе или команде, а форму я возьму на себя.",
      service: "Мерч",
      image: "/assets/case-drug-tennis-shirt.webp",
    },
  },
  {
    slug: "meren-coffee-mascot",
    company: "МеренКофе",
    label: "кофейный бренд",
    type: "иллюстрация",
    categories: ["illustrations"],
    count: "1 превью",
    companyImage: "/assets/company-meren-coffee-dark.webp",
    caseImage: "/assets/case-meren-coffee-mascot.webp",
    companyArtwork: true,
    title: "МеренКофе",
    short: "МеренКофе",
    copy: "Иллюстрация для кофейного бренда МеренКофе.",
    cardTitle: "Иллюстрация для бренда",
    cta: {
      title: "Придумаем вам маскота?",
      text: "Нарисую героя, которого гости запомнят раньше названия.",
      service: "Иллюстрации",
      image: "/assets/case-meren-coffee-mascot.webp",
    },
  },
  {
    slug: "drug-award",
    company: "Друг",
    label: "теннис",
    type: "печатная продукция",
    categories: ["merch"],
    count: "1 превью",
    companyImage: "/assets/company-drug-chair.webp",
    caseImage: "/assets/case-drug-tennis-award.webp",
    companyArtwork: true,
    title: "Друг",
    short: "Друг",
    copy: "Печатные материалы «Друг».",
    cta: {
      title: "Наградим ваших победителей?",
      text: "Оформлю сертификаты, афиши и всё, что\u00a0останется на память.",
      service: "Полиграфия",
      image: "/assets/company-drug-chair.webp",
    },
  },
  {
    slug: "pinhead-posters",
    company: "Pinhead",
    label: "проект",
    type: "постеры",
    categories: ["identity"],
    count: "1 превью",
    companyImage: "/assets/company-pinhead-gradient.webp",
    caseImage: "/assets/case-pinhead-posters.webp",
    companyArtwork: true,
    title: "Pinhead",
    short: "Pinhead",
    copy: "Постеры Pinhead.",
    cta: {
      title: "Здесь может быть ваш постер",
      text: "Расскажите, что\u00a0на нём должно быть, и место занято.",
      service: "Полиграфия",
      image: "/assets/case-pinhead-posters.webp",
    },
  },
  {
    slug: "krai",
    company: "Край",
    label: "нео бистро",
    type: "упаковка",
    categories: ["identity"],
    count: "1 превью",
    companyImage: "/assets/company-krai.webp",
    caseImage: "/assets/case-krai.webp",
    companyArtwork: true,
    title: "Край",
    short: "Край",
    copy: "Стаканы и\u00a0упаковка для нео бистро «Край».",
    cardTitle: "Стаканы и упаковка",
    cta: {
      title: "Упакуем ваше бистро?",
      text: "Стаканы, пакеты и наклейки, которые унесут с собой.",
      service: "Упаковка",
      image: "/assets/case-krai.webp",
    },
  },
  {
    slug: "mater-and-me",
    formerSlug: "matter-and-me",
    company: "Mater And Me",
    label: "блокнот",
    type: "иллюстрация",
    categories: ["illustrations"],
    count: "1 превью",
    companyImage: "/assets/company-matter-and-me.webp",
    caseImage: "/assets/case-matter-and-me.webp",
    companyArtwork: true,
    page: "/mater-and-me",
    title: "Mater And Me",
    short: "Mater And Me",
    copy: "Блокнот Mater And Me с\u00a0иллюстрациями.",
    cardTitle: "Блокнот с иллюстрациями",
    cta: {
      title: "Нарисуем вашу историю?",
      text: "Для блокнота, книги, открытки или\u00a0целого бренда.",
      service: "Иллюстрации",
      image: "/assets/case-matter-and-me.webp",
    },
  },
];

const typographList = (texts?: string[]) => texts?.map(typograph);
const typographMedia = (media: CaseMedia): CaseMedia => ({
  ...media,
  alt: typograph(media.alt),
  caption: media.caption && typograph(media.caption),
});

const typographStory = (story: CaseStory): CaseStory => ({
  about: typographList(story.about),
  task: story.task && { paragraphs: typographList(story.task.paragraphs), items: typographList(story.task.items) },
  stages: story.stages?.map((stage) => ({
    title: stage.title && typograph(stage.title),
    paragraphs: typographList(stage.paragraphs),
    media: stage.media?.map(typographMedia),
  })),
  result: story.result && {
    paragraphs: typographList(story.result.paragraphs),
    media: story.result.media?.map(typographMedia),
  },
  cover: story.cover && typographMedia(story.cover),
});

export const cases: CaseItem[] = rawCases.map((item) => ({
  ...item,
  story: item.story && typographStory(item.story),
  cta: item.cta && { ...item.cta, title: typograph(item.cta.title), text: typograph(item.cta.text) },
  company: typograph(item.company),
  label: typograph(item.label),
  type: typograph(item.type),
  count: typograph(item.count),
  title: typograph(item.title),
  short: typograph(item.short),
  copy: typograph(item.copy),
  cardTitle: item.cardTitle && typograph(item.cardTitle),
}));

/** Index of a case by its slug, current or former; -1 when there is none. */
export const caseIndexBySlug = (slug: string) =>
  cases.findIndex((item) => item.slug === slug || item.formerSlug === slug);

export const casesIn = (category: CaseCategory | "all") =>
  category === "all" ? cases : cases.filter((item) => item.categories.includes(category));
