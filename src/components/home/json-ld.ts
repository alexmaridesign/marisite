// Structured data of the main page, as in the static site.
export const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": "https://alexmaridesign.ru/#service",
  name: "Мари — бренд-дизайнер, иллюстратор",
  url: "https://alexmaridesign.ru/",
  image: "https://alexmaridesign.ru/assets/og-mari-v1.jpg",
  description: "Айдентика, мерч, упаковка, иллюстрации и цифровой дизайн для брендов.",
  email: "i@alexmaria.ru",
  priceRange: "от 5 000 ₽",
  areaServed: "RU",
  availableLanguage: "ru",
  sameAs: ["https://t.me/alexmari_a"],
  founder: {
    "@type": "Person",
    name: "Мари Алекс",
    jobTitle: "Бренд-дизайнер, иллюстратор",
    image: "https://alexmaridesign.ru/assets/mari-portrait.webp",
    url: "https://alexmaridesign.ru/",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Услуги",
    itemListElement: [
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Айдентика / ребрендинг",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 150000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Дизайн мерча",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 20000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Линейка мерча",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 45000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Дизайн упаковки",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 20000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Оформление соцсетей",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 45000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Контент для соцсетей",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 5000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Печатная продукция",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 10000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Дизайн приложений",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 60000,
          priceCurrency: "RUB",
        },
      },
      {
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Авторские иллюстрации",
        },
        priceCurrency: "RUB",
        priceSpecification: {
          "@type": "PriceSpecification",
          minPrice: 15000,
          priceCurrency: "RUB",
        },
      },
    ],
  },
};
