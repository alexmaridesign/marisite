// Sketchbook pages in reading order. Drawings fill the page;
// fit: "contain" keeps small artwork centered on paper. Files live in public/assets/sketchbook.
export type SketchbookPage = { src: string; alt: string; fit?: "contain" };

export const SKETCHBOOK_PAGES: SketchbookPage[] = [
  { src: "/assets/sketchbook/sketch-01-sea-window.webp", alt: "Открытое окно с видом на море" },
  { src: "/assets/sketchbook/sketch-02-swimwear.webp", alt: "Купальники, панама и надувной круг" },
  { src: "/assets/sketchbook/sketch-03-beach-blanket.webp", alt: "Покрывало на пляже с сумкой и панамой" },
  { src: "/assets/sketchbook/sketch-04-gelato-cart.webp", alt: "Тележка с мороженым у моря" },
  { src: "/assets/sketchbook/sketch-05-sea-rocks.webp", alt: "Плед на скалах у моря" },
  { src: "/assets/sketchbook/sketch-06-summer-outfit.webp", alt: "Летний комплект, панама и акварель" },
  { src: "/assets/sketchbook/sketch-07-suitcase.webp", alt: "Раскрытый чемодан с детскими вещами" },
  { src: "/assets/sketchbook/sketch-08-bicycle.webp", alt: "Велосипед и красный летний костюм" },
  { src: "/assets/sketchbook/sketch-09-picnic.webp", alt: "Пикник под розовым зонтом" },
  { src: "/assets/sketchbook/sketch-10-pink-outfit.webp", alt: "Розовая блузка, сандалии и корзина" },
  { src: "/assets/sketchbook/sketch-11-easter-table.webp", alt: "Пасхальный стол с кроликом и вербой" },
  { src: "/assets/sketchbook/sketch-12-field-window.webp", alt: "Окно с видом на поле и деревню" },
  { src: "/assets/sketchbook/sketch-13-autumn-city.webp", alt: "Осенний город с высоткой" },
  { src: "/assets/sketchbook/sketch-14-autumn-table.webp", alt: "Столик с чаем у окна осенью" },
  { src: "/assets/sketchbook/sketch-15-autumn-outfit.webp", alt: "Осенний комплект с зонтом и листьями" },
  { src: "/assets/sketchbook/sketch-16-autumn-pajamas.webp", alt: "Пижама, фотоаппарат и осенние листья" },
  { src: "/assets/sketchbook/sketch-17-book-stack.webp", alt: "Стопка книг на зелёном фоне" },
  { src: "/assets/sketchbook/sketch-18-pajamas-door.webp", alt: "Пижама на дверце шкафа" },
  { src: "/assets/sketchbook/sketch-19-wardrobe.webp", alt: "Шкаф с платьями и плюшевым зайцем" },
];
