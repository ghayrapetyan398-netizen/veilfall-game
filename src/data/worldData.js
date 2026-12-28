// VEILFALL — Complete World, Story, Quest, Character, Shop & Forge Data

export const REGIONS = [
  {
    id: 'odd_inn',
    name: 'The Odd Inn',
    sub: 'Таверна на краю туманного леса',
    x: 0, z: 0, radius: 52,
    sky: 0x3b3559, fog: 0x453d63, fogDensity: 0.0085,
    ambient: 0x9b8db8, sunColor: 0xffc98a, sunIntensity: 1.25,
    groundColor: '#3a4a35',
    waystone: { x: 0, z: 22 }
  },
  {
    id: 'forest_road',
    name: 'Forest Road',
    sub: 'Лесная дорога и светящийся ручей',
    x: 0, z: -92, radius: 50,
    sky: 0x526b7a, fog: 0x5d7682, fogDensity: 0.0075,
    ambient: 0x9db5b0, sunColor: 0xffe2b0, sunIntensity: 1.35,
    groundColor: '#3f5938',
    waystone: { x: -12, z: -88 }
  },
  {
    id: 'carnivalia',
    name: 'Carnivalia',
    sub: 'Город шатров, площади и Старой Башни',
    x: 0, z: -195, radius: 60,
    sky: 0x7b6b94, fog: 0x89769e, fogDensity: 0.0065,
    ambient: 0xc2b0d4, sunColor: 0xffd599, sunIntensity: 1.45,
    groundColor: '#695d75',
    waystone: { x: 0, z: -152 }
  },
  {
    id: 'hollow_fields',
    name: 'Hollow Fields',
    sub: 'Туманные поля, Крепость гоблинов и Кладбище',
    x: -125, z: -195, radius: 65,
    sky: 0x4d4b57, fog: 0x5a5763, fogDensity: 0.0095,
    ambient: 0x94919e, sunColor: 0xd9c2a3, sunIntensity: 1.05,
    groundColor: '#4c4a3c',
    waystone: { x: -82, z: -195 }
  },
  {
    id: 'wonderwood',
    name: 'Wonderwood',
    sub: 'Биолюминесцентный лес и обитель Мосса',
    x: -130, z: -320, radius: 66,
    sky: 0x163d4d, fog: 0x1b4d5c, fogDensity: 0.008,
    ambient: 0x5fd4c8, sunColor: 0x9ef7e8, sunIntensity: 1.2,
    groundColor: '#1f4d45',
    waystone: { x: -115, z: -272 }
  },
  {
    id: 'mountain_pass',
    name: 'Mountain Pass',
    sub: 'Снежный перевал и небо дракона Астры',
    x: 0, z: -320, radius: 60,
    sky: 0x7d99b8, fog: 0x8ea8c4, fogDensity: 0.007,
    ambient: 0xc4d8eb, sunColor: 0xfff3de, sunIntensity: 1.5,
    groundColor: '#aebcc9',
    waystone: { x: 10, z: -288 }
  },
  {
    id: 'astervale',
    name: 'Astervale',
    sub: 'Столица Варендора и Королевский замок',
    x: 135, z: -295, radius: 68,
    sky: 0x627394, fog: 0x71809e, fogDensity: 0.0065,
    ambient: 0xbac4d9, sunColor: 0xffe4bd, sunIntensity: 1.4,
    groundColor: '#5c606e',
    waystone: { x: 92, z: -295 }
  },
  {
    id: 'ancient_temple',
    name: 'The Ancient Temple',
    sub: 'Великий Перекрёсток — сердце Завесы',
    x: 140, z: -435, radius: 64,
    sky: 0x1e1036, fog: 0x2c164d, fogDensity: 0.0085,
    ambient: 0x9a6cd9, sunColor: 0xe3b8ff, sunIntensity: 1.25,
    groundColor: '#2d2240',
    waystone: { x: 140, z: -385 }
  }
];

export const WEAPONS = [
  { id: 'wanderer', name: 'Клинок странника', dmg: 18, color: 0xcbd5e1, glow: 0x64748b, cost: 0, shards: 0, desc: 'Простой дорожный меч, найденный у таверны.' },
  { id: 'veil_blade', name: 'Клинок Завесы', dmg: 32, color: 0xc084fc, glow: 0x9333ea, cost: 90, shards: 2, desc: 'Выкован Дунгаром с осколками Завесы. Пробивает броню слуг Архитектора.' },
  { id: 'astervale_blade', name: 'Древний клинок Астервейла', dmg: 52, color: 0xfde047, glow: 0xeab308, cost: 180, shards: 4, desc: 'Легендарный меч рыцарей Астервейла, усиленный рунами Перекрёстка.' }
];

