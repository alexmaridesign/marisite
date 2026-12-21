import { Art, Block, Orbits, Panel, Pill, Shape, Text } from "./layout";

const TICKER = [
  { avatar: "avatar-grey.webp", x: -64 },
  { avatar: "avatar-white.webp", x: 321 },
  { avatar: "avatar-pink.webp", x: 706 },
  { avatar: "avatar-wave.webp", x: 1091 },
];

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
          <Pill d={[50, 45]} m={[22, 16]}>
            Дизайн приложения
          </Pill>
          <Pill d={[1260, 45]} m={[300, 16]} tone="yellow">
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
          <Art name="mascot-wave.svg" size={[355, 368]} eager d={[106, 468, 355]} m={[16, 272, 150]} />
          <Art name="spark.svg" size={[78, 81]} eager d={[408, 329, 78]} m={[126, 246, 26]} />
          <Art name="spark.svg" size={[78, 81]} eager d={[1269, 670, 112]} m={[340, 386, 24]} />
          <Pill d={[1171.5, 350.5]} m={[76, 124]} tone="white" turn={-7}>
            Кофе с собой
          </Pill>
          <Pill d={[1171, 452]} m={[56, 160]} tone="white" turn={13}>
            Акции
          </Pill>
          <Pill d={[1218, 562.6]} m={[82, 198]} tone="white" turn={-10}>
            Личный кабинет
          </Pill>
          <Pill d={[1114, 690.6]} m={[70, 236]} tone="white" turn={-10}>
            Мерч и дрипы
          </Pill>
          <Art
            name="phone-home.webp"
            size={[957, 1652]}
            alt="Главный экран: сезонный стакан, разделы меню и карточки напитков"
            eager
            d={[491.1, 286.2, 478]}
            m={[132, 112, 236]}
          />
          <Text as="h2" look="display" size={[79, 44]} d={[47, 911]} m={[24, 540]}>
            {"Кофейня\nв\u00a0кармане"}
          </Text>
          <Text size={[25, 17]} d={[968, 937]} m={[24, 634, 327]}>
            {"В\u00a0Meren Coffee можно выбрать\nкофейню, собрать напиток\nи\u00a0оплатить заказ до\u00a0прихода."}
          </Text>
          <Panel d={[0, 1119, 1440, 104]} m={[0, 728, 375, 60]} tone="ink" radius={0}>
            {TICKER.map(({ avatar, x }) => (
              <span className="meren-heading" key={x}>
                <Art name={avatar} size={[152, 152]} d={[x, 1132, 76]} m={[x * 0.56, 736, 44]} />
                <Art
                  name="wordmark-yellow.svg"
                  size={[253, 26]}
                  d={[x + 96, 1160, 253]}
                  m={[(x + 96) * 0.56, 751, 142]}
                />
              </span>
            ))}
          </Panel>
        </Block>

        <Block y={1250} h={892} mh={1036}>
          <Panel d={[16, 1250, 594, 878]} m={[8, 0, 359, 531]} tone="pink" radius={46}>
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
              size={[1141, 1277]}
              alt="Папка с приложениями на экране телефона, среди них Meren Coffee"
              d={[39.7, 1489.7, 570.3]}
              m={[22.3, 144.8, 344.7]}
            />
            <Art
              name="app-icon.webp"
              size={[523, 523]}
              alt="Иконка приложения: логотип и маскот на жёлтом фоне"
              d={[314, 1705.6, 261.2]}
              m={[188, 275.3, 157.9]}
            />
          </Panel>
          <Pill d={[52, 1283]} m={[22, 16]}>
            Иконка приложения
          </Pill>
          <Text as="h2" look="display" size={[80, 46]} d={[48, 1367]} m={[22, 62]}>
            {"На экране\nтелефона"}
          </Text>
          <Panel d={[624, 1250, 800, 878]} m={[8, 539, 359, 485]} tone="sand" radius={46} />
          <Text as="h2" look="display" size={[61, 40]} d={[659, 1284]} m={[24, 558]}>
            Установка
          </Text>
          <Pill d={[796, 1395]} m={[78, 620]}>
            iOS
          </Pill>
          <Pill d={[1155, 1395]} m={[244, 620]}>
            Android
          </Pill>
          <Art
            name="phone-install-ios.webp"
            size={[674, 1357]}
            alt="Инструкция: как установить приложение на iPhone"
            d={[667.4, 1444.2, 337]}
            m={[15, 660, 170]}
          />
          <Art
            name="phone-install-android.webp"
            size={[674, 1357]}
            alt="Инструкция: как установить приложение на Android"
            d={[1049.4, 1444.2, 337]}
            m={[190, 660, 170]}
          />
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
          <Art name="mark.svg" size={[69, 48]} d={[1306, 2180, 69]} m={[310, 20, 40]} />
          <Text as="h2" look="display" size={[91, 42]} d={[51, 2264]} m={[22, 62]}>
            Первый вход
          </Text>
          <Art name="spark.svg" size={[78, 81]} d={[956, 2228, 114]} m={[270, 200, 54]} />
          <Art name="spark.svg" size={[78, 81]} d={[444, 2479, 43]} m={[60, 512, 30]} />
          <Art
            name="phone-login.webp"
            size={[679, 1366]}
            alt="Экран входа: телефон, Telegram, ВКонтакте или почта"
            d={[87.3, 2404, 339.3]}
            m={[12, 122, 194]}
          />
          <Art
            name="phone-signup.webp"
            size={[679, 1366]}
            alt="Экран регистрации: имя и почта или номер телефона"
            d={[553.3, 2404, 339.3]}
            m={[169, 326, 194]}
          />
          <Art
            name="phone-sms.webp"
            size={[679, 1366]}
            alt="Экран с кодом из СМС и отдыхающим маскотом"
            d={[1019.3, 2404, 339.3]}
            m={[12, 530, 194]}
          />
          <Art name="arrow.svg" size={[119, 44]} d={[427.8, 2716.2, 118.4]} m={[214, 280, 62]} turn={[0, 40]} />
          <Art name="arrow.svg" size={[119, 44]} d={[893.8, 2716.2, 118.4]} m={[222, 738, 62]} turn={[0, 140]} />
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
          <Art name="mark.svg" size={[69, 48]} d={[1306, 3187.9, 69]} m={[310, 20, 40]} />
          <Text as="h2" look="display" size={[87, 47]} d={[54, 3277]} m={[22, 62, 320]}>
            {"Собрать свой\u00a0кофе"}
          </Text>
          <Art
            name="phone-product.webp"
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
          <Art name="extra-milk.webp" size={[415, 461]} alt="Молоко" d={[717, 3711.9, 207.1]} m={[20, 778, 112]} />
          <Art name="extra-syrup.webp" size={[402, 450]} alt="Сиропы" d={[890.4, 3701, 200.7]} m={[126, 772, 109]} />
          <Art name="extra-more.webp" size={[402, 450]} alt="Допы" d={[1104, 3718.2, 200.7]} m={[242, 780, 109]} />
          <Art
            name="size-price.webp"
            size={[1416, 473]}
            alt="Размеры S, M и L, цена 369 ₽"
            d={[660.1, 3973.7, 707.8]}
            m={[-11, 890, 397]}
          />
          <Art name="mascot-sitting.svg" size={[213, 193]} front d={[491, 4093.3, 213]} m={[196, 995, 112]} />
        </Block>

        <Block y={4224} h={961} mh={820}>
          <Panel d={[16, 4224, 1408, 947]} m={[8, 0, 359, 808]} tone="ink" radius={48} />
          <Pill d={[54, 4256]} m={[22, 16]} tone="yellow">
            {"Заказ с\u00a0собой"}
          </Pill>
          <Text as="h2" look="display" light size={[113, 58]} d={[57, 4413]} m={[22, 66]}>
            {"На\u00a0баре"}
          </Text>
          <Text light size={[28, 17]} d={[64, 4569]} m={[24, 136, 327]}>
            {"После оплаты гость видит\nномер заказа, адрес кофейни\nи\u00a0время ожидания."}
          </Text>
          <Art name="mascot-hammock.svg" size={[310, 286]} d={[107, 4802, 310]} m={[20, 236, 150]} />
          <Art
            name="phone-cart.webp"
            size={[760, 1312]}
            alt="Корзина: напиток, круассан и оплата через СБП"
            d={[600.1, 4461.2, 379.6]}
            m={[10, 414, 214]}
          />
          <Art
            name="phone-order.webp"
            size={[780, 1437]}
            alt="Заказ оформлен: номер, адрес кофейни и время ожидания"
            d={[982, 4326.9, 389.6]}
            m={[166, 222, 200]}
          />
        </Block>

        <Block y={5185} h={878} mh={960}>
          <Panel d={[16, 5185, 1408, 864]} m={[8, 0, 359, 948]} tone="lilac" radius={46} />
          <Pill d={[52, 5218]} m={[22, 16]}>
            Личный кабинет
          </Pill>
          <Text as="h2" look="display" size={[90, 54]} d={[52, 5336]} m={[22, 66]}>
            {"мне как\nобычно"}
          </Text>
          <Text size={[26, 17]} d={[57, 5563]} m={[24, 182, 327]}>
            {"В\u00a0истории можно найти прошлый заказ,\nпроверить состав и\u00a0повторить его."}
          </Text>
          <Art
            name="phone-repeat.webp"
            size={[767, 1413]}
            alt="Прошлый заказ с составом и кнопкой повтора"
            d={[1011.8, 5312.8, 383]}
            m={[166, 562, 196]}
          />
          <Art
            name="phone-account.webp"
            size={[774, 1458]}
            alt="Личный кабинет: аватар с маскотом и история заказов"
            d={[628.1, 5216.6, 386.9]}
            m={[10, 432, 206]}
          />
          <Art
            name="repeat-card.webp"
            size={[1080, 310]}
            alt="Карточка из истории: латте малиновый пирог, 329 ₽, кнопка «Повторить»"
            d={[43.2, 5712.7, 539.6]}
            m={[20, 274, 330]}
          />
          <Art name="mascot-happy.svg" size={[253, 251]} d={[443, 5829, 209]} m={[230, 352, 118]} />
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
            Ошибка 404
          </Pill>
          <Art
            name="phone-404.webp"
            size={[794, 1371]}
            alt="Экран ошибки 404 с маскотом"
            d={[168, 6155.2, 396.7]}
            m={[92, 40, 212]}
          />
          <Art name="mascot-thinking.svg" size={[201, 257]} d={[51, 6531, 216]} m={[24, 236, 118]} />
          <Panel d={[728, 6063, 696, 797]} m={[8, 418, 359, 408]} tone="lilac" radius={45} />
          <Text as="h2" look="display" center size={[72, 44]} d={[728, 6134, 696]} m={[8, 440, 359]}>
            {"На\u00a0связи"}
          </Text>
          <Text center size={[26, 16]} d={[728, 6212, 696]} m={[24, 494, 327]}>
            {"Связаться с\u00a0кофейней можно через\nTelegram, ВКонтакте или\u00a0почту."}
          </Text>
          <Art
            name="phone-contact.webp"
            size={[1228, 984]}
            alt="Обратная связь: Telegram, ВКонтакте и почта"
            d={[769, 6343, 614]}
            m={[29, 560, 317]}
          />
          <Shape name="edge" d={[755, 6343, 647, 2]} m={[22, 560, 331, 2]} />
        </Block>

        <Block y={6874} h={576} mh={621}>
          <Art
            name="cups.webp"
            size={[1692, 1120]}
            alt="Чёрные и жёлтые бумажные стаканы с логотипом Meren Coffee"
            d={[16, 6874, 846]}
            m={[8, 0, 359]}
          />
          <Art
            name="cup-sakura.webp"
            size={[1096, 1120]}
            alt="Розовый сезонный стакан среди цветущей сакуры"
            d={[876, 6874, 548]}
            m={[8, 246, 359]}
          />
        </Block>

        <Block y={7450} h={724} mh={742}>
          <Panel d={[16, 7450, 1408, 710]} m={[8, 0, 359, 718]} tone="grey" radius={46} />
          <Pill d={[50, 7483]} m={[22, 16]}>
            Разработка маскота
          </Pill>
          <Text as="h2" look="display" size={[85, 50]} d={[50, 7567]} m={[22, 62]}>
            {"От\u00a0цветка\nк\u00a0маскоту"}
          </Text>
          <Text size={[23, 17]} d={[56, 7771]} m={[24, 172, 327]}>
            {
              "Маскота разработали для\u00a0приложения\nMeren Coffee. За\u00a0основу взяли цветок\nвесеннего спешла и\u00a0фирменный\nжёлтый цвет кофейни."
            }
          </Text>
          <Art name="flower.svg" size={[106, 98]} d={[71, 7965, 106]} m={[44, 296, 72]} />
          <Text as="span" look="label" size={[46, 34]} d={[210, 7975]} m={[150, 312]}>
            +
          </Text>
          <Art name="brand-graphic.svg" size={[148, 115]} d={[273, 7961, 148]} m={[206, 290, 100]} />
          <Text as="span" look="label" size={[49, 34]} d={[459, 7969]} m={[324, 312]}>
            →
          </Text>
          <Text as="span" look="label" size={[19, 14]} d={[57, 8082]} m={[24, 378]}>
            Весенний спешл
          </Text>
          <Text as="span" look="label" size={[19, 14]} d={[268, 8082]} m={[202, 378]}>
            Графика бренда
          </Text>
          <Panel d={[526, 7476, 872, 658]} m={[18, 418, 339, 288]} tone="paper" radius={30} />
          <Art
            name="mascot-sketch.webp"
            size={[1724, 1150]}
            alt="Карандашные наброски маскота: анфас, повороты, глаза и жест рукой"
            d={[531, 7506, 862]}
            m={[21, 430, 333]}
          />
          <Shape name="swatches" d={[1238, 8081, 116, 23]} m={[266, 678, 70, 14]}>
            <i />
            <i />
            <i />
            <i />
          </Shape>
        </Block>

        <Block y={8174} h={574} mh={530}>
          <Text as="h2" look="display" size={[65, 36]} d={[38, 8196]} m={[22, 6]}>
            {"мимика и\u00a0жесты"}
          </Text>
          <Shape name="ground" d={[40, 8626, 1358, 1]} m={[24, 243, 327, 1]} />
          <Shape name="ground" d={[40, 8626, 1358, 1]} m={[24, 467, 327, 1]} />
          {MOODS.map((mood, index) => (
            <span className="meren-heading" key={mood.name}>
              <Art name={mood.file} size={mood.size} d={mood.d} m={mood.m} />
              <Text as="span" look="label" center size={[23, 16]} {...MOOD_LABELS[index]!}>
                {mood.name}
              </Text>
            </span>
          ))}
        </Block>

        <Block y={8748} h={512} mh={672}>
          <Panel d={[16, 8748, 1408, 496]} m={[8, 0, 359, 660]} tone="ink" radius={45} />
          <Text as="h2" look="display" light size={[55, 40]} d={[53, 8879]} m={[22, 24]}>
            {"В\u00a0приложении"}
          </Text>
          <Text light size={[26, 17]} d={[57, 8936]} m={[24, 76, 327]}>
            {
              "Герой встречает гостя на\u00a0заставке.\nВ\u00a0личном кабинете можно выбрать\nего портрет для\u00a0своего профиля."
            }
          </Text>
          {AVATARS.map((avatar, index) => (
            <Art
              key={avatar}
              name={avatar}
              size={[152, 152]}
              d={[67 + index * 90, 9093, 75]}
              m={[24 + index * 64, 184, 52]}
            />
          ))}
          <Art
            name="phone-splash.webp"
            size={[439, 883]}
            alt="Заставка: логотип и маскот на жёлтом фоне"
            d={[623.3, 8768.7, 219.1]}
            m={[18, 262, 168]}
          />
          <Text as="span" look="label" light center size={[18, 14]} d={[631, 9210, 200]} m={[18, 612, 168]}>
            Заставка
          </Text>
          <Art
            name="phone-profile.webp"
            size={[439, 883]}
            alt="Личный кабинет с портретом маскота"
            d={[1027.3, 8768.7, 219.1]}
            m={[189, 262, 168]}
          />
          <Text as="span" look="label" light center size={[18, 14]} d={[1035, 9210, 200]} m={[189, 612, 168]}>
            Личный кабинет
          </Text>
        </Block>

        <Block y={9260} h={305} mh={118}>
          <Panel d={[16, 9260, 1408, 287]} m={[8, 0, 359, 110]} tone="yellow" radius={43} />
          <Art name="wordmark.svg" size={[1337, 135]} d={[55, 9331, 1328]} m={[28, 39, 319]} />
        </Block>
      </div>
    </article>
  );
}
