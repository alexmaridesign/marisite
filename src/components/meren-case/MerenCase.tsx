import { MerenMotion } from "./MerenMotion";
import { Art, Block, Orbits, Panel, Pill, Shape, Text, Ticker } from "./layout";

const ICONS = [
  { name: "Стандартная", file: "icon-default.webp", d: [756, 1424, 219.9], m: [36, 555, 140] },
  { name: "Тёмная тема", file: "icon-dark.webp", d: [1049, 1424, 219.9], m: [199, 555, 140] },
  { name: "8 марта", file: "icon-spring.webp", d: [756, 1719.8, 219.9], m: [36, 743, 140] },
  { name: "Новый год", file: "icon-new-year.webp", d: [1049, 1719.8, 219.9], m: [199, 743, 140] },
] as const;
const ICON_LABELS = [
  { d: [756, 1660, 219.9], m: [36, 704, 140] },
  { d: [1049, 1660, 219.9], m: [199, 704, 140] },
  { d: [756, 1956, 219.9], m: [36, 892, 140] },
  { d: [1049, 1956, 219.9], m: [199, 892, 140] },
] as const;

const MOODS = [
  { name: "Задумался", file: "mascot-thinking.svg", size: [201, 257], d: [94.5, 8369.4, 201], m: [43, 92, 118] },
  { name: "Отдыхает", file: "mascot-resting.svg", size: [246, 244], d: [421, 8382.6, 246], m: [208, 104, 140] },
  { name: "Волнуется", file: "mascot-worried.svg", size: [193, 264], d: [796.5, 8362.9, 193], m: [45, 312, 114] },
  { name: "Радуется", file: "mascot-happy.svg", size: [253, 251], d: [1115.5, 8375.8, 253], m: [207, 329, 140] },
] as const;
const MOOD_LABELS = [
  { d: [95, 8653, 201], m: [28, 254, 148] },
  { d: [443.5, 8653, 201], m: [204, 254, 148] },
  { d: [792.5, 8653, 201], m: [28, 478, 148] },
  { d: [1142, 8653, 201], m: [203, 478, 148] },
] as const;

const AVATARS = ["avatar-grey.webp", "avatar-white.webp", "avatar-pink.webp", "avatar-wave.webp"];