export const SHOP_ITEMS = [
  { id: 'potion', name: 'Зелье исцеления', cost: 25, desc: 'Восстанавливает +60 HP в любой момент (клавиша R).' },
  { id: 'veil_tonic', name: 'Тоник Завесы', cost: 35, desc: 'Мгновенно восстанавливает +80 маны и +10 макс. маны.' },
  { id: 'veil_shard', name: 'Осколок Завесы', cost: 45, desc: 'Редкий кристалл для ковки мечей у кузнеца Дунгара.' },
  { id: 'armor_charm', name: 'Амулет стойкости', cost: 70, desc: 'Навсегда увеличивает максимальное здоровье Кая на +25 HP.' }
];

// All 23+ Official Characters of VEILFALL
export const NPCS = [
  {
    id: 'bartholomew', name: 'Бартоломью', role: 'Скелет, владелец The Odd Inn',
    rig: 'bartholomew', region: 'odd_inn', x: 3, z: -9, rot: 0,
    greeting: 'Добро пожаловать в The Odd Inn, странник. Ты ведь не отсюда, верно? Меня зовут Бартоломью. Ты в Варендоре — мире, чьи края начинают исчезать.',
    extra: 'В последнее время гости пропадают, а целые дороги растворяются в фиолетовом тумане. Если хочешь понять, как вернуться домой — держи путь на север, в Карнавалию.'
  },
  {
    id: 'count_valdis', name: 'Граф Валдис', role: 'Загадочный ночной гость',
    rig: 'valdis', region: 'odd_inn', x: -16, z: -6, rot: 0.7,
    greeting: 'Тише, смертный… Ночной ветер Варендора приносит запах расколотой Завесы. Ты слышишь звон из старого колодца?',
    extra: 'Я видел Архитектора ещё до того, как он надел маску. Он не безумец — оттого он куда опаснее.'
  },
  {
    id: 'grimble', name: 'Гримбл', role: 'Хитрый гоблин-торговец',
    rig: 'grimble', region: 'forest_road', x: 14, z: -98, rot: -1.1, isShop: true,
    greeting: 'Эй, двуногий! Моя телега развалилась прямо у дороги, а гоблины-разбойники уже рыщут вокруг! Поможешь с колесом — и получишь лучшую скидку в Варендоре!',
    extra: 'У Гримбла есть всё: зелья, тоники, даже Осколки Завесы! Золото звенит — сделка кипит!'
  },
  {
    id: 'zorb', name: 'Зорб', role: 'Странный гость между мирами',
    rig: 'zorb', region: 'forest_road', x: -20, z: -105, rot: 0.8,
    greeting: 'Приветствую, биологический субъект Кай. Мои приборы фиксируют разлом пространственной сетки. Мой галстук сидит ровно?',
    extra: 'Я застрял между измерениями после вспышки Завесы. Если встретишь робота с экраном вместо головы — передай ему сигнал 0x4F.'
  },
  {
    id: 'roland', name: 'Сэр Роланд', role: 'Рыцарь без шлема, спутник Кая',
    rig: 'roland', region: 'carnivalia', x: -8, z: -186, rot: 0.4,
    greeting: 'Вовремя подоспел, друг! Эти твари Завесы лезут прямо на площадь Карнавалии. Я Сэр Роланд. Мой орден пал много лет назад, но мой меч ещё служит Варендору.',
    extra: 'Мы должны выяснить, кто стоит за исчезновением земель. Поговори с Виктором-0 — он ждёт у фонтана.'
  },
  {
    id: 'victor', name: 'Виктор-0', role: 'Робот с CRT-телевизором вместо головы',
    rig: 'victor', region: 'carnivalia', x: 8, z: -190, rot: -0.5,
    greeting: '[СИГНАЛ СТАБИЛЕН :)] Привет, Кай. Я Виктор-0, исследователь древних порталов. Варендор связан сетью переходов, и кто-то насильно отключает узлы.',
    extra: 'На вершине Старой Башни на западе площади хранится древняя Карта Варендора. Поднимись туда — увидишь, как исчезают регионы.'
  },
  {
    id: 'bones', name: 'Боунс', role: 'Скелет-пират',
    rig: 'bones', region: 'carnivalia', x: 22, z: -185, rot: -1.2,
    greeting: 'Йо-хо, сухопутный! Я Боунс. Мой корабль когда-то бороздил Туманное море, пока море не исчезло за одну ночь.',
    extra: 'Слыхал, в шатрах у кого-то стащили кошелёк, а на краю площади видели следы огромного дракона Астры.'
  },
  {
    id: 'quack', name: 'Профессор Квак', role: 'Лягушка-картограф и археолог',
    rig: 'quack', region: 'carnivalia', x: -18, z: -198, rot: 1.0,
    greeting: 'Ква-хм! Не путай меня с волшебником, юноша — я учёный, картограф и археолог! Профессор Квак, к твоим услугам.',
    extra: 'Я изучаю древние механизмы Варендора. Возле башни и в горах найдены следы дракона Астры — и символы Архитектора.'
  },
  {
    id: 'jester_king', name: 'Король Шутов', role: 'Загадочный владыка в клетчатом наряде',
    rig: 'jester_king', region: 'carnivalia', x: 26, z: -212, rot: -0.8,
    greeting: 'Шах и мат ещё не объявлен, Кай… Люди думают, шут создан для смеха. Но лишь шут видит трещины на короне мира.',
    extra: 'Если найдёшь старую музыкальную шкатулку среди шатров, принеси её мне. В ней записан мотив до падения Завесы.'
  },
  {
    id: 'ziggy', name: 'Зигги', role: 'Маленькое крылатое демоническое существо',
    rig: 'ziggy', region: 'carnivalia', x: 14, z: -216, rot: 2.5,
    greeting: 'Хи-хи! Крылья чешутся, рожки звенят! Мы с Багом не какие-нибудь скучные гоблины — мы слышим шёпот трещин!',
    extra: 'Баг видел сияющий знак Архитектора у края Карнавалии! Осторожнее с ним!'
  },
  {
    id: 'bug', name: 'Баг', role: 'Фиолетовое рогатое существо с крыльями',
    rig: 'bug', region: 'carnivalia', x: 17, z: -216, rot: 2.8,
    greeting: 'Ш-ш-ш… Небо наверху — Сол и Люна — сегодня хмурятся. Баг чувствует: в Холлоу-Филдс украли рыцарскую сталь.',
    extra: 'Иди на запад, в Холлоу-Филдс. Там гоблинский король любит сделки.'
  },
  {
    id: 'goblin_king', name: 'Король Гоблинов', role: 'Властный правитель Гоблинской крепости',
    rig: 'goblin_king', region: 'hollow_fields', x: -145, z: -172, rot: 0.2,
    greeting: 'Ха! Смертный осмелился войти в мою крепость! Да, мои парни забрали меч твоего рыцаря. Но я ценю честную сделку.',
    extra: 'Принеси мне Древнюю Корону из Старой Шахты на юго-западе Холлоу-Филдс — и я верну меч Роланда и открою путь к Вондервуду!'
  },
  {
    id: 'sir_mortis', name: 'Сэр Мортис', role: 'Чёрный рыцарь на вороном коне',
    rig: 'sir_mortis', region: 'hollow_fields', x: -105, z: -228, rot: 1.4,
    greeting: 'Стой, путник… Старое Кладбище хранит клятвы павших. Мой клинок пропал в руинах часовни, и без него дух не знает покоя.',
    extra: 'Верни утраченный клинок павшего ордена — и я благословлю твой путь сквозь тьму.'
  },
  {
    id: 'smiler', name: 'Улыбающийся', role: 'Жуткий шут с широкой улыбкой',
    rig: 'smiler', region: 'hollow_fields', x: -115, z: -234, rot: 0.5,
    greeting: 'Улыбнись, Кай… В тумане Холлоу-Филдс все маски спадают. Даже у тех, кто считает себя спасителем мира.',
    extra: 'Позади кладбища, за холмом, сияет Вондервуд. Там деревья помнят твоё имя… хотя ты ещё не был там.'
  },
  {
    id: 'elira', name: 'Элира', role: 'Крылатая эльфийка-защитница Вондервуда',
    rig: 'elira', region: 'wonderwood', x: -124, z: -292, rot: 0.3,
    greeting: 'Ты пришёл из-за туманных полей? Я Элира. Вондервуд умирает — лесные духи исчезают, а Завеса высасывает свет из корней.',
    extra: 'Пойдём к Моссу, древнему великану в глубине леса. Лишь он помнит правду об Архитекторе и Великом Перекрёстке.'
  },
  {
    id: 'moss', name: 'Мосс', role: 'Колоссальный древний древесный великан',
    rig: 'moss', region: 'wonderwood', x: -132, z: -342, rot: 0.1,
    greeting: 'Хр-р-рм… Шаги чужака отзываются в древних корнях… Я — Мосс. Я видел, как миры сплелись в Варендор.',
    extra: 'Архитектор был Хранителем Границ. Он верит, что смешение миров — ошибка, и хочет активировать Великий Перекрёсток. Следующий Древний Ключ хранится в столице Астервейл. Иди через Горный Перевал!'
  },
  {
    id: 'dungar', name: 'Дунгар', role: 'Гном-кузнец Вондервуда',
    rig: 'dungar', region: 'wonderwood', x: -95, z: -305, rot: -1.1, isForge: true,
    greeting: 'Молот гремит, горн пылает! Я Дунгар. Приноси золото и Осколки Завесы — выкую тебе клинок, от которого содрогнётся сам Архитектор!',
    extra: 'Ещё бы мост гномов у водопада починить… Поможешь нашему поселению — отблагодарю щедро!'
  },
  {
    id: 'champ', name: 'Чамп', role: 'Пятнистое грибное существо',
    rig: 'champ', region: 'wonderwood', x: -146, z: -315, rot: 1.0,
    greeting: 'Бульк-шлёп! Привет, высокий! Я Чамп! Светящиеся споры шепчут, что у водопада потерялся маленький лесной дух.',
    extra: 'Если найдёшь его светлячок у озера — весь лес снова засияет!'
  },
  {
    id: 'wise_wizard', name: 'Мудрый Волшебник', role: 'Старый исследователь древней магии',
    rig: 'wise_wizard', region: 'mountain_pass', x: -14, z: -314, rot: 0.6,
    greeting: 'Остановись у костра, дитя Завесы. В моих свитках сказано: древние механизмы Перекрёстка откликаются лишь на избранную кровь.',
    extra: 'В лагере беженцев не хватает припасов, а в снегах перевала лежит древняя деталь механизма. Найди её для Виктора-0.'
  },
  {
    id: 'broom', name: 'Брум', role: 'Рогатый минотавр-страж перевала',
    rig: 'broom', region: 'mountain_pass', x: 18, z: -318, rot: -1.2,
    greeting: 'Мр-р-р! Не бойся моих рогов, странник. Я Брум. Я охраняю лагерь беженцев от тварей, пока в небе парит великий дракон Астра.',
    extra: 'Астра никому не служит — он сам себе хозяин неба. Но даже он встревожен тем, что творится в Астервейле.'
  },
  {
    id: 'astervale_king', name: 'Король Астервейла', role: 'Правитель столицы Варендора',
    rig: 'king', region: 'astervale', x: 152, z: -306, rot: -1.5,
    greeting: 'Приветствую, Кай и Сэр Роланд. Наш город держится, но один из советников ведёт тайную переписку с врагом. Будьте готовы к худшему.',
    extra: 'Если ворота падут — прорывайтесь к центральной площади и спасайте жителей. Великий Перекрёсток ждёт на севере.'
  },
  {
    id: 'sleepless_king', name: 'Король Без Сна', role: 'Теневой монарх за стенами Астервейла',
    rig: 'sleepless_king', region: 'astervale', x: 112, z: -332, rot: 0.4,
    greeting: 'Я не смыкал глаз тысячу лет… Я видел, как рушились королевства до Варендора. Архитектор — лишь инструмент, Кай.',
    extra: 'Когда ты откроешь Великий Перекрёсток… вспомни мои слова. Не всё за Завесой желает спать.'
  },
  {
    id: 'architect', name: 'Архитектор', role: 'Хранитель Границ, главный антагонист',
    rig: 'architect', region: 'ancient_temple', x: 140, z: -445, rot: 0, isBossNpc: true,
    greeting: 'Наконец ты дошёл до Великого Перекрёстка, Кай. Посмотри вокруг: Варендор — это ошибка, уродливое сплетение чужих миров. Я не злодей — я исправляю разлом.',
    extra: 'Активировав механизм, я разделю миры навсегда. Если ты встанешь у меня на пути — сгинешь вместе с этой иллюзией!'
  }
];

// 7 Chapters, 16 Sequential Main Story Steps
export const STORY_STEPS = [
  { chapter: 1, chName: 'НЕЗНАКОМЕЦ ИЗ НИОТКУДА', title: 'Поговори с Бартоломью у The Odd Inn', target: { x: 3, z: -9 }, npcId: 'bartholomew', rewardXp: 30, rewardGold: 20 },
  { chapter: 1, chName: 'НЕЗНАКОМЕЦ ИЗ НИОТКУДА', title: 'Исследуй Старый Колодец во дворе таверны', target: { x: 14, z: 14 }, propId: 'old_well', rewardXp: 35, rewardGold: 25 },
  { chapter: 1, chName: 'НЕЗНАКОМЕЦ ИЗ НИОТКУДА', title: 'Помоги Гримблу с телегой на Лесной дороге', target: { x: 14, z: -98 }, npcId: 'grimble', rewardXp: 45, rewardGold: 35 },
  { chapter: 2, chName: 'КАРНАВАЛИЯ', title: 'Доберись до Карнавалии и поговори с Сэром Роландом', target: { x: -8, z: -186 }, npcId: 'roland', rewardXp: 50, rewardGold: 40 },
  { chapter: 2, chName: 'КАРНАВАЛИЯ', title: 'Познакомься с Виктором-0 у фонтана', target: { x: 8, z: -190 }, npcId: 'victor', rewardXp: 50, rewardGold: 30 },
  { chapter: 2, chName: 'КАРНАВАЛИЯ', title: 'Найди Карту Варендора в Старой Башне', target: { x: -32, z: -210 }, propId: 'old_tower_map', rewardXp: 65, rewardGold: 45 },
  { chapter: 3, chName: 'ХОЛЛОУ-ФИЛДС', title: 'Войди в Гоблинскую крепость и поговори с Королём Гоблинов', target: { x: -145, z: -172 }, npcId: 'goblin_king', rewardXp: 65, rewardGold: 40 },
  { chapter: 3, chName: 'ХОЛЛОУ-ФИЛДС', title: 'Добудь Древнюю Корону в Старой Шахте', target: { x: -162, z: -222 }, propId: 'ancient_crown', rewardXp: 80, rewardGold: 60 },
  { chapter: 3, chName: 'ХОЛЛОУ-ФИЛДС', title: 'Верни корону Королю Гоблинов за меч Роланда', target: { x: -145, z: -172 }, npcId: 'goblin_king', rewardXp: 85, rewardGold: 70 },
  { chapter: 4, chName: 'ВОНДЕРВУД', title: 'Поговори с крылатой эльфийкой Элирой в Вондервуде', target: { x: -124, z: -292 }, npcId: 'elira', rewardXp: 80, rewardGold: 50 },
  { chapter: 4, chName: 'ВОНДЕРВУД', title: 'Выслушай древнего древесного великана Мосса', target: { x: -132, z: -342 }, npcId: 'moss', rewardXp: 100, rewardGold: 75 },
  { chapter: 5, chName: 'АСТЕРВЕЙЛ', title: 'Прибудь в столицу Астервейл и поговори с Королём', target: { x: 152, z: -306 }, npcId: 'astervale_king', triggersDestruction: true, rewardXp: 110, rewardGold: 80 },
  { chapter: 5, chName: 'АСТЕРВЕЙЛ', title: 'Переживи нападение: запечатай Разлом Завесы на площади Астервейла', target: { x: 132, z: -292 }, propId: 'astervale_rift', rewardXp: 130, rewardGold: 100 },
  { chapter: 6, chName: 'ПОСЛЕДНЯЯ ДОРОГА', title: 'Найди Древнюю Деталь механизма на Горном Перевале', target: { x: -24, z: -332 }, propId: 'ancient_gear', rewardXp: 120, rewardGold: 90 },
  { chapter: 6, chName: 'ПОСЛЕДНЯЯ ДОРОГА', title: 'Войди в Древний Храм и брось вызов Архитектору', target: { x: 140, z: -445 }, npcId: 'architect', startsBoss: true, rewardXp: 150, rewardGold: 100 },
  { chapter: 7, chName: 'ВЕЛИКИЙ ПЕРЕКРЁСТОК', title: 'Одержи победу над Архитектором (3 фазы)', target: { x: 140, z: -445 }, isBossStep: true, rewardXp: 300, rewardGold: 250 }
];