export function MerenCase() {
  return (
    <article className="meren-case">
      <MerenMotion />
      <div className="meren-board">
        <Block y={0} h={1250} mh={812}>
          <Panel d={[16, 16, 1408, 820]} m={[8, 0, 359, 428]} tone="blue" radius={52}>
            <Orbits
              center={[720, 566]}
              phoneCenter={[250, 300]}
              sizes={[
                [680, 639],
                [873, 821],
                [1066, 1002],
                [1259, 1183],
                [1452, 1365],
                [1645, 1546],
                [1838, 1728],
              ]}
            />
          </Panel>
          <Pill d={[50, 45]} m={[22, 16]} tone="sky">
            Дизайн приложения
          </Pill>
          <Pill d={[1300, 45]} m={[300, 16]} tone="sky">
            PWA
          </Pill>
          <h1 className="meren-heading">
            <Art
              name="wordmark.svg"
              size={[1337, 135]}
              alt="Meren Coffee"
              eager
              d={[51, 136, 1337]}
              m={[24, 62, 327]}
            />
          </h1>
          <Art
            name="mascot-wave.svg"
            intro="left"
            step={3}
            loop="sway"
            size={[355, 368]}
            eager
            d={[106, 468, 355]}
            m={[16, 272, 150]}
          />
          <Art
            name="spark.svg"
            intro="pop"
            step={9}
            loop="glint"
            size={[78, 81]}
            eager
            d={[408, 329, 78]}
            m={[126, 246, 26]}
          />
          <Art
            name="spark.svg"
            intro="pop"
            step={12}
            loop="glint"
            size={[78, 81]}
            eager
            d={[1269, 670, 112]}
            m={[340, 386, 24]}
          />
          <Pill intro="pop" step={6} loop="float" d={[1171.5, 350.5]} m={[76, 124]} tone="white" turn={-7}>
            Кофе с собой
          </Pill>
          <Pill intro="pop" step={8} loop="float" d={[1134, 459]} m={[56, 160]} tone="white" turn={13}>
            Акции
          </Pill>
          <Pill intro="pop" step={10} loop="float" d={[1235.4, 559.4]} m={[82, 198]} tone="white" turn={-10}>
            Личный кабинет
          </Pill>
          <Pill intro="pop" step={12} loop="float" d={[1115.7, 690.3]} m={[70, 236]} tone="white" turn={-10}>
            Мерч и дрипы
          </Pill>
          <Art
            name="phone-home.webp"
            intro="rise"
            size={[957, 1652]}
            alt="Главный экран: сезонный стакан, разделы меню и карточки напитков"
            eager
            d={[491.1, 286.2, 478]}
            m={[132, 112, 236]}
          />
          <Text as="h2" look="display" size={[79, 44]} d={[47, 911]} m={[24, 540]}>
            {"Кофейня\nв\u00a0кармане"}
          </Text>
          <Text size={[25, 17]} d={[968, 940]} m={[24, 634, 327]}>
            {"В\u00a0Meren Coffee можно выбрать\nкофейню, собрать напиток\nи\u00a0оплатить заказ до\u00a0прихода."}
          </Text>
          <Panel d={[0, 1119, 1440, 104]} m={[0, 728, 375, 60]} tone="ink" radius={0}>
            <Ticker />
          </Panel>
        </Block>

        <Block y={1250} h={892} mh={940}>
          <Art name="curls.svg" size={[206, 878]} d={[1218, 1250, 206]} m={[277, 540, 98]} />
          <Art
            name="spark.svg"
            enter="pop"
            step={5}
            loop="glint"
            size={[78, 81]}
            d={[1261, 1940.4, 142.7]}
            m={[318, 868, 46]}
            turn={[-11, -11]}
          />
          <Panel d={[16, 1250, 594, 878]} m={[8, 0, 359, 531]} tone="grey" radius={46}>
            <Orbits
              center={[316, 1880]}
              phoneCenter={[188, 380]}
              sizes={[
                [478, 478],
                [612, 612],
                [746, 746],
                [880, 880],
                [1014, 1014],
              ]}
            />
            <Art
              name="phone-desktop.webp"
              enter="rise"
              size={[1141, 1277]}
              alt="Папка с приложениями на экране телефона, среди них Meren Coffee"
              d={[39.7, 1489.7, 570.3]}
              m={[22.3, 144.8, 344.7]}
            />
            <Art
              name="app-icon.webp"
              enter="drop"
              step={5}
              drift={-50}
              size={[523, 523]}
              alt="Иконка приложения: логотип и маскот на жёлтом фоне"
              d={[314, 1705.6, 261.2]}
              m={[188, 275.3, 157.9]}
            />
          </Panel>
          <Pill d={[52, 1283]} m={[22, 16]}>
            Иконка приложения
          </Pill>
          <Text as="h2" look="display" size={[79, 46]} d={[48, 1367]} m={[22, 62]}>
            {"На экране\nтелефона"}
          </Text>
          {ICONS.map((icon, index) => (
            <span className="meren-heading" key={icon.name}>
              <Art
                name={icon.file}
                size={[660, 660]}
                alt={`Иконка приложения: ${icon.name}`}
                enter="pop"
                step={index * 2}
                d={icon.d}
                m={icon.m}
              />
              <Text as="span" look="label" center size={[18, 14]} {...ICON_LABELS[index]!}>
                {icon.name}
              </Text>
            </span>
          ))}
        </Block>

        <Block y={2142} h={1008} mh={948}>
          <Panel d={[16, 2142, 1408, 994]} m={[8, 0, 359, 936]} tone="blue" radius={46}>
            <Orbits
              center={[721, 2716]}
              phoneCenter={[188, 520]}
              sizes={[
                [646, 710],
                [844, 864],
                [1042, 1018],
                [1240, 1172],
                [1438, 1326],
                [1636, 1480],
                [1834, 1634],
              ]}
            />
          </Panel>
          <Pill d={[52, 2174]} m={[22, 16]} tone="white">
            Регистрация
          </Pill>
          <Art name="mark-white.svg" size={[38, 26]} d={[1337, 2191, 38]} m={[329, 23, 24]} />
          <Text as="h2" look="display" size={[90, 42]} d={[51, 2271.7]} m={[22, 62]}>
            Первый вход
          </Text>
          <Art
            name="phone-login.webp"
            enter="rise"
            size={[679, 1366]}
            alt="Экран входа: телефон, Telegram, ВКонтакте или почта"
            d={[87.3, 2404, 339.3]}
            m={[12, 122, 194]}
          />
          <Art
            name="phone-signup.webp"
            enter="rise"
            step={4}
            size={[679, 1366]}
            alt="Экран регистрации: имя и почта или номер телефона"
            d={[553.3, 2404, 339.3]}
            m={[169, 326, 194]}
          />
          <Art
            name="phone-sms.webp"
            enter="rise"
            step={8}
            size={[679, 1366]}
            alt="Экран с кодом из СМС и отдыхающим маскотом"
            d={[1019.3, 2404, 339.3]}
            m={[12, 530, 194]}
          />
          <Art
            name="arrow.svg"
            enter="draw"
            step={6}
            size={[119, 44]}
            d={[427.8, 2716.2, 118.4]}
            m={[214, 280, 62]}
            turn={[0, 40]}
          />
          <Art
            name="arrow-loop.svg"
            enter="draw"
            step={10}
            size={[119, 67]}
            d={[893.8, 2693.2, 118.4]}
            m={[222, 738, 62]}
            turn={[0, 140]}
          />
        </Block>

        <Block y={3150} h={1074} mh={1064}>
          <Panel d={[16, 3150, 1408, 1060]} m={[8, 0, 359, 1052]} tone="lilac" radius={47}>
            <Orbits
              center={[375, 3842]}
              phoneCenter={[188, 340]}
              sizes={[
                [580, 626],
                [720, 778],
                [860, 929],
              ]}
            />
          </Panel>
          <Pill d={[52, 3182]} m={[22, 16]} tone="white">
            Меню
          </Pill>
          <Art name="mark-white.svg" size={[38, 26]} d={[1337, 3199, 38]} m={[329, 23, 24]} />
          <Text as="h2" look="display" size={[90, 47]} d={[54, 3281]} m={[22, 62, 320]}>
            {"Собрать свой\u00a0кофе"}
          </Text>
          <Art
            name="phone-product.webp"
            enter="rise"
            dealer
            size={[917, 1642]}
            alt="Карточка напитка: состав, добавки, размер и цена"
            d={[91.4, 3389.5, 458]}
            m={[62, 160, 250]}
          />
          <Text as="h3" look="title" size={[56, 30]} d={[721, 3441]} m={[24, 626]}>
            {"Любите с\u00a0корицей\nв\u00a0четверг?"}
          </Text>
          <Text size={[26, 17]} d={[723, 3559]} m={[24, 692, 327]}>
            {"В\u00a0карточке напитка можно поменять\nразмер, выбрать молоко и\u00a0добавить сироп."}
          </Text>
          <Art
            name="extra-milk.webp"
            enter="deal"
            step={1}
            size={[415, 461]}
            alt="Молоко"
            d={[717, 3711.9, 207.1]}
            m={[20, 778, 112]}
          />
          <Art
            name="extra-syrup.webp"
            enter="deal"
            step={4}
            size={[402, 450]}
            alt="Сиропы"
            d={[890.4, 3701, 200.7]}
            m={[126, 772, 109]}
          />
          <Art
            name="extra-more.webp"
            enter="deal"
            step={7}
            size={[402, 450]}
            alt="Допы"
            d={[1104, 3718.2, 200.7]}
            m={[242, 780, 109]}
          />
          <Art
            name="size-price.webp"
            enter="right"
            step={2}
            size={[1416, 473]}
            alt="Размеры S, M и L, цена 369 ₽"
            d={[660.1, 3973.7, 707.8]}
            m={[-11, 890, 397]}
          />
          <Art
            name="mascot-sitting.svg"
            enter="drop"
            step={3}
            drift={-40}
            size={[213, 193]}
            front
            d={[491, 4093.3, 213]}
            m={[196, 995, 112]}
          />
        </Block>

        <Block y={4224} h={961} mh={820}>
          <Panel d={[16, 4224, 1408, 947]} m={[8, 0, 359, 808]} tone="ink" radius={48} />
          <Art name="mark-white.svg" size={[38, 26]} d={[1337, 4273, 38]} m={[329, 23, 24]} />
          <Pill d={[54, 4256]} m={[22, 16]} tone="yellow">
            {"Заказ с\u00a0собой"}
          </Pill>
          <Text as="h2" look="display" light size={[90, 58]} d={[57, 4493.7]} m={[22, 66]}>
            {"На\u00a0баре"}
          </Text>
          <Text light size={[26, 17]} d={[64, 4584]} m={[24, 136, 327]}>
            {"После оплаты гость видит\nномер заказа, адрес кофейни\nи\u00a0время ожидания."}
          </Text>
          <Art
            name="mascot-hammock.svg"
            enter="left"
            loop="sway"
            size={[310, 286]}
            d={[107, 4748, 310]}
            m={[20, 236, 150]}
          />
          <Art
            name="phone-cart.webp"
            enter="rise"
            size={[760, 1312]}
            alt="Корзина: напиток, круассан и оплата через СБП"
            d={[600.1, 4461.2, 379.6]}
            m={[10, 414, 214]}
          />
          <Art
            name="phone-order.webp"
            enter="right"
            step={3}
            size={[780, 1437]}
            alt="Заказ оформлен: номер, адрес кофейни и время ожидания"
            d={[982, 4326.9, 389.6]}
            m={[166, 222, 200]}
          />
        </Block>

        <Block y={5185} h={878} mh={908}>
          <Panel d={[16, 5185, 1408, 864]} m={[8, 0, 359, 896]} tone="lilac" radius={46}>
            <Art name="mark-lilac.svg" size={[1471, 1006]} d={[-13, 5139, 1471]} m={[-190, 150, 900]} />
          </Panel>
          <Art name="mark-white.svg" size={[38, 26]} d={[1337, 5234, 38]} m={[329, 23, 24]} />
          <Pill d={[52, 5218]} m={[22, 16]}>
            Личный кабинет
          </Pill>
          <Text as="h2" look="display" size={[90, 54]} d={[52, 5419]} m={[22, 66]}>
            {"мне как\nобычно"}
          </Text>
          <Text size={[26, 17]} d={[57, 5601]} m={[24, 182, 327]}>
            {"В\u00a0истории можно найти прошлый заказ,\nпроверить состав и\u00a0повторить его."}
          </Text>
          <Art
            name="phone-repeat.webp"
            enter="right"
            step={3}
            size={[767, 1413]}
            alt="Прошлый заказ с составом и кнопкой повтора"
            d={[1011.8, 5326.3, 383]}
            m={[166, 510, 196]}
          />
          <Art
            name="phone-account.webp"
            enter="rise"
            size={[774, 1458]}
            alt="Личный кабинет: аватар с маскотом и история заказов"
            d={[628.1, 5230.1, 386.9]}
            m={[10, 380, 206]}
          />
          <Art
            name="repeat-card.webp"
            enter="left"
            step={2}
            size={[1076, 247]}
            alt="Карточка из истории: латте малиновый пирог, 329 ₽, кнопка «Повторить»"
            d={[44.1, 5701.6, 537.7]}
            m={[20, 274, 330]}
          />
        </Block>

        <Block y={6063} h={811} mh={838}>
          <Panel d={[16, 6063, 698, 797]} m={[8, 0, 359, 410]} tone="yellow" radius={45}>
            <Orbits
              center={[365, 6534]}
              phoneCenter={[188, 242]}
              sizes={[
                [532, 532],
                [682, 646],
                [832, 760],
                [982, 874],
              ]}
            />
          </Panel>
          <Pill d={[50, 6095]} m={[22, 16]}>
            {"Без сети"}
          </Pill>
          <Art
            name="phone-offline.webp"
            enter="rise"
            size={[794, 1371]}
            alt="Экран «Нет интернета» с маскотом и кнопкой «Попробовать снова»"
            d={[168, 6155.2, 396.7]}
            m={[92, 40, 212]}
          />
          <Art
            name="mascot-thinking.svg"
            enter="left"
            step={4}
            size={[201, 257]}
            d={[51, 6531, 216]}
            m={[24, 236, 118]}
          />
          <Panel d={[728, 6063, 696, 797]} m={[8, 418, 359, 408]} tone="lilac" radius={45} />
          <Text as="h2" look="display" center size={[72, 44]} d={[728, 6140, 696]} m={[8, 440, 359]}>
            {"На\u00a0связи"}
          </Text>
          <Text center size={[26, 16]} d={[728, 6216, 696]} m={[24, 494, 327]}>
            {"Уточнить статус заказа можно\nв\u00a0чате с\u00a0поддержкой."}
          </Text>
          <Art
            name="phone-support.webp"
            enter="rise"
            size={[1228, 984]}
            alt="Чат поддержки: гость спрашивает про заказ, кофейня отвечает, что капучино уже на баре"
            d={[769, 6343, 614]}
            m={[29, 560, 317]}
          />
          <Shape name="edge" d={[755, 6343, 647, 2]} m={[22, 560, 331, 2]} />
        </Block>

        <Block y={6874} h={576} mh={262}>
          <Panel d={[16, 6874, 1408, 560]} m={[8, 0, 359, 250]} tone="ink" radius={40}>
            <Art
              name="cups.webp"
              enter="rise"
              size={[2112, 955]}
              alt="Чёрные и жёлтые бумажные стаканы с логотипом Meren Coffee"
              d={[16, 6837, 1408]}
              m={[-92, 0, 560]}
            />
          </Panel>
        </Block>

        <Block y={7450} h={724} mh={742}>
          <Panel d={[16, 7450, 1408, 710]} m={[8, 0, 359, 718]} tone="grey" radius={46} />
          <Pill d={[50, 7483]} m={[22, 16]}>
            Разработка маскота
          </Pill>
          <Text as="h2" look="display" size={[90, 50]} d={[50, 7575]} m={[22, 62]}>
            {"От\u00a0цветка\nк\u00a0маскоту"}
          </Text>
          <Text size={[23, 17]} d={[56, 7771]} m={[24, 172, 327]}>
            {
              "Маскота разработали для\u00a0приложения\nMeren Coffee. За\u00a0основу взяли цветок\nвесеннего спешла и\u00a0фирменный\nжёлтый цвет кофейни."
            }
          </Text>
          <Art name="flower.svg" enter="pop" size={[106, 98]} d={[80, 7948, 106]} m={[44, 296, 72]} />
          <Text as="span" size={[46, 34]} d={[213, 7975]} m={[150, 312]}>
            +
          </Text>
          <Art
            name="brand-graphic.svg"
            enter="pop"
            step={3}
            size={[148, 115]}
            d={[271, 7944, 148]}
            m={[206, 290, 100]}
          />
          <Text as="span" size={[49, 34]} d={[446, 7969]} m={[324, 312]}>
            →
          </Text>
          <Text as="span" look="label" size={[19, 14]} d={[57, 8065]} m={[24, 378]}>
            Весенний спешл
          </Text>
          <Text as="span" look="label" size={[19, 14]} d={[271, 8065]} m={[202, 378]}>
            Графика бренда
          </Text>
          <Panel d={[552, 7476, 846, 658]} m={[18, 418, 339, 288]} tone="paper" radius={30} />
          <Art
            name="mascot-sketch.webp"
            enter="rise"
            step={2}
            size={[1724, 1150]}
            alt="Карандашные наброски маскота: анфас, повороты, глаза и жест рукой"
            d={[575, 7544, 782]}
            m={[21, 430, 333]}
          />
          <Shape name="swatches" d={[1264, 8081, 116, 23]} m={[266, 678, 70, 14]}>
            <i />
            <i />
            <i />
            <i />
          </Shape>
        </Block>

        <Block y={8174} h={574} mh={530}>
          <Text as="h2" look="display" size={[65, 36]} d={[47, 8203.3]} m={[22, 6]}>
            {"мимика и\u00a0жесты"}
          </Text>
          <Shape name="ground" d={[40, 8626, 1358, 1]} m={[24, 243, 327, 1]} />
          <Shape name="ground" d={[40, 8626, 1358, 1]} m={[24, 467, 327, 1]} />
          {MOODS.map((mood, index) => (
            <span className="meren-heading" key={mood.name}>
              <Art name={mood.file} size={mood.size} enter="drop" step={index * 2} d={mood.d} m={mood.m} />
              <Text as="span" look="label" center size={[23, 16]} {...MOOD_LABELS[index]!}>
                {mood.name}
              </Text>
            </span>
          ))}
        </Block>

        <Block y={8748} h={512} mh={672}>
          <Panel d={[16, 8748, 1408, 496]} m={[8, 0, 359, 660]} tone="ink" radius={45}>
            <Art name="mark-ink.svg" size={[1042, 934]} d={[444.3, 8529.1, 1041.5]} m={[-160, 110, 700]} />
          </Panel>
          <Text as="h2" look="display" light size={[55, 40]} d={[49, 8882]} m={[22, 24]}>
            {"В\u00a0приложении"}
          </Text>
          <Text light size={[26, 17]} d={[53, 8936]} m={[24, 76, 327]}>
            {
              "Герой встречает гостя на\u00a0заставке.\nВ\u00a0личном кабинете можно выбрать\nего портрет для\u00a0своего профиля."
            }
          </Text>
          {AVATARS.map((avatar, index) => (
            <Art
              key={avatar}
              name={avatar}
              size={[152, 152]}
              enter="pop"
              step={index}
              d={[49 + index * 121, 9091, 78.9]}
              m={[24 + index * 64, 184, 52]}
            />
          ))}
          <Art
            name="phone-splash.webp"
            enter="rise"
            size={[439, 883]}
            alt="Заставка: логотип и маскот на жёлтом фоне"
            d={[623.3, 8764.7, 219.1]}
            m={[18, 262, 168]}
          />
          <Text as="span" look="label" light center size={[18, 14]} d={[631, 9206, 200]} m={[18, 612, 168]}>
            Заставка
          </Text>
          <Art
            name="phone-profile.webp"
            enter="rise"
            step={3}
            size={[439, 883]}
            alt="Личный кабинет с портретом маскота"
            d={[1027.3, 8764.7, 219.1]}
            m={[189, 262, 168]}
          />
          <Text as="span" look="label" light center size={[18, 14]} d={[1035, 9206, 200]} m={[189, 612, 168]}>
            Личный кабинет
          </Text>
        </Block>

        <Block y={9260} h={305} mh={118}>
          <Panel d={[16, 9260, 1408, 287]} m={[8, 0, 359, 110]} tone="yellow" radius={43} />
          <Art name="wordmark.svg" enter="rise" size={[1337, 135]} d={[55, 9331, 1328]} m={[28, 39, 319]} />
        </Block>
      </div>
    </article>
  );
}