// 12 Side Quests across Varendor
export const SIDE_QUESTS = [
  { id: 'sq_parcel', name: 'Пропавшая посылка', region: 'odd_inn', desc: 'Найди пропавшую посылку в лесу к западу от The Odd Inn.', propId: 'lost_parcel', x: -22, z: 16, gold: 35, xp: 40, shard: 0 },
  { id: 'sq_night_guest', name: 'Загадочный ночной гость', region: 'odd_inn', desc: 'Поговори с Графом Валдисом у фонаря рядом с таверной.', npcId: 'count_valdis', x: -16, z: -6, gold: 30, xp: 35, shard: 1 },
  { id: 'sq_purse', name: 'Украденный кошелёк', region: 'carnivalia', desc: 'Верни украденный кошелёк за цирковым шатром в Карнавалии.', propId: 'stolen_purse', x: 24, z: -176, gold: 45, xp: 45, shard: 0 },
  { id: 'sq_musicbox', name: 'Музыкальная шкатулка', region: 'carnivalia', desc: 'Отыщи старую музыкальную шкатулку у Колеса обозрения для Короля Шутов.', propId: 'music_box', x: 38, z: -206, gold: 50, xp: 55, shard: 1 },
  { id: 'sq_dragon_tracks', name: 'Следы дракона Астры', region: 'carnivalia', desc: 'Исследуй обожжённые следы дракона у северной окраины Карнавалии.', propId: 'dragon_tracks', x: -16, z: -226, gold: 45, xp: 50, shard: 0 },
  { id: 'sq_knight_sword', name: 'Меч павшего рыцаря', region: 'hollow_fields', desc: 'Найди утраченный меч Сэра Мортиса в Руинах часовни.', propId: 'chapel_sword', x: -98, z: -162, gold: 65, xp: 70, shard: 1 },
  { id: 'sq_chapel', name: 'Тайна заброшенной часовни', region: 'hollow_fields', desc: 'Прочти древнюю плиту с символом Архитектора в часовне.', propId: 'chapel_tablet', x: -94, z: -166, gold: 55, xp: 60, shard: 1 },
  { id: 'sq_dwarf_bridge', name: 'Мост гномов', region: 'wonderwood', desc: 'Укрепи каменную опору моста гномов у водопада Вондервуда.', propId: 'dwarf_bridge', x: -148, z: -328, gold: 70, xp: 75, shard: 1 },
  { id: 'sq_forest_spirit', name: 'Пропавший лесной дух', region: 'wonderwood', desc: 'Освободи светящегося лесного духа на берегу озера Вондервуда.', propId: 'forest_spirit', x: -162, z: -336, gold: 65, xp: 80, shard: 1 },
  { id: 'sq_refugees', name: 'Помощь лагерю беженцев', region: 'mountain_pass', desc: 'Доставь припасы в лагерь беженцев на Горном Перевале.', propId: 'refugee_crate', x: -8, z: -308, gold: 75, xp: 80, shard: 0 },
  { id: 'sq_advisor', name: 'Тайный советник Астервейла', region: 'astervale', desc: 'Найди тайное письмо советника у ворот Королевского замка.', propId: 'advisor_letter', x: 146, z: -278, gold: 85, xp: 90, shard: 1 },
  { id: 'sq_old_letter', name: 'Письмо между мирами', region: 'ancient_temple', desc: 'Исследуй древнее письмо на монолите перед Великим Перекрёстком.', propId: 'temple_letter', x: 122, z: -416, gold: 95, xp: 100, shard: 1 }
];

// Interactable World Props (for main story & side quests)
export const WORLD_PROPS = [
  { id: 'old_well', label: 'Исследовать Старый Колодец', x: 14, z: 14, color: 0x60a5fa, desc: 'Из глубины колодца поднимается слабое фиолетовое свечение Завесы. Внутри — старый медальон с тремя пересекающимися кольцами.' },
  { id: 'lost_parcel', label: 'Подобрать пропавшую посылку', x: -22, z: 16, color: 0xfbbf24, desc: 'Ты нашёл дорожную посылку с травами для таверны Бартоломью!' },
  { id: 'old_tower_map', label: 'Изучить Карту Варендора', x: -32, z: -210, color: 0xc084fc, desc: 'На древней карте целые края Варендора уже стёрты фиолетовым туманом. В углу — силуэт Архитектора в маске.' },
  { id: 'stolen_purse', label: 'Подобрать украденный кошелёк', x: 24, z: -176, color: 0xfde047, desc: 'Кошелёк с монетами Карнавалии найден и возвращён владельцу!' },
  { id: 'music_box', label: 'Взять музыкальную шкатулку', x: 38, z: -206, color: 0xf472b6, desc: 'Шкатулка играет странную ностальгическую мелодию… Король Шутов будет доволен.' },
  { id: 'dragon_tracks', label: 'Исследовать следы дракона', x: -16, z: -226, color: 0xf97316, desc: 'Гигантские когтистые следы и оплавленный камень — здесь садился дракон Астра!' },
  { id: 'ancient_crown', label: 'Забрать Древнюю Корону', x: -162, z: -222, color: 0xfacc15, desc: 'Старая золотая корона из глубины шахты! Король Гоблинов обменяет её на меч Роланда.' },
  { id: 'chapel_sword', label: 'Поднять меч павшего рыцаря', x: -98, z: -162, color: 0x93c5fd, desc: 'Ты нашёл клинок Сэра Мортиса. Дух рыцаря на кладбище обрёл покой.' },
  { id: 'chapel_tablet', label: 'Прочесть плиту с символом Архитектора', x: -94, z: -166, color: 0xa855f7, desc: 'Надпись гласит: «Когда миры сольются в один, Хранитель разорвёт Завесу на Великом Перекрёстке».' },
  { id: 'dwarf_bridge', label: 'Восстановить мост гномов', x: -148, z: -328, color: 0x34d399, desc: 'Опоры моста закреплены! Гномы Вондервуда благодарят тебя.' },
  { id: 'forest_spirit', label: 'Освободить лесного духа', x: -162, z: -336, color: 0x2dd4bf, desc: 'Сияющий дух Вондервуда вырвался из пут Завесы и озарил озеро!' },
  { id: 'refugee_crate', label: 'Передать припасы беженцам', x: -8, z: -308, color: 0xfbbf24, desc: 'Припасы и тёплые плащи переданы в лагерь беженцев на Горном Перевале.' },
  { id: 'ancient_gear', label: 'Забрать Древнюю Деталь механизма', x: -24, z: -332, color: 0xc084fc, desc: 'Древний ключ-шестерня откликнулся на прикосновение Кая яркой вспышкой! Путь в Храм открыт.' },
  { id: 'advisor_letter', label: 'Изучить письмо тайного советника', x: 146, z: -278, color: 0xf87171, desc: 'Письмо подтверждает предательство: советник обещал открыть ворота Астервейла армии Архитектора.' },
  { id: 'astervale_rift', label: 'Запечатать Разлом Завесы', x: 132, z: -292, color: 0xe879f9, desc: 'Ты направил силу меча в трещину Завесы! Площадь Астервейла удержана — путь лежит к Великому Перекрёстку!' },
  { id: 'temple_letter', label: 'Прочесть древнее письмо', x: 122, z: -416, color: 0xddd6fe, desc: '«Тому, кто пришёл из ниоткуда: Завеса не только разделяет миры — она скрывает тех, кто ищет тебя».' }
];

// Enemy Spawn Groups across VARENDOR
export const ENEMY_SPAWNS = [
  { id: 'e_gob1', name: 'Гоблин-разведчик', type: 'goblin', x: -6, z: -76, hp: 55, dmg: 9, xp: 25, gold: 14 },
  { id: 'e_gob2', name: 'Гоблин-налётчик', type: 'goblin', x: 8, z: -112, hp: 65, dmg: 10, xp: 28, gold: 16 },
  { id: 'e_veil1', name: 'Слуга Завесы', type: 'veil_servant', x: -22, z: -180, hp: 80, dmg: 12, xp: 35, gold: 22 },
  { id: 'e_gob3', name: 'Страж Крепости', type: 'goblin', x: -132, z: -178, hp: 85, dmg: 13, xp: 40, gold: 24 },
  { id: 'e_gob4', name: 'Шахтный гоблин', type: 'goblin', x: -152, z: -214, hp: 90, dmg: 14, xp: 42, gold: 26 },
  { id: 'e_wraith1', name: 'Тень Холлоу-Филдс', type: 'veil_servant', x: -108, z: -195, hp: 95, dmg: 15, xp: 48, gold: 28 },
  { id: 'e_wood1', name: 'Искажённый дух', type: 'veil_servant', x: -138, z: -306, hp: 105, dmg: 16, xp: 52, gold: 32 },
  { id: 'e_pass1', name: 'Горный страж Завесы', type: 'veil_knight', x: -12, z: -332, hp: 125, dmg: 18, xp: 65, gold: 38 },
  { id: 'e_pass2', name: 'Ледяной слуга', type: 'veil_servant', x: 24, z: -316, hp: 115, dmg: 17, xp: 60, gold: 35 },
  { id: 'e_ast1', name: 'Штурмовик Архитектора', type: 'veil_knight', x: 125, z: -285, hp: 140, dmg: 20, xp: 75, gold: 45 },
  { id: 'e_ast2', name: 'Вестник Разлома', type: 'veil_knight', x: 142, z: -305, hp: 145, dmg: 21, xp: 80, gold: 48 },
  { id: 'e_tmp1', name: 'Хранитель Перекрёстка', type: 'veil_knight', x: 132, z: -412, hp: 160, dmg: 23, xp: 90, gold: 55 },
  { id: 'e_tmp2', name: 'Хранитель Перекрёстка', type: 'veil_knight', x: 148, z: -412, hp: 160, dmg: 23, xp: 90, gold: 55 }
];

// Deterministic PS2 Terrain Height Function across all 8 regions
export function getTerrainHeight(x, z) {
  // Flat plazas & interiors for clean walking
  const flatZones = [
    { x: 0, z: 0, r: 28, h: 0 },        // Odd Inn courtyard
    { x: 0, z: -195, r: 44, h: 0.5 },   // Carnivalia plaza
    { x: -145, z: -172, r: 22, h: 1.0 },// Goblin Fortress
    { x: -130, z: -320, r: 42, h: 0.2 },// Wonderwood clearing
    { x: 135, z: -295, r: 48, h: 2.0 }, // Astervale capital
    { x: 140, z: -435, r: 46, h: 4.5 }, // Ancient Temple arena
  ];
  let base =
    Math.sin(x * 0.025) * Math.cos(z * 0.025) * 1.4 +
    Math.sin((x + z) * 0.012) * 0.9;

  // Mountain Pass elevation ridge
  const dPass = Math.hypot(x - 0, z - (-320));
  if (dPass < 62) {
    const t = Math.max(0, 1 - dPass / 62);
    base += t * t * 5.2;
  }

  // Ancient Temple elevated plateau
  const dTmp = Math.hypot(x - 140, z - (-435));
  if (dTmp < 68) {
    const t = Math.max(0, 1 - dTmp / 68);
    base = base * (1 - t) + 4.5 * t;
  }

  // Astervale elevated city
  const dAst = Math.hypot(x - 135, z - (-295));
  if (dAst < 64) {
    const t = Math.max(0, 1 - dAst / 64);
    base = base * (1 - t) + 2.0 * t;
  }

  for (const f of flatZones) {
    const d = Math.hypot(x - f.x, z - f.z);
    if (d < f.r) {
      const blend = Math.min(1, Math.max(0, (f.r - d) / (f.r * 0.45)));
      base = base * (1 - blend) + f.h * blend;
    }
  }

  // Smooth river dip on Forest Road (brook at z = -82)
  if (Math.abs(z - (-82)) < 7 && Math.abs(x) < 42) {
    const onBridge = Math.abs(x) < 4.8;
    if (onBridge) {
      return 0.65 + (1 - Math.abs(z - (-82)) / 7) * 0.55;
    }
    const dip = (1 - Math.abs(z - (-82)) / 7) * 1.2;
    base -= dip;
  }

  return base;
}

export function getRegionAt(x, z) {
  let best = REGIONS[0];
  let bestDist = Infinity;
  for (const r of REGIONS) {
    const d = Math.hypot(x - r.x, z - r.z);
    if (d < bestDist) {
      bestDist = d;
      best = r;
    }
  }
  return best;
}
