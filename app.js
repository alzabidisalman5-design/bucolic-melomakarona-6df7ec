const CONTACT_EMAIL = "alzabidisalman5@gmail.com";

const FLIGHTS_DATA = [
  {
    id: "YTR-101",
    origin: "IST",
    dest: "SAH",
    departure: "08:30",
    arrival: "14:15",
    duration: "4h 45m",
    priceEco: 420,
    priceBus: 780,
    initialTaken: ["1A", "1B", "3C", "4D"]
  },
  {
    id: "YTR-204",
    origin: "SAH",
    dest: "IST",
    departure: "16:00",
    arrival: "21:30",
    duration: "4h 30m",
    priceEco: 410,
    priceBus: 760,
    initialTaken: ["2A", "2B", "5F"]
  },
  {
    id: "YTR-308",
    origin: "IST",
    dest: "ADE",
    departure: "11:15",
    arrival: "17:40",
    duration: "5h 25m",
    priceEco: 450,
    priceBus: 820,
    initialTaken: ["1C", "6A", "6B"]
  },
  {
    id: "YTR-412",
    origin: "ESB",
    dest: "SAH",
    departure: "22:10",
    arrival: "04:20",
    duration: "5h 10m",
    priceEco: 395,
    priceBus: 740,
    initialTaken: ["3A", "4A", "4B"]
  }
];

const SEAT_ROWS = 10;
const SEAT_COLUMNS = ["A", "B", "C", "D", "E", "F"];
const SEAT_CAPACITY = SEAT_ROWS * SEAT_COLUMNS.length;
const COUNTRY_CITY_CODES = {
  YE: ["SAH", "ADE", "GXF", "TAI", "RIY", "HOD", "SCT", "IBB"],
  TR: ["IST", "ESB", "TZX", "AYT", "ADB"]
};
const CITY_LABEL_KEYS = {
  IST: "cityIST",
  ESB: "cityESB",
  SAH: "citySAH",
  ADE: "cityADE",
  SCT: "citySCT",
  IBB: "cityIBB",
  GXF: "cityGXF",
  TAI: "cityTAI",
  RIY: "cityRIY",
  HOD: "cityHOD",
  TZX: "cityTZX",
  AYT: "cityAYT",
  ADB: "cityADB"
};
const CITY_COUNTRIES = Object.fromEntries(
  Object.entries(COUNTRY_CITY_CODES).flatMap(([country, codes]) =>
    codes.map((code) => [code, country])
  )
);
const ASSISTANT_CITY_ALIASES = {
  IST: ["istanbul", "إسطنبول", "اسطنبول"],
  ESB: ["ankara", "أنقرة", "انقرة"],
  SAH: ["sana'a", "sanaa", "sana", "صنعاء"],
  ADE: ["aden", "عدن"],
  GXF: ["seiyun", "sayun", "سيئون"],
  TAI: ["taiz", "تعز"],
  RIY: ["mukalla", "al mukalla", "الريان", "المكلا"],
  HOD: ["hodeidah", "hodiedah", "الحديدة", "الحديه"],
  SCT: ["socotra", "سقطرى"],
  IBB: ["ibb", "إب", "اب"],
  TZX: ["trabzon", "طرابزون"],
  AYT: ["antalya", "أنطاليا", "انطاليا"],
  ADB: ["izmir", "إزمير", "ازمير"]
};
const AIRPORTS = {
  IST: { offset: 3, lat: 41.275, lon: 28.752 },
  ESB: { offset: 3, lat: 40.128, lon: 32.995 },
  TZX: { offset: 3, lat: 40.995, lon: 39.789 },
  AYT: { offset: 3, lat: 36.898, lon: 30.800 },
  ADB: { offset: 3, lat: 38.292, lon: 27.157 },
  SAH: { offset: 3, lat: 15.476, lon: 44.219 },
  ADE: { offset: 3, lat: 12.829, lon: 45.028 },
  GXF: { offset: 3, lat: 15.966, lon: 48.788 },
  TAI: { offset: 3, lat: 13.685, lon: 44.139 },
  RIY: { offset: 3, lat: 14.662, lon: 49.375 },
  HOD: { offset: 3, lat: 14.753, lon: 42.976 },
  IBB: { offset: 3, lat: 13.967, lon: 44.183 },
  SCT: { offset: 3, lat: 12.630, lon: 53.905 },
  JED: { offset: 3, lat: 21.679, lon: 39.156 },
  CAI: { offset: 2, lat: 30.122, lon: 31.406 }
};

function getDistanceKm(from, to) {
  const radians = (degrees) => (degrees * Math.PI) / 180;
  const start = AIRPORTS[from];
  const end = AIRPORTS[to];
  if (!start || !end) return null;
  const latitudeDelta = radians(end.lat - start.lat);
  const longitudeDelta = radians(end.lon - start.lon);
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(start.lat)) *
      Math.cos(radians(end.lat)) *
      Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function estimateFlightMinutes(from, to) {
  const distance = getDistanceKm(from, to);
  return Math.max(55, Math.round(((distance ?? 1800) / 720) * 60 + 35));
}

function chooseTransitHub(origin, destination) {
  return [origin, destination].some((code) => ["ADE", "RIY"].includes(code))
    ? "CAI"
    : "JED";
}

function createRouteSchedule(origin, destination) {
  const directDistance = getDistanceKm(origin, destination);
  if (directDistance !== null && directDistance <= 2900) {
    const directMinutes = estimateFlightMinutes(origin, destination);
    return {
      origin,
      destination,
      stopCode: null,
      firstLegMinutes: directMinutes,
      transferMinutes: 0,
      secondLegMinutes: 0,
      totalMinutes: directMinutes
    };
  }

  const hub = chooseTransitHub(origin, destination);
  const firstLegMinutes = estimateFlightMinutes(origin, hub);
  const secondLegMinutes = estimateFlightMinutes(hub, destination);
  return {
    origin,
    destination,
    stopCode: hub,
    firstLegMinutes,
    transferMinutes: 105,
    secondLegMinutes,
    totalMinutes: firstLegMinutes + 105 + secondLegMinutes
  };
}

const ROUTE_SCHEDULES = {};
COUNTRY_CITY_CODES.TR.forEach((turkishCity) => {
  COUNTRY_CITY_CODES.YE.forEach((yemeniCity) => {
    const outbound = createRouteSchedule(turkishCity, yemeniCity);
    ROUTE_SCHEDULES[`${turkishCity}-${yemeniCity}`] = outbound;
    ROUTE_SCHEDULES[`${yemeniCity}-${turkishCity}`] = {
      ...outbound,
      origin: yemeniCity,
      destination: turkishCity,
      firstLegMinutes: outbound.stopCode ? outbound.secondLegMinutes : outbound.firstLegMinutes,
      secondLegMinutes: outbound.stopCode ? outbound.firstLegMinutes : 0
    };
  });
});

const YEMEN_HERITAGE_ITEMS = [
  {
    code: "SAH",
    titleAr: "صنعاء القديمة",
    titleTr: "Eski Sana",
    titleEn: "Old Sana'a",
    descAr: "مدينة تاريخية مدرجة ضمن التراث العالمي تشتهر بمعمارها الفريد ونوافذها القمرية.",
    descTr: "UNESCO Dünya Mirası listesinde yer alan, özgün mimarisiyle ünlü tarihi şehir.",
    descEn: "A historic city known for its distinctive tower houses and delicate moon windows.",
    detailAr: "تأخذك صنعاء القديمة إلى قلب تاريخ اليمن؛ فبين أزقتها وأسواقها العريقة ترتفع بيوت الأبراج المزخرفة ذات النوافذ القمرية، وتروي الجوامع والحمامات والأسوار حكايات مدينة ازدهرت عبر قرون. تجوّل في سوق الملح، وتأمل جامع صنعاء الكبير وملامح العمارة اليمنية المبنية من الطين والآجر، ثم استمتع بإطلالات الجبال المحيطة وأجواء المدينة الأصيلة.",
    detailTr: "Eski Sana, Yemen tarihinin kalbine açılan bir kapıdır. Dar sokaklarında ve köklü çarşılarında ay pencereli, süslü kule evler yükselir; camileri, hamamları ve surları yüzyılların hikayesini anlatır. Souq al-Milh çarşısını ve Büyük Sana Camii'ni keşfedin, kerpiç ve tuğladan Yemen mimarisini inceleyin; ardından çevredeki dağ manzaralarının ve şehrin özgün atmosferinin tadını çıkarın.",
    detailEn: "Old Sana'a offers a window into Yemen's history. Decorated tower houses with distinctive moon windows rise above its narrow lanes and traditional markets, while mosques, baths, and old walls tell stories spanning centuries. Explore the Salt Market and the Great Mosque of Sana'a, admire the city's earthen and brick architecture, and enjoy views of the surrounding mountains.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Sana%27a_Old_City%2C_Yemen_%2812652620853%29.jpg/1280px-Sana%27a_Old_City%2C_Yemen_%2812652620853%29.jpg",
    imageCredit: "Rod Waddington",
    imageLicense: "CC BY-SA 2.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Sana%27a_Old_City,_Yemen_(12652620853).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
  },
  {
    code: "SCT",
    titleAr: "جزيرة سقطرى",
    titleTr: "Sokotra Adası",
    titleEn: "Socotra Island",
    descAr: "أرخبيل طبيعي نادر يشتهر بأشجار دم الأخوين وتنوعه البيئي الفريد في المحيط الهندي.",
    descTr: "Ejderha kanı ağaçları ve eşsiz biyolojik çeşitliliğiyle bilinen nadir takımada.",
    descEn: "A rare Indian Ocean archipelago famed for dragon's blood trees and unique biodiversity.",
    detailAr: "سقطرى أرخبيل يمني في المحيط الهندي يبدو كعالم طبيعي مستقل، وتمنحه نباتاته المتوطنة وأشجار دم الأخوين ملامح لا تشبه مكاناً آخر. تتنوع رحلاتها بين شواطئها الهادئة وكثبانها البيضاء وهضابها الجبلية وكهوفها، فيما تكشف القرى الساحلية عن حياة مرتبطة بالبحر وتراث محلي عريق. إنها وجهة لمحبي الطبيعة والتصوير والاستكشاف المسؤول.",
    detailTr: "Hint Okyanusu'ndaki Yemen'e bağlı Sokotra Takımadaları, kendine özgü bitkileri ve ejderha kanı ağaçlarıyla başka hiçbir yere benzemeyen bir doğa dünyası sunar. Sakin plajlar, beyaz kum tepeleri, dağlık yaylalar ve mağaralar arasında keşif yapabilir; kıyı köylerinde denizle iç içe geçmiş yerel yaşamı ve köklü kültürü tanıyabilirsiniz. Doğa, fotoğraf ve sorumlu keşif tutkunları için eşsiz bir duraktır.",
    detailEn: "Yemen's Socotra Archipelago in the Indian Ocean feels like a world of its own, with endemic plants and its iconic dragon's blood trees. Discover quiet beaches, white dunes, mountain plateaus, and caves, while coastal villages reveal a way of life shaped by the sea and a rich local heritage. It is an exceptional destination for nature lovers, photographers, and responsible explorers.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Dragon%27s_Blood_Tree%2C_Socotra_Is.jpg/1280px-Dragon%27s_Blood_Tree%2C_Socotra_Is.jpg",
    imageCredit: "Rod Waddington",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Dragon%27s_Blood_Tree,_Socotra_Is.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "GXF",
    titleAr: "شبام حضرموت",
    titleTr: "Şibam Hadramut",
    titleEn: "Shibam Hadramawt",
    descAr: "تُعرف بمانهاتن الصحراء لبيوتها الطينية الشاهقة التي تعود لقرون عديدة.",
    descTr: "Yüzyıllara dayanan yüksek kerpiç evleriyle bilinen Çöl Manhattan'ı.",
    descEn: "Known as the Manhattan of the Desert for its centuries-old, high-rise mud-brick houses.",
    detailAr: "في وادي حضرموت، تجمع سيئون بين أجواء الواحات وعمق التاريخ الحضرمي، وتُعد نقطة انطلاق لاكتشاف القصور الطينية والأسواق والوديان المحيطة. وعلى مقربة منها تقف شبام، المدينة المسوّرة التي اشتهرت بأبراجها الطينية الشاهقة حتى لُقبت بمانهاتن الصحراء. تكشف الرحلة بين سيئون وشبام عن براعة العمارة الطينية، وطرق التجارة القديمة، وكرم الضيافة في حضرموت.",
    detailTr: "Hadramut Vadisi'ndeki Seyun, vaha atmosferini köklü Hadramut tarihiyle birleştirir; kerpiç sarayları, çarşıları ve çevredeki vadileri keşfetmek için ideal bir başlangıç noktasıdır. Yakınındaki surlarla çevrili Şibam, yükselen kerpiç kuleleri nedeniyle Çöl Manhattan'ı olarak anılır. Seyun ve Şibam arasında yapacağınız yolculuk, kerpiç mimarinin ustalığını, eski ticaret yollarını ve Hadramut'un misafirperverliğini tanıtır.",
    detailEn: "In the Hadramawt Valley, Seiyun blends an oasis atmosphere with the region's deep history and makes a good base for exploring mud-brick palaces, markets, and nearby valleys. Close by, walled Shibam is famed for its towering mud-brick buildings and is often called the Manhattan of the Desert. Together, the two cities reveal the craft of traditional architecture, ancient trade routes, and Hadramawt hospitality.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Shibam_Wadi_Hadhramaut_Yemen.jpg/1280px-Shibam_Wadi_Hadhramaut_Yemen.jpg",
    imageCredit: "Jialiang Gao",
    imageLicense: "CC BY-SA 3.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Shibam_Wadi_Hadhramaut_Yemen.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    code: "IBB",
    titleAr: "إب الخضراء",
    titleTr: "Yeşil İbb",
    titleEn: "Green Ibb",
    descAr: "مدينة جبلية يكسوها الخضار وتشتهر بمدرجاتها الزراعية وقراها التاريخية.",
    descTr: "Yeşil dağları, teraslı tarlaları ve tarihi köyleriyle tanınan bir şehir.",
    descEn: "A mountain city of green highlands, terraced fields, and historic villages.",
    detailAr: "تُعرف إب بلقب «اللواء الأخضر»؛ فمرتفعاتها ومدرجاتها الزراعية تكتسي بالخضرة في موسم الأمطار، وتطل منها قرى حجرية ووديان واسعة على مشاهد جبلية آسرة. يمكن للزائر استكشاف مدينة إب القديمة وأسواقها، والتوجه إلى جبال بعدان وحصن حب وقرى جبل حبيش، حيث تجتمع العمارة التقليدية مع الطبيعة الريفية وذاكرة الطرق التجارية القديمة.",
    detailTr: "İbb, «Yeşil Sancak» adıyla bilinir. Yüksek yaylaları ve teraslı tarlaları yağmur mevsiminde yeşile bürünür; taş köyler ve geniş vadiler etkileyici dağ manzaralarına açılır. Ziyaretçiler Eski İbb'yi ve çarşılarını keşfedebilir, Ba'dan Dağları'na, Habb Kalesi'ne ve Cebel Habîş köylerine uzanarak geleneksel mimariyi, kırsal doğayı ve eski ticaret yollarının izlerini görebilir.",
    detailEn: "Ibb is known as the Green Province. Its highlands and terraced fields turn lush in the rainy season, with stone villages and broad valleys opening onto striking mountain scenery. Explore Old Ibb and its markets, then visit the Ba'dan mountains, Habb Fort, and villages around Jabal Habashi to experience traditional architecture, rural landscapes, and traces of historic trade routes.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Ibb_Governorate_-_Yemen_-_360%C2%B0_panoramas_%282023%29.jpg/1280px-Ibb_Governorate_-_Yemen_-_360%C2%B0_panoramas_%282023%29.jpg",
    imageCredit: "Fuad Al-Qrize",
    imageLicense: "CC BY 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Ibb_Governorate_-_Yemen_-_360%C2%B0_panoramas_(2023).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0/"
  },
  {
    code: "GXF",
    titleAr: "سيئون",
    titleTr: "Seyun",
    titleEn: "Seiyun",
    descAr: "واحة حضرمية تحتضن قصور الطين والأسواق، وبوابة إلى وادي حضرموت.",
    descTr: "Kerpiç sarayları ve çarşılarıyla Hadramut Vadisi'nin vaha şehri.",
    descEn: "A Hadramawt oasis city with mud-brick palaces and markets, and a gateway to the valley.",
    detailAr: "تتوسط سيئون وادي حضرموت وتشتهر بقصر السلطان الكثيري، أحد أبرز معالم العمارة الطينية في المنطقة، وبأسواقها التي تحفظ ملامح الحياة الحضرمية. تمنحك شوارعها وواحات النخيل المحيطة بها فرصة للتعرف إلى تاريخ الدولة الكثيرية وطرق التجارة القديمة، كما تجعلها موقعاً مناسباً لزيارة شبام والقرى التاريخية والوديان القريبة.",
    detailTr: "Seyun, Hadramut Vadisi'nin merkezinde yer alır ve bölgenin en önemli kerpiç mimari eserlerinden biri olan Kesiri Sultan Sarayı ile geleneksel Hadramut yaşamını yansıtan çarşılarıyla tanınır. Sokakları ve çevresindeki hurma vahaları, Kesiri Devleti'nin tarihini ve eski ticaret yollarını keşfetme fırsatı verir. Şibam'a, tarihi köylere ve yakın vadilere yapılacak geziler için de elverişli bir başlangıç noktasıdır.",
    detailEn: "At the heart of the Hadramawt Valley, Seiyun is known for the Sultan al-Kathiri Palace, a landmark of regional mud-brick architecture, and markets that reflect local life. Its streets and surrounding palm oases offer a glimpse into the history of the Kathiri Sultanate and old trade routes. Seiyun is also a convenient base for visiting Shibam, historic villages, and nearby valleys.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg/1280px-Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg",
    imageCredit: "JialiangGao",
    imageLicense: "CC BY-SA 3.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    code: "TAI",
    titleAr: "تعز",
    titleTr: "Taiz",
    titleEn: "Taiz",
    descAr: "مدينة تاريخية بين الجبال، تزدان بقلعة القاهرة ومدارسها وأسواقها القديمة.",
    descTr: "Dağlar arasındaki tarihi şehir; Kahire Kalesi, medreseleri ve eski çarşılarıyla öne çıkar.",
    descEn: "A historic mountain city crowned by Cairo Castle, old schools, and traditional markets.",
    detailAr: "تستقر تعز على سفوح جبل صبر، وتجمع بين المشهد الجبلي والعمق الثقافي لمدينة كانت عاصمة يمنية ومركزاً للعلم والتجارة. تطل قلعة القاهرة على أحيائها وأسواقها، فيما تشهد المدارس التاريخية والجوامع والمدينة القديمة على عصور ازدهارها. ويمكن للزائر الاستمتاع بإطلالات جبل صبر والتعرف إلى الحرف والأسواق المحلية والمطبخ التعزي.",
    detailTr: "Taiz, Cebel Sabır'ın yamaçlarında yer alır ve dağ manzaralarını, bir dönem Yemen başkenti ve önemli bir ilim-ticaret merkezi olmuş şehrin kültürel derinliğiyle birleştirir. Kahire Kalesi mahallelere ve çarşılara yukarıdan bakar; tarihi medreseler, camiler ve eski şehir geçmişteki canlılığı anlatır. Ziyaretçiler Cebel Sabır manzaralarının keyfini çıkarabilir, yerel el sanatlarını, çarşıları ve Taiz mutfağını tanıyabilir.",
    detailEn: "Set on the slopes of Jabal Sabir, Taiz combines mountain scenery with the cultural depth of a former Yemeni capital and center of learning and trade. Cairo Castle overlooks its neighborhoods and markets, while historic schools, mosques, and the old city reflect its past. Visitors can enjoy views from Jabal Sabir and discover local crafts, markets, and Taizi cuisine.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Taiz_%2815182373707%29.jpg/1280px-Taiz_%2815182373707%29.jpg",
    imageCredit: "المصور أنس الحاج",
    imageLicense: "CC BY-SA 2.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Taiz_(15182373707).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
  }
];

const TURKEY_HERITAGE_ITEMS = [
  {
    code: "IST",
    countryCode: "TR",
    titleAr: "إسطنبول",
    titleTr: "İstanbul",
    titleEn: "Istanbul",
    descAr: "مدينة البوسفور التي تجمع بين القصور والمساجد والأسواق وإيقاع الحياة الحديثة.",
    descTr: "Boğaz kıyısında sarayları, camileri ve çarşılarıyla tarih ile modern yaşamı buluşturan şehir.",
    descEn: "A Bosphorus city where palaces, mosques, and bazaars meet modern life.",
    detailAr: "تتوزع إسطنبول على ضفتي البوسفور، وتجمع طبقات من التاريخ البيزنطي والعثماني في مشهد واحد. استكشف آيا صوفيا والجامع الأزرق وقصر توبكابي، ثم اعبر المضيق أو تجول في أسواق المدينة وأحيائها المطلة على البحر.",
    detailTr: "İstanbul, Boğaz'ın iki yakasında Bizans ve Osmanlı tarihini çağdaş yaşamla buluşturur. Ayasofya'yı, Sultanahmet Camii'ni ve Topkapı Sarayı'nı keşfedin; ardından Boğaz'da vapur yolculuğu yapıp deniz kıyısındaki semtlerde dolaşın.",
    detailEn: "Istanbul brings Byzantine and Ottoman history together across both sides of the Bosphorus. Explore Hagia Sophia, the Blue Mosque, and Topkapı Palace, then cross the strait by ferry and wander through its lively waterfront neighborhoods.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/15/Istanbul_City_skyline_at_Sunset.jpg/1280px-Istanbul_City_skyline_at_Sunset.jpg",
    imageCredit: "Husain007",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Istanbul_City_skyline_at_Sunset.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "TZX",
    countryCode: "TR",
    titleAr: "طرابزون",
    titleTr: "Trabzon",
    titleEn: "Trabzon",
    descAr: "مدينة ساحلية على البحر الأسود تحيط بها الجبال الخضراء والقرى المرتفعة.",
    descTr: "Karadeniz kıyısında, yeşil dağları ve yaylalarıyla öne çıkan tarihî liman şehri.",
    descEn: "A historic Black Sea port framed by green mountains and highland villages.",
    detailAr: "تطل طرابزون على البحر الأسود وتحيط بها مرتفعات خضراء وقرى جبلية ذات مناظر آسرة. تضم المدينة آيا صوفيا طرابزون وأسواقاً ساحلية، ومنها يمكن الانطلاق إلى دير سوميلا وبحيرة أوزنجول وهضاب المنطقة.",
    detailTr: "Trabzon, Karadeniz kıyısında yeşil dağlar ve yaylalarla çevrili tarihî bir liman kentidir. Trabzon Ayasofya Müzesi'ni ve sahil çarşılarını gezebilir; Sümela Manastırı'na, Uzungöl'e ve çevredeki yaylalara günübirlik yolculuklar yapabilirsiniz.",
    detailEn: "Trabzon is a historic Black Sea port surrounded by green mountains and highland villages. Visit the Hagia Sophia of Trabzon and the waterfront markets, then explore nearby Sumela Monastery, Uzungöl, and the region's plateaus.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Trabzon%2Charbour.jpg/1280px-Trabzon%2Charbour.jpg",
    imageCredit: "Bertramz",
    imageLicense: "CC BY-SA 3.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Trabzon,harbour.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    code: "ESB",
    countryCode: "TR",
    titleAr: "أنقرة",
    titleTr: "Ankara",
    titleEn: "Ankara",
    descAr: "العاصمة التركية، بمشهد يجمع قلعة أنقرة التاريخية وبرج أتاكوله ومتاحفها.",
    descTr: "Anıtkabir, Ankara Kalesi ve Atakule çevresinde şekillenen başkent.",
    descEn: "Türkiye's capital, known for Anıtkabir, Ankara Castle, and Atakule Tower.",
    detailAr: "أنقرة عاصمة تجمع المؤسسات الحديثة مع آثار الأناضول القديمة. تشمل أبرز محطاتها ضريح أتاتورك ومتحف حضارات الأناضول وقلعة أنقرة، بينما تمنحك أتاكوله إطلالة واسعة على المدينة.",
    detailTr: "Ankara, çağdaş başkent yaşamını Anadolu'nun köklü geçmişiyle birleştirir. Anıtkabir'i, Anadolu Medeniyetleri Müzesi'ni ve Ankara Kalesi'ni ziyaret edin; Atakule'den şehrin geniş manzarasını izleyin.",
    detailEn: "Ankara combines the energy of a modern capital with the long history of Anatolia. Visit Anıtkabir, the Museum of Anatolian Civilizations, and Ankara Castle, then take in the city from Atakule Tower.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Ankara_asv2021-10_img17_Atakule.jpg/1280px-Ankara_asv2021-10_img17_Atakule.jpg",
    imageCredit: "A.Savin",
    imageLicense: "Free Art License 1.3",
    imagePage: "https://commons.wikimedia.org/wiki/File:Ankara_asv2021-10_img17_Atakule.jpg",
    imageLicenseUrl: "https://artlibre.org/licence/lal/en/"
  },
  {
    code: "ASR",
    countryCode: "TR",
    titleAr: "قيصري",
    titleTr: "Kayseri",
    titleEn: "Kayseri",
    descAr: "مدينة أناضولية تاريخية عند سفح جبل إرجييس، تشتهر بعمارتها السلجوقية.",
    descTr: "Erciyes Dağı'nın eteğindeki Selçuklu eserleri ve canlı çarşılarıyla tanınan şehir.",
    descEn: "An Anatolian city beneath Mount Erciyes, with Seljuk landmarks and lively bazaars.",
    detailAr: "تقع قيصري عند سفح جبل إرجييس، وتجمع بين مراكز التسوق والأسواق القديمة وآثار السلاجقة. يبرز جامع بورونغوز وقلعة قيصري في قلب المدينة، فيما تمنح الجبال القريبة فرصاً للتنزه والرياضات الشتوية.",
    detailTr: "Kayseri, Erciyes Dağı'nın eteklerinde Selçuklu mirasını hareketli şehir yaşamıyla bir araya getirir. Bürüngüz Camii'ni, Kayseri Kalesi'ni ve tarihi çarşıları keşfedebilir; yakın çevrede doğa yürüyüşü ve kış sporlarının tadını çıkarabilirsiniz.",
    detailEn: "Kayseri sits beneath Mount Erciyes and blends Seljuk heritage with a lively urban center. See Bürüngüz Mosque, Kayseri Castle, and the historic bazaars, with hiking and winter sports close by.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/76/Kayseri_B%C3%BCr%C3%BCng%C3%BCz_Camii_ve_Erciyes_Da%C4%9F%C4%B1.jpg/1280px-Kayseri_B%C3%BCr%C3%BCng%C3%BCz_Camii_ve_Erciyes_Da%C4%9F%C4%B1.jpg",
    imageCredit: "Abdurrahman Çam",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Kayseri_B%C3%BCr%C3%BCng%C3%BCz_Camii_ve_Erciyes_Da%C4%9F%C4%B1.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "AYT",
    countryCode: "TR",
    titleAr: "أنطاليا",
    titleTr: "Antalya",
    titleEn: "Antalya",
    descAr: "وجهة متوسطية تجمع الشواطئ والمدينة القديمة وبوابة هادريان الرومانية.",
    descTr: "Akdeniz kıyısında plajları, Kaleiçi ve Hadrian Kapısı ile öne çıkan tatil şehri.",
    descEn: "A Mediterranean destination of beaches, Kaleiçi, and the Roman-era Hadrian's Gate.",
    detailAr: "تجمع أنطاليا بين الشواطئ الفيروزية والمدينة القديمة كالييتشي، حيث الأزقة والمرفأ التاريخي وبوابة هادريان الرومانية. وتحيط بها مواقع أثرية وشلالات ومسارات طبيعية تجعلها مناسبة للثقافة والاستجمام.",
    detailTr: "Antalya, turkuaz kıyılarını Kaleiçi'nin dar sokakları, tarihî limanı ve Roma döneminden Hadrian Kapısı ile buluşturur. Çevresindeki antik kentler, şelaleler ve doğa rotaları kültür ve dinlenme için pek çok seçenek sunar.",
    detailEn: "Antalya pairs turquoise beaches with Kaleiçi's narrow streets, historic harbor, and Roman-era Hadrian's Gate. Nearby ancient sites, waterfalls, and nature trails make it a rewarding destination for both culture and relaxation.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Antalya_Kalei%C3%A7i_%C3%9C%C3%A7l%C3%BC_Kap%C4%B1_Hadrian_Kap%C4%B1s%C4%B1.jpg/1280px-Antalya_Kalei%C3%A7i_%C3%9C%C3%A7l%C3%BC_Kap%C4%B1_Hadrian_Kap%C4%B1s%C4%B1.jpg",
    imageCredit: "Iamsinancelebi",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Antalya_Kalei%C3%A7i_%C3%9C%C3%A7l%C3%BC_Kap%C4%B1_Hadrian_Kap%C4%B1s%C4%B1.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "ADB",
    countryCode: "TR",
    titleAr: "إزمير",
    titleTr: "İzmir",
    titleEn: "Izmir",
    descAr: "مدينة أنيقة على بحر إيجة، تشتهر بكورنيشها وساعة كوناك وأجوائها المفتوحة.",
    descTr: "Ege kıyısında Kordon'u, Konak Saat Kulesi ve rahat şehir yaşamıyla tanınan kent.",
    descEn: "An Aegean city celebrated for its waterfront promenade and Konak Clock Tower.",
    detailAr: "تطل إزمير على بحر إيجة وتتميز بكورنيش كوردون الواسع وساعة كوناك التاريخية وأسواق كمرالتي. ومن المدينة يسهل الوصول إلى أفسس وقرى ساحلية ومواقع أثرية تعكس عمق تاريخ المنطقة.",
    detailTr: "İzmir, Ege kıyısındaki Kordon yürüyüş yolu, tarihî Konak Saat Kulesi ve Kemeraltı Çarşısı ile tanınır. Kentten Efes'e, sahil köylerine ve bölgenin geçmişini yansıtan antik alanlara kolayca ulaşabilirsiniz.",
    detailEn: "Izmir is known for the Kordon waterfront, the historic Konak Clock Tower, and Kemeraltı Bazaar. It is also a convenient base for visiting Ephesus, coastal villages, and other archaeological sites across the Aegean region.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/81/Folkart_Towers_2.JPG/1280px-Folkart_Towers_2.JPG",
    imageCredit: "Candemrag",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Folkart_Towers_2.JPG",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "COV",
    countryCode: "TR",
    titleAr: "أضنة / تشوكوروفا",
    titleTr: "Adana / Çukurova",
    titleEn: "Adana / Çukurova",
    descAr: "مدينة نابضة على نهر سيحان، تشتهر بجامع صابانجي وجسر طاش كوبرو ومطبخها.",
    descTr: "Seyhan Nehri, Sabancı Merkez Camii, Taşköprü ve zengin mutfağıyla tanınan şehir.",
    descEn: "A lively Seyhan River city known for Sabancı Central Mosque, Taşköprü, and its cuisine.",
    detailAr: "تقع أضنة في سهل تشوكوروفا الخصب، ويمنحها نهر سيحان وجسر طاش كوبرو التاريخي مشهداً مميزاً. يبرز جامع صابانجي الكبير بين معالمها، كما تشتهر المدينة بمطبخها المحلي وأسواقها النابضة.",
    detailTr: "Adana, verimli Çukurova Ovası'nda Seyhan Nehri kıyısında yer alır. Sabancı Merkez Camii'ni ve tarihî Taşköprü'yü görün; ardından kentin hareketli çarşılarını ve ünlü yöresel mutfağını keşfedin.",
    detailEn: "Adana lies in the fertile Çukurova Plain beside the Seyhan River. Visit the landmark Sabancı Central Mosque and historic Taşköprü, then explore the city's lively markets and celebrated local cuisine.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Adana_Sabanc%C4%B1_Merkez_Camii_ve_Seyhan_Nehri.jpg/1280px-Adana_Sabanc%C4%B1_Merkez_Camii_ve_Seyhan_Nehri.jpg",
    imageCredit: "zamansehri",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Adana_Sabanc%C4%B1_Merkez_Camii_ve_Seyhan_Nehri.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "GZT",
    countryCode: "TR",
    titleAr: "غازي عنتاب",
    titleTr: "Gaziantep",
    titleEn: "Gaziantep",
    descAr: "مدينة جنوبية عريقة تحتضن قلعة عنتاب وتشتهر بمطبخها وأسواقها التاريخية.",
    descTr: "Gaziantep Kalesi, tarihî çarşıları ve güçlü mutfak kültürüyle öne çıkan şehir.",
    descEn: "A historic southeastern city known for its castle, old bazaars, and celebrated cuisine.",
    detailAr: "تشتهر غازي عنتاب بقلعتها التي تتوسط المدينة وبأسواقها التقليدية ومتاحفها، ومنها متحف فسيفساء زيوغما. وتمتزج فيها آثار طرق التجارة القديمة مع ثقافة الطعام، من البقلاوة إلى الأطباق المحلية الغنية.",
    detailTr: "Gaziantep, şehir merkezindeki kalesi, geleneksel çarşıları ve Zeugma Mozaik Müzesi ile köklü bir kültür sunar. Eski ticaret yollarının izlerini taşıyan kent, baklavası ve yöresel yemekleriyle de tanınır.",
    detailEn: "Gaziantep pairs its central castle and traditional bazaars with the Zeugma Mosaic Museum. The city preserves traces of old trade routes and is widely known for its baklava and distinctive regional cuisine.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/1/12/Gaziantep_Kalesi_%28Gaziantep_Castle%29.jpg/1280px-Gaziantep_Kalesi_%28Gaziantep_Castle%29.jpg",
    imageCredit: "Boubacar Amadou Cisse",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Gaziantep_Kalesi_(Gaziantep_Castle).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "DIY",
    countryCode: "TR",
    titleAr: "ديار بكر",
    titleTr: "Diyarbakır",
    titleEn: "Diyarbakır",
    descAr: "مدينة تاريخية على ضفاف دجلة، تشتهر بأسوارها الحجرية وحدائق هفسل.",
    descTr: "Dicle kıyısındaki surları, Hevsel Bahçeleri ve canlı eski şehir dokusuyla tanınır.",
    descEn: "A historic Tigris city famed for its basalt walls and Hevsel Gardens.",
    detailAr: "تحتفظ ديار بكر بواحد من أوسع نطاقات الأسوار التاريخية في المنطقة، المبنية من الحجر البازلتي الداكن. تجول في حي سور الداخلي، وشاهد حدائق هفسل المطلة على دجلة، وتعرف إلى تراث المدينة وأسواقها ومطبخها المحلي.",
    detailTr: "Diyarbakır, koyu bazalt taşından yapılmış etkileyici tarihî surlarıyla öne çıkar. Suriçi'nde dolaşın, Dicle'ye bakan Hevsel Bahçeleri'ni görün ve şehrin kültürel mirasını, çarşılarını ve yerel mutfağını tanıyın.",
    detailEn: "Diyarbakır is distinguished by its extensive historic walls built from dark basalt. Explore the old Suriçi district, look out over the Tigris and Hevsel Gardens, and discover the city's heritage, markets, and local cuisine.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Diyarbak%C4%B1r_Surlar%C4%B1%2C_Diyarbak%C4%B1r_Turkey.jpg/1280px-Diyarbak%C4%B1r_Surlar%C4%B1%2C_Diyarbak%C4%B1r_Turkey.jpg",
    imageCredit: "İbrahimtrn00",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Diyarbak%C4%B1r_Surlar%C4%B1,_Diyarbak%C4%B1r_Turkey.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "KYA",
    countryCode: "TR",
    titleAr: "قونية",
    titleTr: "Konya",
    titleEn: "Konya",
    descAr: "مدينة سلجوقية هادئة تشتهر بمتحف مولانا وعمارتها التاريخية.",
    descTr: "Mevlana Müzesi ve Selçuklu mirasıyla öne çıkan, köklü bir Anadolu şehri.",
    descEn: "An Anatolian city known for the Mevlana Museum and its Seljuk heritage.",
    detailAr: "تجمع قونية بين الإرث السلجوقي وتاريخ جلال الدين الرومي، ويعد متحف مولانا من أبرز معالمها. تشمل الجولة أيضاً مسجد علاء الدين وتلة علاء الدين والأسواق القديمة، فيما تعكس الأحياء الحديثة طابع المدينة الهادئ.",
    detailTr: "Konya, Selçuklu döneminin mirasını Mevlana Celaleddin Rumi'nin hikâyesiyle bir araya getirir. Mevlana Müzesi'ni, Alaeddin Camii'ni ve tarihî çarşıları gezerek şehrin kültürel dokusunu keşfedebilirsiniz.",
    detailEn: "Konya brings its Seljuk heritage together with the story of Mevlana Jalaluddin Rumi. Visit the Mevlana Museum, Alaeddin Mosque, and historic bazaars to experience the city's distinctive cultural character.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Konya_Mevlana_Museum_2568.jpg/1280px-Konya_Mevlana_Museum_2568.jpg",
    imageCredit: "Dosseman",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Konya_Mevlana_Museum_2568.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  }
];

const CITY_GALLERY_IMAGES = {
  Istanbul: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Istanbul_%2815896336182%29.jpg/1280px-Istanbul_%2815896336182%29.jpg",
      imageCredit: "Karsten Wentink",
      imageLicense: "CC BY-SA 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Istanbul_(15896336182).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/Heart_Of_Istanbul_From_Air.jpg/1280px-Heart_Of_Istanbul_From_Air.jpg",
      imageCredit: "Ail Subway",
      imageLicense: "CC BY 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Heart_Of_Istanbul_From_Air.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/3.0"
    }
  ],
  Ankara: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Ankara_Castle_Slope_Historic_Houses_Panorama_2026.jpg/960px-Ankara_Castle_Slope_Historic_Houses_Panorama_2026.jpg",
      imageCredit: "Tolga Bakı",
      imageLicense: "CC BY 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Ankara_Castle_Slope_Historic_Houses_Panorama_2026.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Ankara_city.jpg/960px-Ankara_city.jpg",
      imageCredit: "YGulyayeva",
      imageLicense: "CC BY-SA 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Ankara_city.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0"
    }
  ],
  Kayseri: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c8/City_of_Kayseri%2C_Turkey_and_the_Ercijes_Volcano_-_panoramio.jpg/960px-City_of_Kayseri%2C_Turkey_and_the_Ercijes_Volcano_-_panoramio.jpg",
      imageCredit: "belemita@gmail.com",
      imageLicense: "CC BY 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:City_of_Kayseri,_Turkey_and_the_Ercijes_Volcano_-_panoramio.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/3.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/City_of_Kayseri_under_Mount_Erciyes_-_2014.10_-_panoramio.jpg/960px-City_of_Kayseri_under_Mount_Erciyes_-_2014.10_-_panoramio.jpg",
      imageCredit: "rheins",
      imageLicense: "CC BY 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:City_of_Kayseri_under_Mount_Erciyes_-_2014.10_-_panoramio.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/3.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Kayseri_Meydan_Panorama.jpg/1280px-Kayseri_Meydan_Panorama.jpg",
      imageCredit: "Kamil Saim",
      imageLicense: "CC BY 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Kayseri_Meydan_Panorama.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/2.0"
    },
    {
      img: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Sivas_Avenue_Kayseri.JPG",
      imageCredit: "Turankaya74",
      imageLicense: "Public domain",
      imagePage: "https://commons.wikimedia.org/wiki/File:Sivas_Avenue_Kayseri.JPG",
      imageLicenseUrl: ""
    }
  ],
  Antalya: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/River_in_Olympos_Beyda%C4%9Flar%C4%B1_National_Park.jpg/960px-River_in_Olympos_Beyda%C4%9Flar%C4%B1_National_Park.jpg",
      imageCredit: "Nur Çağlar",
      imageLicense: "CC BY-SA 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:River_in_Olympos_Beyda%C4%9Flar%C4%B1_National_Park.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/Antalya_dusk.JPG/1280px-Antalya_dusk.JPG",
      imageCredit: "Mbilgen",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Antalya_dusk.JPG",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Lower_Duden_Falls.jpg/960px-Lower_Duden_Falls.jpg",
      imageCredit: "Saffron Blaze",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Lower_Duden_Falls.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ],
  Izmir: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Sunset_from_Alsancak_Shore.jpg/1280px-Sunset_from_Alsancak_Shore.jpg",
      imageCredit: "Mors et Vita",
      imageLicense: "CC BY 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Sunset_from_Alsancak_Shore.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Afternoon_from_Kar%C5%9F%C4%B1yaka_Shore.jpg/960px-Afternoon_from_Kar%C5%9F%C4%B1yaka_Shore.jpg",
      imageCredit: "Mors et Vita",
      imageLicense: "CC BY 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Afternoon_from_Kar%C5%9F%C4%B1yaka_Shore.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0"
    }
  ],
  Trabzon: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Trabzon_view_4858_panorama.jpg/1280px-Trabzon_view_4858_panorama.jpg",
      imageCredit: "Dosseman",
      imageLicense: "CC BY-SA 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Trabzon_view_4858_panorama.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Trabzon_-_panoramio.jpg/1280px-Trabzon_-_panoramio.jpg",
      imageCredit: "bynyalcin",
      imageLicense: "CC BY 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Trabzon_-_panoramio.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/3.0"
    }
  ],
  "Old Sana'a": [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/At_Night_in_Sana%27a%2C_Yemen_%2811007909864%29.jpg/1280px-At_Night_in_Sana%27a%2C_Yemen_%2811007909864%29.jpg",
      imageCredit: "Rod Waddington",
      imageLicense: "CC BY-SA 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:At_Night_in_Sana%27a,_Yemen_(11007909864).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/San%27a03_flickr.jpg/960px-San%27a03_flickr.jpg",
      imageCredit: "Ai@ce",
      imageLicense: "CC BY 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:San%27a03_flickr.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/2.0"
    }
  ],
  "Socotra Island": [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Arher_dunes_%286408219309%29.jpg/1280px-Arher_dunes_%286408219309%29.jpg",
      imageCredit: "Gerry & Bonni",
      imageLicense: "CC BY 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Arher_dunes_(6408219309).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/2.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Coast%2C_Socotra_Island_%2812447577503%29.jpg/1280px-Coast%2C_Socotra_Island_%2812447577503%29.jpg",
      imageCredit: "Rod Waddington",
      imageLicense: "CC BY-SA 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Coast,_Socotra_Island_(12447577503).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    }
  ],
  "Adana / Çukurova": [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Adana1.jpg/960px-Adana1.jpg",
      imageCredit: "Anatolianpride",
      imageLicense: "Public domain",
      imagePage: "https://commons.wikimedia.org/wiki/File:Adana1.jpg",
      imageLicenseUrl: ""
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Adana_-_Dilberler_Sekisi_03.JPG/1280px-Adana_-_Dilberler_Sekisi_03.JPG",
      imageCredit: "Zeynel Cebeci",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Adana_-_Dilberler_Sekisi_03.JPG",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Ta%C5%9Fk%C3%B6pr%C3%BC%27n%C3%BCn_Panoramik_Foto%C4%9Fraf%C4%B1.jpg/1280px-Ta%C5%9Fk%C3%B6pr%C3%BC%27n%C3%BCn_Panoramik_Foto%C4%9Fraf%C4%B1.jpg",
      imageCredit: "MUSTAFA TOR",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Ta%C5%9Fk%C3%B6pr%C3%BC%27n%C3%BCn_Panoramik_Foto%C4%9Fraf%C4%B1.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ],
  Gaziantep: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a8/Gaziantep_1250590.jpg/1280px-Gaziantep_1250590.jpg",
      imageCredit: "Nevit Dilmen",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Gaziantep_1250590.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      img: "https://upload.wikimedia.org/wikipedia/commons/a/ab/Gaziantep_street_large.jpg",
      imageCredit: "annette von spiegel",
      imageLicense: "GFDL 1.2+",
      imagePage: "https://commons.wikimedia.org/wiki/File:Gaziantep_street_large.jpg",
      imageLicenseUrl: "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html"
    }
  ],
  Diyarbakır: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Diyarbakirmosque218.jpg/739px-Diyarbakirmosque218.jpg",
      imageCredit: "Soman",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Diyarbakirmosque218.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Diyarbakr_Western_City_Wall.JPG/1280px-Diyarbakr_Western_City_Wall.JPG",
      imageCredit: "Bjørn Christian Tørrissen",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Diyarbakr_Western_City_Wall.JPG",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ],
  "Shibam Hadhramawt": [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/146_%C5%A0ibam.jpg/1280px-146_%C5%A0ibam.jpg",
      imageCredit: "Ljuba brank",
      imageLicense: "GFDL 1.2+",
      imagePage: "https://commons.wikimedia.org/wiki/File:146_%C5%A0ibam.jpg",
      imageLicenseUrl: "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/149_%C5%A0ibam.jpg/1280px-149_%C5%A0ibam.jpg",
      imageCredit: "Ljuba brank",
      imageLicense: "GFDL 1.2+",
      imagePage: "https://commons.wikimedia.org/wiki/File:149_%C5%A0ibam.jpg",
      imageLicenseUrl: "https://www.gnu.org/licenses/old-licenses/fdl-1.2.html"
    }
  ],
  "Green Ibb": [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ca/Al_Mashannah%2C_Ibb_%2855538746756%29.jpg/960px-Al_Mashannah%2C_Ibb_%2855538746756%29.jpg",
      imageCredit: "Fuad Al-Qrize",
      imageLicense: "CC BY 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Al_Mashannah,_Ibb_(55538746756).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Al_Mashannah%2C_Ibb_%2855538747336%29.jpg/960px-Al_Mashannah%2C_Ibb_%2855538747336%29.jpg",
      imageCredit: "Fuad Al-Qrize",
      imageLicense: "CC BY 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Al_Mashannah,_Ibb_(55538747336).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0"
    }
  ],
  Seiyun: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Saiyun_%282285894259%29.jpg/1280px-Saiyun_%282285894259%29.jpg",
      imageCredit: "Dan",
      imageLicense: "CC BY-SA 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Saiyun_(2285894259).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Saiyun_%282285901213%29.jpg/1280px-Saiyun_%282285901213%29.jpg",
      imageCredit: "Dan",
      imageLicense: "CC BY-SA 2.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Saiyun_(2285901213).jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0"
    }
  ],
  Taiz: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/28/Al-Huria_Square_%D8%B3%D8%A7%D8%AD%D8%A9_%D8%A7%D9%84%D8%AD%D8%B1%D9%8A%D8%A9_-_panoramio.jpg/1280px-Al-Huria_Square_%D8%B3%D8%A7%D8%AD%D8%A9_%D8%A7%D9%84%D8%AD%D8%B1%D9%8A%D8%A9_-_panoramio.jpg",
      imageCredit: "Tariq Ahmed",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Al-Huria_Square_%D8%B3%D8%A7%D8%AD%D8%A9_%D8%A7%D9%84%D8%AD%D8%B1%D9%8A%D8%A9_-_panoramio.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    },
    {
      img: "https://upload.wikimedia.org/wikipedia/commons/1/10/Taizz.jpg",
      imageCredit: "Apie",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Taizz.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ],
  Konya: [
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/Central_Konya.jpg/1280px-Central_Konya.jpg",
      imageCredit: "Quintucket",
      imageLicense: "CC BY-SA 4.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Central_Konya.jpg",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0"
    },
    {
      img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/06/Aziziye_Mosque%2C_Konya.JPG/1280px-Aziziye_Mosque%2C_Konya.JPG",
      imageCredit: "Nedim Ardoğa",
      imageLicense: "CC BY-SA 3.0",
      imagePage: "https://commons.wikimedia.org/wiki/File:Aziziye_Mosque,_Konya.JPG",
      imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0"
    }
  ]
};

const I18N = {
  ar: {
    pageTitle: "أجنحة سبأ | حجز رحلات اليمن وتركيا",
    cancelSuccess: "تم إلغاء الحجز وتحرير المقعد",
    seatRequired: "يرجى اختيار مقعد أولاً",
    bookingSuccess: "تم تأكيد حجز المقعد",
    signOutError: "تعذر تسجيل الخروج",
    signedOut: "تم تسجيل الخروج",
    welcomeUser: "مرحباً",
    seatMapLabel: "مخطط مقاعد الطائرة",
    rowLabel: "الصف",
    closeLabel: "إغلاق",
    navAriaLabel: "روابط التنقل",
    drawerAriaLabel: "قائمة الموقع",
    drawerNavAriaLabel: "روابط الأقسام",
    authTabsLabel: "خيارات الحساب",
    globeAriaLabel: "مشهد لمسار الطيران بين تركيا واليمن",
    bookingValidationName: "يرجى إدخال اسم المسافر.",
    bookingValidationPassport: "يرجى إدخال رقم الجواز أو الهوية.",
    saveLocalWarning: "تم الحفظ محلياً؛ تعذر المزامنة. تحقق من إعدادات الاتصال.",
    authValidationName: "يرجى إدخال الاسم الكامل.",
    authValidationEmail: "يرجى إدخال البريد الإلكتروني.",
    authValidationEmailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
    authValidationPassword: "يرجى إدخال كلمة المرور.",
    authValidationPasswordLength: "يجب أن تتكون كلمة المرور من 6 أحرف على الأقل.",
    brandName: "أجنحة سبأ",
    brandSub: "تركيا ⇄ اليمن",
    navFlights: "الرحلات",
    navHeritage: "وجهات اليمن وتركيا",
    navBookings: "حجوزاتي",
    navContact: "تواصل معنا",
    contactHeading: "تواصل معنا",
    contactSub: "أرسل استفسارك إلى فريق الدعم وسنساعدك.",
    contactFullName: "الاسم الكامل",
    contactEmail: "البريد الإلكتروني",
    contactIssueType: "نوع المشكلة",
    contactIssuePlaceholder: "اختر نوع المشكلة",
    contactIssueBooking: "مشكلة في الحجز",
    contactIssuePayment: "مشكلة في الدفع/التذكرة PDF",
    contactIssueChange: "تعديل/إلغاء رحلة",
    contactIssueGeneral: "استفسار عام",
    contactIssueOther: "أخرى",
    contactBookingNumber: "رقم الحجز (اختياري)",
    contactDescription: "وصف المشكلة",
    contactSubmit: "إرسال الرسالة",
    contactValidationName: "يرجى إدخال الاسم الكامل.",
    contactValidationEmail: "يرجى إدخال البريد الإلكتروني.",
    contactValidationEmailInvalid: "يرجى إدخال بريد إلكتروني صحيح.",
    contactValidationIssue: "يرجى اختيار نوع المشكلة.",
    contactValidationDescription: "يرجى وصف المشكلة.",
    contactConfigError: "عنوان بريد الدعم غير مضبوط. يرجى المحاولة لاحقاً.",
    contactSubject: "رسالة تواصل جديدة",
    contactSuccess: "تم تجهيز الرسالة في تطبيق البريد. أرسلها من التطبيق لإكمال الإرسال.",
    assistantBrand: "المساعد الذكي لأجنحة سبأ",
    assistantTitle: "مساعد أجنحة سبأ الذكي",
    assistantIntro: "اسأل عن الرحلات والمقاعد والتذاكر ومحطات التوقف.",
    assistantQuestionLabel: "اكتب سؤالك",
    assistantQuestionPlaceholder: "مثال: أفضل رحلة من إسطنبول إلى صنعاء؟",
    assistantAsk: "اسأل",
    assistantSuggestionsLabel: "اقتراحات سريعة",
    assistantPromptBestFlight: "أفضل رحلة من إسطنبول إلى صنعاء",
    assistantPromptStops: "ما هي محطات التوقف المتاحة؟",
    assistantPromptPdf: "كيف أحمّل تذكرة PDF؟",
    assistantPromptAirports: "المدن التركية التي فيها مطارات كبيرة",
    assistantGreeting: "مرحباً! اسألني عن الرحلات أو الحجوزات أو التذاكر.",
    assistantEmptyQuestion: "اكتب سؤالاً أو اختر أحد الاقتراحات.",
    assistantThinking: "أبحث في معلومات الرحلات...",
    assistantError: "تعذر إعداد إجابة الآن. حاول مرة أخرى.",
    assistantBestFlightHeader: "أقل سعر سياحي لرحلة مدرجة على هذا المسار:",
    assistantFlightDetail: "{flight}: من {origin} إلى {destination}، الإقلاع {departure} والوصول {arrival}، المدة {duration}، ابتداءً من ${price}.",
    assistantNoFlight: "لا توجد حالياً رحلة مدرجة من {origin} إلى {destination}.",
    assistantNoFlightsForCity: "لا توجد رحلات مدرجة حالياً من {city} أو إليها.",
    assistantRouteDirect: "نموذج المسار المستقل يقدّر أن الرحلة مباشرة.",
    assistantRouteStop: "تقدير نموذج المسار (منفصل عن أوقات بطاقة الرحلة): توقف في {stop}، ومدة التوقف المحسوبة {duration}.",
    assistantStopsIntro: "محطات التوقف الموجودة في بيانات المسارات:",
    assistantStopLine: "{stop} — مدة توقف تقديرية {duration}",
    assistantNoStops: "لا تظهر محطات توقف في بيانات المسارات الحالية.",
    assistantFlightsHeading: "الرحلات المدرجة حالياً:",
    assistantFlightLine: "{flight}: {origin} → {destination}، {departure}–{arrival}، {duration}، ابتداءً من ${price}.",
    assistantAirportsIntro: "المدن التركية التي تضم مطارات ضمن بيانات الموقع:",
    assistantPdfInstructions: "لفتح تذكرتك، انتقل إلى «حجوزاتي» واختر «تحميل التذكرة PDF» للحجز المؤكد، ثم اختر «حفظ بتنسيق PDF» في نافذة الطباعة.",
    assistantBookingInstructions: "للحجز: اختر مدينتي المغادرة والوصول والتاريخ والدرجة ثم ابحث. اختر رحلة ومقعداً متاحاً، وأدخل اسم المسافر ورقم الجواز/الهوية، ثم أكّد الحجز.",
    assistantContactInstructions: "استخدم قسم «تواصل معنا» واملأ النموذج؛ زر الإرسال يفتح تطبيق البريد برسالة جاهزة لإرسالها.",
    assistantFallback: "أستطيع المساعدة بمواعيد الرحلات المدرجة ومحطات التوقف والمدن التركية، وخطوات الحجز والمقاعد وتذكرة PDF والتواصل مع الدعم. جرّب أحد الاقتراحات.",
    loginBtn: "تسجيل الدخول",
    logoutBtn: "تسجيل الخروج",
    heroTag: "رحلات مباشرة ومجدولة • تركيا ↔ اليمن",
    heroTitle: "سافر بين تركيا واليمن",
    exploreFlights: "استعرض الرحلات",
    guideWelcome: "مرحباً بك في أجنحة سبأ!",
    guideToggle: "إظهار أو إخفاء رسالة المرشد",
    guideClose: "إغلاق الرسالة",
    dateInvalid: "تاريخ غير صالح",
    calendarPrevious: "الشهر السابق",
    calendarNext: "الشهر التالي",
    drawerHome: "الرئيسية",
    drawerBooking: "حجز رحلة",
    drawerDestinations: "الوجهات: اليمن - تركيا",
    drawerSeats: "اختيار المقاعد / المقصورة",
    drawerAbout: "من نحن",
    menuToggle: "فتح القائمة",
    drawerClose: "إغلاق القائمة",
    languageLabel: "اللغة",
    aboutKicker: "من نحن",
    aboutTitle: "أجنحة سبأ",
    aboutIntro: "منصة حجز تذاكر طيران ذكية ومبتكرة مخصصة لتسهيل السفر والربط الجوي بين اليمن وتركيا، عبر تجربة رقمية سريعة وآمنة وواضحة.",
    aboutVisionTitle: "رؤيتنا ورسالتنا",
    aboutVision: "نقدم تجربة حجز سلسة وواضحة تتيح للمسافرين اختيار المسارات والمقاعد داخل مقصورة الطائرة بسهولة، بواجهة عصرية تناسب المسافر العربي والتركي.",
    aboutRoutesTitle: "مساراتنا",
    aboutRoutes: "ربط مباشر ومخطط بين تركيا واليمن، يشمل إسطنبول، أنقرة، طرابزون، أنطاليا وإزمير، وصنعاء، عدن، سيئون، تعز والمكلا.",
    featurePill: "مزايانا",
    featureModalTitle: "مزايانا",
    destinationPrompt: "من أجل الاستعراض حدد نقطة الوصول",
    featureService: "خدمة أسرع وأسهل، وأسعار أقل وجودة أعلى.",
    featurePdf: "دعم تحميل التذكرة PDF فوراً.",
    featureDestinations: "اختيار وجهة ينقل المستخدم تلقائياً إلى نظرة عامة على المدن ومعالمها مع الصور.",
    cityBackLabel: "← رجوع",
    featureRoutesTitle: "مسارات مخصصة",
    featureRoutes: "خيارات مصممة خصيصاً للربط الجوي بين مدن اليمن وتركيا.",
    featureSeatsTitle: "مقصورة تفاعلية",
    featureSeats: "استعراض واضح للمقصورة واختيار المقاعد المتاحة بسهولة.",
    featureBookingTitle: "حجوزات سريعة وآمنة",
    featureBooking: "إدارة سريعة ومفهومة للحجوزات والتذاكر والمقعد المختار.",
    featureLanguagesTitle: "تجربة ثنائية اللغة",
    featureLanguages: "واجهة متوازنة بالعربية والتركية تناسب احتياجات المسافر.",
    photoCredit: "الصورة:",
    imageFallback: "تعذّر تحميل الصورة؛ رسم بديل باسم المدينة.",
    cityGalleryPrevious: "الصورة السابقة",
    cityGalleryNext: "الصورة التالية",
    cityGalleryLabel: "معرض صور المدينة",
    cityGalleryPaginationLabel: "اختيار صورة من المعرض",
    cityGalleryGoTo: "الانتقال إلى الصورة {number}",
    cityGalleryImageAlt: "صورة {city}، {current} من {total}",
    globeTitle: "مسار الطيران بين تركيا واليمن",
    globeSub: "مسار جوي تقريبي بين تركيا واليمن",
    routeRadarKicker: "رادار مسارات الطيران",
    corridorKicker: "رصيف ممر الرحلات",
    corridorTurkey: "تركيا",
    corridorYemen: "اليمن",
    corridorSearch: "بحث",
    corridorLive: "مباشر",
    routeActiveLabel: "المسار النشط",
    routeDurationLabel: "المدة التقديرية",
    routeLayoverLabel: "التوقف",
    routeIstanbulSana: "إسطنبول ⇄ صنعاء",
    routeIstanbulAden: "إسطنبول ⇄ عدن",
    routeAntalyaSana: "أنطاليا ⇄ صنعاء",
    routeAnkaraSana: "أنقرة ⇄ صنعاء",
    routeDurationIstanbulSana: "7 س 15 د",
    routeDurationIstanbulAden: "6 س 40 د",
    routeDurationAntalyaSana: "7 س 50 د",
    routeDurationAnkaraSana: "8 س 05 د",
    routeLayoverIstanbulSana: "توقف واحد • دبي",
    routeLayoverIstanbulAden: "توقف واحد • الدوحة",
    routeLayoverAntalyaSana: "توقف واحد • دبي",
    routeLayoverAnkaraSana: "توقف واحد • إسطنبول",
    fromCountryLabel: "دولة المغادرة",
    fromLabel: "مدينة المغادرة",
    toCountryLabel: "دولة الوصول",
    toLabel: "مدينة الوصول",
    selectCountry: "اختر الدولة",
    selectCountryFirst: "اختر الدولة أولاً",
    selectCity: "اختر المدينة",
    countryYemen: "اليمن",
    countryTurkey: "تركيا",
    dateLabel: "تاريخ السفر",
    cabinLabel: "الدرجة",
    cabinEco: "السياحية",
    cabinBus: "رجال الأعمال",
    searchBtn: "بحث عن رحلة",
    allOption: "كل المدن المتاحة",
    cityIST: "إسطنبول (IST)",
    cityESB: "أنقرة (ESB)",
    citySAH: "صنعاء (SAH)",
    cityADE: "عدن (ADE)",
    citySCT: "سقطرى (SCT)",
    cityIBB: "إب (IBB)",
    cityGXF: "سيئون (GXF)",
    cityTAI: "تعز (TAI)",
    cityRIY: "الريان / المكلا (RIY)",
    cityHOD: "الحديدة (HOD)",
    cityTZX: "طرابزون (TZX)",
    cityAYT: "أنطاليا (AYT)",
    cityADB: "إزمير (ADB)",
    noMatchingFlights: "لا توجد رحلات مجدولة مطابقة للمسار المحدد حالياً.",
    routeSelectionError: "يرجى اختيار دولة ومدينة صحيحتين للمغادرة والوصول.",
    citySelectionRequired: "يرجى اختيار مدينتي المغادرة والوصول أولاً.",
    flightsHeading: "الرحلات المتاحة",
    flightsSub: "اختر رحلة لفتح خريطة المقاعد التفاعلية وتأكيد الحجز",
    heritageHeading: "اليمن: تاريخ وحضارة وطبيعة",
    heritageSub: "بطاقات تفاعلية ثلاثية الأبعاد (3D Tilt) تبرز أبرز المعالم اليمنية",
    turkeyHeritageHeading: "تركيا: تاريخ وحضارة ومدن",
    turkeyHeritageSub: "اكتشف المدن التركية ومعالمها التاريخية وطبيعتها المتنوعة",
    backHome: "العودة للرئيسية",
    bookCity: "احجز رحلة إلى هذه المدينة",
    bookingsHeading: "حجوزاتي وتذاكري",
    bookingsSub: "الحجوزات المحفوظة مع إمكانية الإلغاء وتحرير المقعد فوراً",
    seatFree: "متاح",
    seatTaken: "محجوز",
    seatSelected: "اختيارك",
    seatAisle: "ممر",
    passengerNameLabel: "اسم المسافر",
    passportLabel: "رقم الجواز / الهوية",
    passengerNamePlaceholder: "مثال: سلمان أحمد",
    passengerPassportPlaceholder: "مثال: Y1234567",
    noSeatSelected: "لم يتم اختيار مقعد بعد",
    confirmBookingBtn: "تأكيد الحجز",
    selectSeatAction: "اختيار المقعد والحجز",
    noBookings: "لا توجد حجوزات مسجلة حتى الآن.",
    cancelBooking: "إلغاء الحجز",
    ticketDownload: "تحميل التذكرة PDF",
    ticketTitle: "بطاقة الصعود إلى الطائرة",
    ticketSampleLabel: "أجنحة سبأ — بطاقة صعود تجريبية",
    ticketSampleMark: "بطاقة صعود تجريبية",
    ticketPrintHelp: "في نافذة الطباعة، اختر «حفظ بتنسيق PDF» لتنزيل التذكرة.",
    ticketPrintAction: "تحميل التذكرة PDF",
    ticketClose: "إغلاق التذكرة",
    ticketBookingNumber: "رقم الحجز",
    ticketFlightNumber: "رقم الرحلة",
    ticketPassenger: "اسم المسافر",
    ticketEmail: "البريد الإلكتروني",
    ticketOrigin: "المغادرة",
    ticketDestination: "الوصول",
    ticketCountry: "الدولة",
    ticketCity: "المدينة",
    ticketCabin: "درجة السفر",
    ticketSeat: "المقعد",
    ticketStatus: "حالة الحجز",
    ticketConfirmed: "مؤكد",
    ticketTravelDate: "تاريخ السفر",
    ticketRouteSchedule: "جدول المسار الإرشادي",
    ticketDeparture: "الإقلاع",
    ticketArrival: "الوصول",
    ticketTransit: "محطة التوقف",
    ticketDirect: "رحلة مباشرة",
    ticketOneStop: "توقف واحد",
    ticketLocalTime: "التوقيت المحلي",
    ticketTimezoneDifference: "فرق التوقيت التقريبي عن المغادرة: {difference}",
    ticketSuggestedStop: "محطة مقترحة",
    ticketTransitNotice: "الأوقات والمحطات وفروق التوقيت إرشادية وقد تتغير، ما لم تُحدَّد رحلة تشغيلية فعلية.",
    ticketDuration: "المدة التقريبية",
    ticketHoursUnit: "س",
    ticketMinutesUnit: "د",
    transitJED: "جدة (JED)",
    transitCAI: "القاهرة (CAI)",
    authTitle: "حساب المسافر",
    authLoginTab: "تسجيل الدخول",
    authSignupTab: "إنشاء حساب جديد",
    authFullName: "الاسم الكامل",
    authFullNamePlaceholder: "مثال: سلمان أحمد",
    emailLabel: "البريد الإلكتروني",
    authEmailPlaceholder: "مثال: name@example.com",
    passwordLabel: "كلمة المرور",
    authSubmit: "تسجيل الدخول",
    authCreateAccount: "إنشاء الحساب",
    authSignupSuccess: "تم إنشاء طلب حسابك. تفقد بريدك الإلكتروني واضغط رابط التأكيد قبل تسجيل الدخول.",
    authEmailUnconfirmed: "هذا البريد غير مؤكّد بعد. يرجى تأكيده من الرابط المرسل إلى بريدك قبل تسجيل الدخول.",
    authSignInRequired: "يرجى تسجيل الدخول أو إنشاء حساب أولاً لإتمام حجز رحلتك",
    authUnavailable: "خدمة المصادقة غير متاحة حالياً. أعد المحاولة لاحقاً.",
    authSignupError: "تعذر إنشاء الحساب. تحقق من البريد وكلمة المرور ثم أعد المحاولة.",
    authLoginError: "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور ثم أعد المحاولة.",
    authNetworkError: "تعذر الاتصال بخدمة المصادقة. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.",
    authGoogle: "المتابعة باستخدام Google",
    authGoogleError: "تعذر بدء تسجيل الدخول باستخدام Google. أعد المحاولة لاحقاً.",
    authOr: "أو",
    authSessionError: "تعذر التحقق من جلسة الدخول الحالية.",
  },
  tr: {
    pageTitle: "Saba Wings | Yemen ve Türkiye Uçuş Rezervasyonu",
    cancelSuccess: "Rezervasyon iptal edildi ve koltuk boşaltıldı",
    seatRequired: "Lütfen önce bir koltuk seçin",
    bookingSuccess: "Koltuk rezervasyonu onaylandı",
    signOutError: "Çıkış yapılamadı",
    signedOut: "Çıkış yapıldı",
    welcomeUser: "Hoş geldiniz",
    seatMapLabel: "Uçak koltuk planı",
    rowLabel: "Sıra",
    closeLabel: "Kapat",
    navAriaLabel: "Gezinme bağlantıları",
    drawerAriaLabel: "Site menüsü",
    drawerNavAriaLabel: "Bölüm bağlantıları",
    authTabsLabel: "Hesap seçenekleri",
    globeAriaLabel: "Türkiye ile Yemen arasındaki uçuş rotası görseli",
    bookingValidationName: "Lütfen yolcu adını girin.",
    bookingValidationPassport: "Lütfen pasaport veya kimlik numarasını girin.",
    saveLocalWarning: "Yerel olarak kaydedildi; eşitleme başarısız oldu. Bağlantı ayarlarını kontrol edin.",
    authValidationName: "Lütfen adınızı ve soyadınızı girin.",
    authValidationEmail: "Lütfen e-posta adresinizi girin.",
    authValidationEmailInvalid: "Lütfen geçerli bir e-posta adresi girin.",
    authValidationPassword: "Lütfen şifrenizi girin.",
    authValidationPasswordLength: "Şifre en az 6 karakter olmalıdır.",
    brandName: "Saba Wings",
    brandSub: "Türkiye ⇄ Yemen",
    navFlights: "Uçuşlar",
    navHeritage: "Yemen ve Türkiye Destinasyonları",
    navBookings: "Biletlerim",
    navContact: "Bize Ulaş",
    contactHeading: "Bize Ulaş",
    contactSub: "Sorunuzu destek ekibimize gönderin, size yardımcı olalım.",
    contactFullName: "Ad Soyad",
    contactEmail: "E-posta adresiniz",
    contactIssueType: "Sorun türü",
    contactIssuePlaceholder: "Sorun türünü seçin",
    contactIssueBooking: "Rezervasyon sorunu",
    contactIssuePayment: "Ödeme/PDF bilet sorunu",
    contactIssueChange: "Uçuş değişikliği/iptali",
    contactIssueGeneral: "Genel soru",
    contactIssueOther: "Diğer",
    contactBookingNumber: "Rezervasyon numarası (isteğe bağlı)",
    contactDescription: "Sorunun açıklaması",
    contactSubmit: "Gönder",
    contactValidationName: "Lütfen adınızı ve soyadınızı girin.",
    contactValidationEmail: "Lütfen e-posta adresinizi girin.",
    contactValidationEmailInvalid: "Lütfen geçerli bir e-posta adresi girin.",
    contactValidationIssue: "Lütfen sorun türünü seçin.",
    contactValidationDescription: "Lütfen sorununuzu açıklayın.",
    contactConfigError: "Destek e-posta adresi ayarlanmamış. Lütfen daha sonra tekrar deneyin.",
    contactSubject: "Yeni iletişim mesajı",
    contactSuccess: "Mesaj e-posta uygulamanızda hazırlandı. Göndermeyi tamamlamak için uygulamadan gönderin.",
    assistantBrand: "Saba Wings Yapay Zekâ Asistanı",
    assistantTitle: "Saba Wings Akıllı Asistanı",
    assistantIntro: "Uçuşlar, koltuklar, biletler ve aktarma noktaları hakkında sorun.",
    assistantQuestionLabel: "Sorunuzu yazın",
    assistantQuestionPlaceholder: "Örnek: İstanbul'dan Sana'ya en iyi uçuş?",
    assistantAsk: "Sor",
    assistantSuggestionsLabel: "Hızlı öneriler",
    assistantPromptBestFlight: "İstanbul'dan Sana'ya en iyi uçuş",
    assistantPromptStops: "Hangi aktarma noktaları mevcut?",
    assistantPromptPdf: "PDF biletimi nasıl indirebilirim?",
    assistantPromptAirports: "Büyük havalimanları bulunan Türk şehirleri",
    assistantGreeting: "Merhaba! Uçuşlar, rezervasyonlar veya biletler hakkında soru sorun.",
    assistantEmptyQuestion: "Bir soru yazın veya önerilerden birini seçin.",
    assistantThinking: "Uçuş bilgileri kontrol ediliyor...",
    assistantError: "Şu anda yanıt oluşturulamadı. Lütfen tekrar deneyin.",
    assistantBestFlightHeader: "Bu rota için listelenen en düşük Ekonomi sınıfı ücreti:",
    assistantFlightDetail: "{flight}: {origin} – {destination}, kalkış {departure}, varış {arrival}, süre {duration}, ${price} tutarından başlayan fiyatlarla.",
    assistantNoFlight: "{origin} – {destination} arasında şu anda listelenmiş uçuş yok.",
    assistantNoFlightsForCity: "{city} kalkışlı veya varışlı şu anda listelenmiş uçuş yok.",
    assistantRouteDirect: "Bağımsız rota modeli bu güzergahı direkt olarak tahmin ediyor.",
    assistantRouteStop: "Rota modelinin ayrı tahmini (uçuş kartındaki saatlerden bağımsız): {stop} aktarması ve {duration} tahmini aktarma süresi.",
    assistantStopsIntro: "Rota verilerinde bulunan aktarma noktaları:",
    assistantStopLine: "{stop} — tahmini aktarma süresi {duration}",
    assistantNoStops: "Mevcut rota verilerinde aktarma noktası bulunmuyor.",
    assistantFlightsHeading: "Şu anda listelenen uçuşlar:",
    assistantFlightLine: "{flight}: {origin} → {destination}, {departure}–{arrival}, {duration}, ${price} tutarından başlayan fiyatlarla.",
    assistantAirportsIntro: "Platformun rota verilerinde bulunan Türk havalimanı şehirleri:",
    assistantPdfInstructions: "Biletinizi açmak için «Biletlerim» bölümüne gidin ve onaylanmış rezervasyonda «Bileti PDF olarak indir» seçeneğini kullanın. Yazdırma penceresinde «PDF olarak kaydet» seçeneğini seçin.",
    assistantBookingInstructions: "Rezervasyon için kalkış/varış şehirlerini, tarihi ve kabin sınıfını seçip arama yapın. Bir uçuş ve boş koltuk seçin, yolcu adı ile pasaport/kimlik numarasını girin ve rezervasyonu onaylayın.",
    assistantContactInstructions: "«Bize Ulaş» bölümündeki formu doldurun. Gönder düğmesi, mesajınız hazır şekilde e-posta uygulamanızı açar.",
    assistantFallback: "Listelenen uçuşlar, aktarma noktaları, Türk havalimanı şehirleri, rezervasyon ve koltuk seçimi, PDF bilet ve destek iletişimi hakkında yardımcı olabilirim. Önerilerden birini deneyin.",
    loginBtn: "Giriş Yap",
    logoutBtn: "Çıkış Yap",
    heroTag: "Planlı Uçuşlar • Türkiye ⇄ Yemen",
    heroTitle: "Türkiye ile Yemen arasında seyahat edin",
    exploreFlights: "Uçuşları Gör",
    guideWelcome: "Saba Wings'e hoş geldiniz!",
    guideToggle: "Rehber mesajını göster veya gizle",
    guideClose: "Mesajı kapat",
    dateInvalid: "Geçersiz tarih",
    calendarPrevious: "Önceki ay",
    calendarNext: "Sonraki ay",
    languageLabel: "Dil",
    drawerHome: "Ana Sayfa",
    drawerBooking: "Uçuş Rezervasyonu",
    drawerDestinations: "Rotalar: Yemen - Türkiye",
    drawerSeats: "Koltuk / Kabin Seçimi",
    drawerAbout: "Hakkımızda",
    menuToggle: "Menüyü aç",
    drawerClose: "Menüyü kapat",
    aboutKicker: "Hakkımızda",
    aboutTitle: "Saba Wings",
    aboutIntro: "Yemen ile Türkiye arasındaki seyahati ve hava bağlantısını kolaylaştırmak için tasarlanmış; hızlı, güvenli ve anlaşılır dijital uçak bilet rezervasyon platformu.",
    aboutVisionTitle: "Vizyonumuz ve Misyonumuz",
    aboutVision: "Yolcuların güzergahları ve uçak kabinindeki koltukları kolayca seçebileceği, modern, sade ve Arapça-Türkçe kullanıcılara uygun bir rezervasyon deneyimi sunuyoruz.",
    aboutRoutesTitle: "Uçuş Rotalarımız",
    aboutRoutes: "Türkiye ile Yemen arasında planlı bağlantılar: İstanbul, Ankara, Trabzon, Antalya ve İzmir ile Sana, Aden, Seyun, Taiz ve Al Mukalla.",
    featurePill: "Özelliklerimiz",
    featureModalTitle: "Özelliklerimiz",
    destinationPrompt: "İncelemek için varış noktasını seçin",
    featureService: "Daha hızlı ve kolay hizmet, daha uygun fiyatlar ve daha yüksek kalite.",
    featurePdf: "Anında PDF bilet indirme desteği.",
    featureDestinations: "Bir destinasyon seçmek, kullanıcıyı fotoğraflı şehirler ve önemli noktalar genel bakışına otomatik olarak götürür.",
    cityBackLabel: "← Geri",
    featureRoutesTitle: "Özel Rotalar",
    featureRoutes: "Yemen ve Türkiye şehirleri arasında hava bağlantısına özel seçenekler.",
    featureSeatsTitle: "Etkileşimli Kabin",
    featureSeats: "Kabin düzenini net biçimde inceleyin ve müsait koltuğu kolayca seçin.",
    featureBookingTitle: "Hızlı ve Güvenli Rezervasyon",
    featureBooking: "Rezervasyonları, biletleri ve seçilen koltuğu kolayca yönetin.",
    featureLanguagesTitle: "İki Dilli Deneyim",
    featureLanguages: "Yolcu ihtiyacına uygun Arapça ve Türkçe dengeli arayüz.",
    photoCredit: "Fotoğraf:",
    imageFallback: "Fotoğraf yüklenemedi; şehir adıyla yedek görsel gösteriliyor.",
    cityGalleryPrevious: "Önceki fotoğraf",
    cityGalleryNext: "Sonraki fotoğraf",
    cityGalleryLabel: "Şehir fotoğraf galerisi",
    cityGalleryPaginationLabel: "Galeriden fotoğraf seçin",
    cityGalleryGoTo: "{number}. fotoğrafa git",
    cityGalleryImageAlt: "{city} fotoğrafı, {total} içinde {current}.",
    globeTitle: "Türkiye–Yemen uçuş rotası",
    globeSub: "Türkiye ile Yemen arasında örnek uçuş rotası",
    routeRadarKicker: "AIRLINE ROUTE RADAR",
    corridorKicker: "FLIGHT CORRIDOR DECK",
    corridorTurkey: "Türkiye",
    corridorYemen: "Yemen",
    corridorSearch: "Ara",
    corridorLive: "CANLI",
    routeActiveLabel: "AKTİF ROTA",
    routeDurationLabel: "TAHMİNİ SÜRE",
    routeLayoverLabel: "AKTARMALAR",
    routeIstanbulSana: "İstanbul ⇄ Sana'a",
    routeIstanbulAden: "İstanbul ⇄ Aden",
    routeAntalyaSana: "Antalya ⇄ Sana'a",
    routeAnkaraSana: "Ankara ⇄ Sana'a",
    routeDurationIstanbulSana: "7 sa 15 dk",
    routeDurationIstanbulAden: "6 sa 40 dk",
    routeDurationAntalyaSana: "7 sa 50 dk",
    routeDurationAnkaraSana: "8 sa 05 dk",
    routeLayoverIstanbulSana: "1 aktarma • Dubai",
    routeLayoverIstanbulAden: "1 aktarma • Doha",
    routeLayoverAntalyaSana: "1 aktarma • Dubai",
    routeLayoverAnkaraSana: "1 aktarma • İstanbul",
    fromCountryLabel: "Nereden",
    fromLabel: "Kalkış Şehri",
    toCountryLabel: "Nereye",
    toLabel: "Varış Şehri",
    selectCountry: "Ülke seçin",
    selectCountryFirst: "Önce ülke seçin",
    selectCity: "Şehir seçin",
    countryYemen: "Yemen",
    countryTurkey: "Türkiye",
    dateLabel: "Uçuş Tarihi",
    cabinLabel: "Kabin",
    cabinEco: "Ekonomi",
    cabinBus: "Business",
    searchBtn: "Uçuş Ara",
    allOption: "Tüm Şehirler",
    cityIST: "İstanbul (IST)",
    cityESB: "Ankara (ESB)",
    citySAH: "Sana (SAH)",
    cityADE: "Aden (ADE)",
    citySCT: "Sokotra (SCT)",
    cityIBB: "İbb (IBB)",
    cityGXF: "Seyun (GXF)",
    cityTAI: "Taiz (TAI)",
    cityRIY: "Rayyan / Mukalla (RIY)",
    cityHOD: "Hodeidah (HOD)",
    cityTZX: "Trabzon (TZX)",
    cityAYT: "Antalya (AYT)",
    cityADB: "İzmir (ADB)",
    noMatchingFlights: "Seçilen rota için şu anda planlanmış uçuş bulunmuyor.",
    routeSelectionError: "Lütfen kalkış ve varış için geçerli ülke ve şehirleri seçin.",
    citySelectionRequired: "Lütfen önce kalkış ve varış şehirlerini seçin.",
    flightsHeading: "Uygun Uçuşlar",
    flightsSub: "İnteraktif koltuk haritasını açmak ve rezervasyon yapmak için uçuş seçin",
    heritageHeading: "Tarih, Kültür ve Doğa",
    heritageSub: "Öne çıkan Yemen mekanlarını sunan 3D eğimli kartlar",
    turkeyHeritageHeading: "Türkiye: Tarih, Kültür ve Doğa",
    turkeyHeritageSub: "Türkiye'nin şehirlerini, tarihî yapılarını ve farklı doğal güzelliklerini keşfedin",
    backHome: "Ana Sayfaya Dön",
    bookCity: "Bu şehre uçuş ayırt",
    bookingsHeading: "Rezervasyonlarım",
    bookingsSub: "Kaydedilen biletler ve anında koltuk boşa çıkarma imkanı",
    seatFree: "Boş",
    seatTaken: "Dolu",
    seatSelected: "Seçiminiz",
    seatAisle: "Koridor",
    passengerNameLabel: "Yolcu Adı Soyadı",
    passportLabel: "Pasaport / Kimlik No",
    passengerNamePlaceholder: "Örnek: Salman Ahmet",
    passengerPassportPlaceholder: "Örnek: Y1234567 / Kimlik No",
    noSeatSelected: "Henüz koltuk seçilmedi",
    confirmBookingBtn: "Rezervasyonu Onayla",
    selectSeatAction: "Koltuk Seç",
    noBookings: "Henüz kayıtlı rezervasyon bulunmuyor.",
    cancelBooking: "İptal Et",
    ticketDownload: "Bileti PDF olarak indir",
    ticketTitle: "Biniş Kartı",
    ticketSampleLabel: "Saba Wings — Örnek Biniş Kartı",
    ticketSampleMark: "ÖRNEK BİNİŞ KARTI",
    ticketPrintHelp: "Yazdırma penceresinde bileti indirmek için “PDF olarak kaydet” seçeneğini seçin.",
    ticketPrintAction: "Bileti PDF olarak indir",
    ticketClose: "Bileti kapat",
    ticketBookingNumber: "Rezervasyon numarası",
    ticketFlightNumber: "Uçuş numarası",
    ticketPassenger: "Yolcu adı",
    ticketEmail: "E-posta",
    ticketOrigin: "Kalkış",
    ticketDestination: "Varış",
    ticketCountry: "Ülke",
    ticketCity: "Şehir",
    ticketCabin: "Kabin sınıfı",
    ticketSeat: "Koltuk",
    ticketStatus: "Rezervasyon durumu",
    ticketConfirmed: "Onaylandı",
    ticketTravelDate: "Uçuş tarihi",
    ticketRouteSchedule: "Tahmini rota programı",
    ticketDeparture: "Kalkış",
    ticketArrival: "Varış",
    ticketTransit: "Aktarma noktası",
    ticketDirect: "Direkt uçuş",
    ticketOneStop: "Tek aktarma",
    ticketLocalTime: "Yerel saat",
    ticketTimezoneDifference: "Kalkışa göre yaklaşık saat farkı: {difference}",
    ticketSuggestedStop: "Önerilen aktarma",
    ticketTransitNotice: "Gerçek bir operasyonel uçuş belirtilmediği sürece saatler, aktarmalar ve saat farkları bilgilendirme amaçlıdır ve değişebilir.",
    ticketDuration: "Tahmini süre",
    ticketHoursUnit: "sa",
    ticketMinutesUnit: "dk",
    transitJED: "Cidde (JED)",
    transitCAI: "Kahire (CAI)",
    authTitle: "Yolcu Hesabı",
    authLoginTab: "Giriş Yap",
    authSignupTab: "Yeni Hesap Oluştur",
    authFullName: "Ad Soyad",
    authFullNamePlaceholder: "Örnek: Salman Ahmet",
    emailLabel: "E-posta",
    authEmailPlaceholder: "Örnek: name@example.com",
    passwordLabel: "Şifre",
    authSubmit: "Giriş Yap",
    authCreateAccount: "Hesap Oluştur",
    authSignupSuccess: "Hesap talebiniz oluşturuldu. Giriş yapmadan önce e-postanızı kontrol edin ve onay bağlantısına tıklayın.",
    authEmailUnconfirmed: "E-posta adresiniz henüz doğrulanmadı. Giriş yapmadan önce gönderilen bağlantıyı kullanarak doğrulayın.",
    authSignInRequired: "Rezervasyonunuzu tamamlamak için lütfen önce giriş yapın veya bir hesap oluşturun.",
    authUnavailable: "Kimlik doğrulama hizmeti şu anda kullanılamıyor. Lütfen daha sonra tekrar deneyin.",
    authSignupError: "Hesap oluşturulamadı. E-posta ve şifreyi kontrol edip tekrar deneyin.",
    authLoginError: "Giriş yapılamadı. E-posta ve şifreyi kontrol edip tekrar deneyin.",
    authNetworkError: "Kimlik doğrulama hizmetine bağlanılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.",
    authGoogle: "Google ile devam et",
    authGoogleError: "Google ile giriş başlatılamadı. Lütfen daha sonra tekrar deneyin.",
    authOr: "veya",
    authSessionError: "Mevcut oturum doğrulanamadı.",
  },
  en: {
    pageTitle: "Saba Wings | Yemen and Türkiye Flight Booking",
    cancelSuccess: "Booking cancelled and seat released",
    seatRequired: "Please select a seat first",
    bookingSuccess: "Seat booking confirmed",
    signOutError: "Could not sign out",
    signedOut: "Signed out",
    welcomeUser: "Welcome",
    seatMapLabel: "Airplane seat map",
    rowLabel: "Row",
    closeLabel: "Close",
    navAriaLabel: "Navigation links",
    drawerAriaLabel: "Site menu",
    drawerNavAriaLabel: "Section links",
    authTabsLabel: "Account options",
    globeAriaLabel: "Illustration of the flight route between Türkiye and Yemen",
    bookingValidationName: "Please enter the passenger's name.",
    bookingValidationPassport: "Please enter a passport or ID number.",
    saveLocalWarning: "Saved locally, but synchronization failed. Check the connection settings.",
    authValidationName: "Please enter your full name.",
    authValidationEmail: "Please enter your email address.",
    authValidationEmailInvalid: "Please enter a valid email address.",
    authValidationPassword: "Please enter your password.",
    authValidationPasswordLength: "The password must be at least 6 characters long.",
    brandName: "Saba Wings",
    brandSub: "Türkiye ⇄ Yemen",
    navFlights: "Flights",
    navHeritage: "Yemen and Türkiye Destinations",
    navBookings: "My Bookings",
    navContact: "Contact Us",
    contactHeading: "Contact Us",
    contactSub: "Send your question to our support team and we will help.",
    contactFullName: "Full name",
    contactEmail: "Your email address",
    contactIssueType: "Issue type",
    contactIssuePlaceholder: "Select an issue type",
    contactIssueBooking: "Booking issue",
    contactIssuePayment: "Payment/PDF ticket issue",
    contactIssueChange: "Change/cancel a trip",
    contactIssueGeneral: "General inquiry",
    contactIssueOther: "Other",
    contactBookingNumber: "Booking number (optional)",
    contactDescription: "Describe the issue",
    contactSubmit: "Send message",
    contactValidationName: "Please enter your full name.",
    contactValidationEmail: "Please enter your email address.",
    contactValidationEmailInvalid: "Please enter a valid email address.",
    contactValidationIssue: "Please select an issue type.",
    contactValidationDescription: "Please describe the issue.",
    contactConfigError: "The support email address is not configured. Please try again later.",
    contactSubject: "New contact message",
    contactSuccess: "Your message is ready in your email app. Send it there to complete delivery.",
    assistantBrand: "Saba AI Assistant",
    assistantTitle: "Saba Wings AI Assistant",
    assistantIntro: "Ask about flights, seats, tickets, and stopovers.",
    assistantQuestionLabel: "Enter your question",
    assistantQuestionPlaceholder: "Example: Best flight from Istanbul to Sana'a?",
    assistantAsk: "Ask",
    assistantSuggestionsLabel: "Quick suggestions",
    assistantPromptBestFlight: "Best flight from Istanbul to Sana'a",
    assistantPromptStops: "Which stopover hubs are available?",
    assistantPromptPdf: "How do I download a PDF ticket?",
    assistantPromptAirports: "Turkish cities with major airports",
    assistantGreeting: "Hello! Ask me about flights, bookings, or tickets.",
    assistantEmptyQuestion: "Type a question or choose one of the suggestions.",
    assistantThinking: "Checking the flight information...",
    assistantError: "I couldn't prepare an answer right now. Please try again.",
    assistantBestFlightHeader: "Lowest listed Economy fare for this route:",
    assistantFlightDetail: "{flight}: {origin} to {destination}, departs {departure}, arrives {arrival}, duration {duration}, from ${price}.",
    assistantNoFlight: "There is currently no listed flight from {origin} to {destination}.",
    assistantNoFlightsForCity: "There are currently no listed flights to or from {city}.",
    assistantRouteDirect: "The separate route model estimates a direct itinerary.",
    assistantRouteStop: "Separate route-model estimate (independent of the flight-card times): a stop in {stop} with an estimated transfer of {duration}.",
    assistantStopsIntro: "Stopover hubs present in the route data:",
    assistantStopLine: "{stop} — estimated transfer time {duration}",
    assistantNoStops: "No stopovers appear in the current route data.",
    assistantFlightsHeading: "Flights currently listed:",
    assistantFlightLine: "{flight}: {origin} → {destination}, {departure}–{arrival}, {duration}, from ${price}.",
    assistantAirportsIntro: "Turkish airport cities in the platform's route data:",
    assistantPdfInstructions: "Go to My Bookings and choose Download Ticket PDF for a confirmed booking. In the print dialog, select Save as PDF.",
    assistantBookingInstructions: "To book: choose departure and arrival cities, date, and cabin class, then search. Select a flight and available seat, enter the passenger's name and passport/ID number, and confirm the booking.",
    assistantContactInstructions: "Open the Contact Us section and complete the form. Send message opens your email app with the message ready to send.",
    assistantFallback: "I can help with listed flight times, stopovers, Turkish airport cities, booking and seat selection, PDF tickets, and support contact. Try one of the suggestions.",
    loginBtn: "Sign in",
    logoutBtn: "Sign out",
    heroTag: "Scheduled Flights • Türkiye ↔ Yemen",
    heroTitle: "Travel between Türkiye and Yemen",
    exploreFlights: "Explore Flights",
    guideWelcome: "Welcome to Saba Wings!",
    guideToggle: "Show or hide the guide message",
    guideClose: "Close message",
    drawerHome: "Home",
    drawerBooking: "Book a Flight",
    drawerDestinations: "Destinations: Yemen - Türkiye",
    drawerSeats: "Seat / Cabin Selection",
    drawerAbout: "About Us",
    menuToggle: "Open menu",
    drawerClose: "Close menu",
    languageLabel: "Language",
    aboutKicker: "About Us",
    aboutTitle: "Saba Wings",
    aboutIntro: "An innovative, smart flight-booking platform designed to make travel and air connections between Yemen and Türkiye easier through a fast, secure, and clear digital experience.",
    aboutVisionTitle: "Our Vision and Mission",
    aboutVision: "We offer a smooth, clear booking experience where travelers can easily choose routes and seats in the aircraft cabin through a modern interface for Arabic- and Turkish-speaking passengers.",
    aboutRoutesTitle: "Our Routes",
    aboutRoutes: "Scheduled connections between Türkiye and Yemen, including Istanbul, Ankara, Trabzon, Antalya, and Izmir, as well as Sana'a, Aden, Seiyun, Taiz, and Al Mukalla.",
    featurePill: "Our Features",
    featureModalTitle: "Our Features",
    destinationPrompt: "Select a destination to browse",
    featureService: "Faster, easier service, lower prices, and higher quality.",
    featurePdf: "Instant PDF ticket download support.",
    featureDestinations: "Selecting a destination automatically takes the user to an overview of cities and landmarks with photos.",
    cityBackLabel: "← Back",
    featureRoutesTitle: "Dedicated Routes",
    featureRoutes: "Flight options tailored to connect cities across Yemen and Türkiye.",
    featureSeatsTitle: "Interactive Cabin",
    featureSeats: "Explore the cabin layout and easily choose an available seat.",
    featureBookingTitle: "Fast, Secure Bookings",
    featureBooking: "Easily manage bookings, tickets, and selected seats.",
    featureLanguagesTitle: "Bilingual Experience",
    featureLanguages: "A balanced Arabic and Turkish interface for travelers.",
    photoCredit: "Photo:",
    imageFallback: "The image could not be loaded; showing a city-name fallback.",
    cityGalleryPrevious: "Previous photo",
    cityGalleryNext: "Next photo",
    cityGalleryLabel: "City photo gallery",
    cityGalleryPaginationLabel: "Choose a gallery photo",
    cityGalleryGoTo: "Go to photo {number}",
    cityGalleryImageAlt: "{city} photo, {current} of {total}",
    globeTitle: "Türkiye–Yemen flight route",
    globeSub: "Illustrative flight route between Türkiye and Yemen",
    routeRadarKicker: "AIRLINE ROUTE RADAR",
    corridorKicker: "FLIGHT CORRIDOR DECK",
    corridorTurkey: "Türkiye",
    corridorYemen: "Yemen",
    corridorSearch: "Search",
    corridorLive: "LIVE",
    routeActiveLabel: "ACTIVE ROUTE",
    routeDurationLabel: "EST. DURATION",
    routeLayoverLabel: "LAYOVER",
    routeIstanbulSana: "Istanbul ⇄ Sana'a",
    routeIstanbulAden: "Istanbul ⇄ Aden",
    routeAntalyaSana: "Antalya ⇄ Sana'a",
    routeAnkaraSana: "Ankara ⇄ Sana'a",
    routeDurationIstanbulSana: "7h 15m",
    routeDurationIstanbulAden: "6h 40m",
    routeDurationAntalyaSana: "7h 50m",
    routeDurationAnkaraSana: "8h 05m",
    routeLayoverIstanbulSana: "1 stop • Dubai",
    routeLayoverIstanbulAden: "1 stop • Doha",
    routeLayoverAntalyaSana: "1 stop • Dubai",
    routeLayoverAnkaraSana: "1 stop • Istanbul",
    fromCountryLabel: "Departure Country",
    fromLabel: "Departure City",
    toCountryLabel: "Arrival Country",
    toLabel: "Arrival City",
    selectCountry: "Select a country",
    selectCountryFirst: "Select a country first",
    selectCity: "Select a city",
    countryYemen: "Yemen",
    countryTurkey: "Türkiye",
    dateLabel: "Travel Date",
    cabinLabel: "Cabin Class",
    cabinEco: "Economy",
    cabinBus: "Business",
    searchBtn: "Search Flights",
    allOption: "All Available Cities",
    cityIST: "Istanbul (IST)",
    cityESB: "Ankara (ESB)",
    citySAH: "Sana'a (SAH)",
    cityADE: "Aden (ADE)",
    citySCT: "Socotra (SCT)",
    cityIBB: "Ibb (IBB)",
    cityGXF: "Seiyun (GXF)",
    cityTAI: "Taiz (TAI)",
    cityRIY: "Riyan / Al Mukalla (RIY)",
    cityHOD: "Hodeidah (HOD)",
    cityTZX: "Trabzon (TZX)",
    cityAYT: "Antalya (AYT)",
    cityADB: "Izmir (ADB)",
    noMatchingFlights: "There are currently no scheduled flights for the selected route.",
    routeSelectionError: "Please select valid departure and arrival countries and cities.",
    citySelectionRequired: "Please select your departure and arrival cities first.",
    flightsHeading: "Available Flights",
    flightsSub: "Choose a flight to open the interactive seat map and continue booking",
    heritageHeading: "Yemen: History, Culture, and Nature",
    heritageSub: "Interactive cards featuring Yemen's notable destinations",
    turkeyHeritageHeading: "Türkiye: History, Culture, and Cities",
    turkeyHeritageSub: "Explore Türkiye's cities, historic landmarks, and varied landscapes",
    backHome: "Back to Home",
    bookCity: "Book a Flight to This City",
    bookingsHeading: "My Bookings and Tickets",
    bookingsSub: "Saved bookings with cancellation and immediate seat release",
    seatFree: "Available",
    seatTaken: "Reserved",
    seatSelected: "Your selection",
    seatAisle: "Aisle",
    passengerNameLabel: "Passenger Name",
    passportLabel: "Passport / ID Number",
    passengerNamePlaceholder: "Example: Salman Ahmed",
    passengerPassportPlaceholder: "Example: Y1234567 / ID number",
    noSeatSelected: "No seat selected yet",
    confirmBookingBtn: "Confirm Booking",
    selectSeatAction: "Choose Seat and Book",
    noBookings: "No bookings have been recorded yet.",
    cancelBooking: "Cancel Booking",
    ticketDownload: "Download Ticket PDF",
    ticketTitle: "Boarding Pass",
    ticketSampleLabel: "Saba Wings — Sample / Boarding Pass",
    ticketSampleMark: "SAMPLE BOARDING PASS",
    ticketPrintHelp: "In the print dialog, choose “Save as PDF” to download the ticket.",
    ticketPrintAction: "Download Ticket PDF",
    ticketClose: "Close Ticket",
    ticketBookingNumber: "Booking Number",
    ticketFlightNumber: "Flight Number",
    ticketPassenger: "Passenger Name",
    ticketEmail: "Email",
    ticketOrigin: "Departure",
    ticketDestination: "Arrival",
    ticketCountry: "Country",
    ticketCity: "City",
    ticketCabin: "Cabin Class",
    ticketSeat: "Seat",
    ticketStatus: "Booking Status",
    ticketConfirmed: "Confirmed",
    ticketTravelDate: "Travel Date",
    ticketRouteSchedule: "Indicative Route Schedule",
    ticketDeparture: "Departure",
    ticketArrival: "Arrival",
    ticketTransit: "Transit Stop",
    ticketDirect: "Direct",
    ticketOneStop: "One stop",
    ticketLocalTime: "Local time",
    ticketTimezoneDifference: "Approximate time difference from departure: {difference}",
    ticketSuggestedStop: "Suggested stop",
    ticketTransitNotice: "Times, stopovers, and time differences are indicative and may change unless an operational flight is specified.",
    ticketDuration: "Approximate duration",
    ticketHoursUnit: "h",
    ticketMinutesUnit: "m",
    transitJED: "Jeddah (JED)",
    transitCAI: "Cairo (CAI)",
    authTitle: "Traveler Account",
    authLoginTab: "Sign In",
    authSignupTab: "Create an Account",
    authFullName: "Full Name",
    authFullNamePlaceholder: "Example: Salman Ahmed",
    emailLabel: "Email Address",
    authEmailPlaceholder: "Example: name@example.com",
    passwordLabel: "Password",
    authSubmit: "Sign In",
    authCreateAccount: "Create Account",
    authSignupSuccess: "Your account request was created. Check your email and follow the confirmation link before signing in.",
    authEmailUnconfirmed: "This email is not confirmed yet. Please use the link sent to your inbox before signing in.",
    authSignInRequired: "Please sign in or create an account before completing your booking.",
    authUnavailable: "Authentication is currently unavailable. Please try again later.",
    authSignupError: "Could not create the account. Check your email and password, then try again.",
    authLoginError: "Could not sign in. Check your email and password, then try again.",
    authNetworkError: "Could not connect to authentication. Check your internet connection and try again.",
    authGoogle: "Continue with Google",
    authGoogleError: "Could not start Google sign-in. Please try again later.",
    authOr: "or",
    authSessionError: "Could not verify the current session.",
    dateInvalid: "Invalid date",
    calendarPrevious: "Previous month",
    calendarNext: "Next month"
  }
};

const SUPPORTED_LANGUAGES = ["ar", "tr", "en"];
const AI_CONFIG = {
  endpoint: "/.netlify/functions/gemini",
  model: "gemini-2.5-flash"
};
const savedLanguage = localStorage.getItem("saba_language");
let currentLang = SUPPORTED_LANGUAGES.includes(savedLanguage) ? savedLanguage : "tr";
let currentUser = null;
let authSessionChecked = false;
let bookings = JSON.parse(localStorage.getItem("saba_bookings") || "[]");
let activeFlight = null;
let selectedSeat = null;
let lastAssistantQuestion = null;
let lastAssistantPromptKey = null;
let assistantRequestSequence = 0;
let assistantConversationStarted = false;
let authMode = "login";
let authMessageKey = null;
let authMessageType = "error";

const DATE_LOCALES = {
  ar: "ar",
  tr: "tr-TR",
  en: "en-US"
};
let dateCalendarMonth = null;

function parseDateValue(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (
    date.getFullYear() !== Number(match[1]) ||
    date.getMonth() !== Number(match[2]) - 1 ||
    date.getDate() !== Number(match[3])
  ) {
    return null;
  }
  return date;
}

function dateValueFromParts(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function updateLocalizedDateDisplay() {
  const dateInput = document.getElementById("dateInput");
  const display = document.getElementById("dateInputDisplay");
  if (!dateInput || !display) return;
  const value = dateInput.value;
  display.textContent = value ? formatDate(value) : "";
  display.dataset.value = value;
}

function renderDateCalendar() {
  const dateInput = document.getElementById("dateInput");
  const calendar = document.getElementById("dateCalendar");
  const title = document.getElementById("dateCalendarTitle");
  const weekdays = document.getElementById("dateCalendarWeekdays");
  const grid = document.getElementById("dateCalendarGrid");
  if (!dateInput || !calendar || !title || !weekdays || !grid) return;

  const selectedDate = parseDateValue(dateInput.value);
  if (!dateCalendarMonth) {
    dateCalendarMonth = selectedDate
      ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1)
      : new Date();
  }
  const locale = DATE_LOCALES[currentLang];
  title.textContent = dateCalendarMonth.toLocaleDateString(locale, {
    month: "long",
    year: "numeric"
  });

  const weekStart = currentLang === "tr" ? 1 : currentLang === "ar" ? 6 : 0;
  const weekdayLabels = [];
  for (let index = 0; index < 7; index += 1) {
    const date = new Date(2024, 0, 7 + index);
    weekdayLabels.push(
      date.toLocaleDateString(locale, { weekday: "short" })
    );
  }
  weekdays.innerHTML = Array.from({ length: 7 }, (_, index) =>
    `<span>${weekdayLabels[(weekStart + index) % 7]}</span>`
  ).join("");

  const year = dateCalendarMonth.getFullYear();
  const month = dateCalendarMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const gridStart = (firstDay - weekStart + 7) % 7;
  const gridDate = new Date(year, month, 1 - gridStart);
  const selectedValue = selectedDate ? dateValueFromParts(selectedDate) : "";
  const cells = [];
  for (let index = 0; index < 42; index += 1) {
    const value = dateValueFromParts(gridDate);
    const isOutside = gridDate.getMonth() !== month;
    const isSelected = value === selectedValue;
    cells.push(
      `<button type="button" data-date="${value}" class="${isOutside ? "is-outside" : ""} ${isSelected ? "is-selected" : ""}" aria-label="${gridDate.toLocaleDateString(locale, { dateStyle: "long" })}">${gridDate.toLocaleDateString(locale, { day: "numeric" })}</button>`
    );
    gridDate.setDate(gridDate.getDate() + 1);
  }
  grid.innerHTML = cells.join("");
}

function setLocalizedDateValue(value) {
  const dateInput = document.getElementById("dateInput");
  if (!parseDateValue(value)) return;
  dateInput.value = value;
  dateCalendarMonth = null;
  updateLocalizedDateDisplay();
  renderDateCalendar();
  dateInput.dispatchEvent(new Event("change", { bubbles: true }));
}

function toggleDateCalendar(forceOpen) {
  const calendar = document.getElementById("dateCalendar");
  const display = document.getElementById("dateInputDisplay");
  const shouldOpen = typeof forceOpen === "boolean"
    ? forceOpen
    : calendar.classList.contains("hidden");
  calendar.classList.toggle("hidden", !shouldOpen);
  display.setAttribute("aria-expanded", String(shouldOpen));
  if (shouldOpen) renderDateCalendar();
}

function formatDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
  if (!match) return value || "";

  const [, year, month, day] = match;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (
    date.getUTCFullYear() !== Number(year) ||
    date.getUTCMonth() !== Number(month) - 1 ||
    date.getUTCDate() !== Number(day)
  ) {
    return I18N[currentLang].dateInvalid;
  }

  return date.toLocaleDateString(DATE_LOCALES[currentLang], {
    day: "numeric",
    month: "long",
    weekday: "long",
    year: "numeric",
    calendar: "gregory",
    timeZone: "UTC"
  });
}

document.getElementById("dateInputDisplay").addEventListener("click", () => {
  toggleDateCalendar();
});

document.getElementById("dateCalendarPrev").addEventListener("click", () => {
  if (!dateCalendarMonth) dateCalendarMonth = new Date();
  dateCalendarMonth = new Date(
    dateCalendarMonth.getFullYear(),
    dateCalendarMonth.getMonth() - 1,
    1
  );
  renderDateCalendar();
});

document.getElementById("dateCalendarNext").addEventListener("click", () => {
  if (!dateCalendarMonth) dateCalendarMonth = new Date();
  dateCalendarMonth = new Date(
    dateCalendarMonth.getFullYear(),
    dateCalendarMonth.getMonth() + 1,
    1
  );
  renderDateCalendar();
});

document.getElementById("dateCalendarGrid").addEventListener("click", (event) => {
  const button = event.target.closest("[data-date]");
  if (!button) return;
  setLocalizedDateValue(button.dataset.date);
  toggleDateCalendar(false);
});

document.addEventListener("click", (event) => {
  const picker = event.target.closest(".localized-date-picker");
  if (!picker) toggleDateCalendar(false);
});

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function getAirport(code) {
  return AIRPORTS[code] || {
    offset: 3,
    lat: 15,
    lon: 45
  };
}

function getAirportLabel(code) {
  const transitKey = code === "JED" ? "transitJED" : code === "CAI" ? "transitCAI" : null;
  return transitKey ? I18N[currentLang][transitKey] : getCityLabel(code);
}

function formatUtcOffset(offset) {
  const sign = offset >= 0 ? "+" : "-";
  const absoluteOffset = Math.abs(offset);
  return `UTC${sign}${String(Math.floor(absoluteOffset)).padStart(2, "0")}:${String(
    Math.round((absoluteOffset % 1) * 60)
  ).padStart(2, "0")}`;
}

function formatScheduleMoment(utcTimestamp, airportCode) {
  const airport = getAirport(airportCode);
  const localMoment = new Date(utcTimestamp + airport.offset * 60 * 60 * 1000);
  const localDate = [
    localMoment.getUTCFullYear(),
    String(localMoment.getUTCMonth() + 1).padStart(2, "0"),
    String(localMoment.getUTCDate()).padStart(2, "0")
  ].join("-");
  const localTime = new Intl.DateTimeFormat(DATE_LOCALES[currentLang], {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "UTC"
  }).format(localMoment);
  return {
    date: formatDate(localDate),
    time: localTime,
    offset: formatUtcOffset(airport.offset)
  };
}

function formatDuration(minutes) {
  const numberFormat = new Intl.NumberFormat(DATE_LOCALES[currentLang], {
    maximumFractionDigits: 0
  });
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return `${numberFormat.format(hours)} ${I18N[currentLang].ticketHoursUnit} ${numberFormat.format(
    remainingMinutes
  )} ${I18N[currentLang].ticketMinutesUnit}`;
}

function getTicketSchedule(booking) {
  const routeKey = `${booking.origin}-${booking.dest}`;
  const route = ROUTE_SCHEDULES[routeKey] || createRouteSchedule(booking.origin, booking.dest);
  const flight = FLIGHTS_DATA.find((item) => item.id === booking.flightId);
  const departureMatch = /^(\d{1,2}):(\d{2})$/.exec(flight?.departure || "");
  const departureHours = departureMatch ? Number(departureMatch[1]) : 9;
  const departureMinutes = departureMatch ? Number(departureMatch[2]) : 0;
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(booking.date || ""));
  const fallbackDate = new Date();
  const year = dateMatch ? Number(dateMatch[1]) : fallbackDate.getFullYear();
  const month = dateMatch ? Number(dateMatch[2]) : fallbackDate.getMonth() + 1;
  const day = dateMatch ? Number(dateMatch[3]) : fallbackDate.getDate();
  const originOffset = getAirport(booking.origin).offset;
  const departureUtc =
    Date.UTC(year, month - 1, day, departureHours, departureMinutes) -
    originOffset * 60 * 60 * 1000;
  const departure = formatScheduleMoment(departureUtc, booking.origin);
  const firstLegMinutes = route.firstLegMinutes;
  const stopArrivalUtc = departureUtc + firstLegMinutes * 60 * 1000;
  const stopDepartureUtc = stopArrivalUtc + route.transferMinutes * 60 * 1000;
  const arrivalUtc = stopDepartureUtc + route.secondLegMinutes * 60 * 1000;

  return {
    route,
    departure,
    stopArrival: route.stopCode ? formatScheduleMoment(stopArrivalUtc, route.stopCode) : null,
    stopDeparture: route.stopCode ? formatScheduleMoment(stopDepartureUtc, route.stopCode) : null,
    arrival: formatScheduleMoment(arrivalUtc, booking.dest),
    totalMinutes: route.totalMinutes
  };
}

function renderTicket(booking) {
  const schedule = getTicketSchedule(booking);
  const originCountryCode = CITY_COUNTRIES[booking.origin] || (CITY_COUNTRIES[booking.dest] === "YE" ? "TR" : "YE");
  const destinationCountryCode = CITY_COUNTRIES[booking.dest] || (originCountryCode === "YE" ? "TR" : "YE");
  const originCountry = I18N[currentLang][originCountryCode === "YE" ? "countryYemen" : "countryTurkey"];
  const destinationCountry =
    I18N[currentLang][destinationCountryCode === "YE" ? "countryYemen" : "countryTurkey"];
  const flight = FLIGHTS_DATA.find((item) => item.id === booking.flightId);
  const timezoneDifference = formatUtcOffset(
    getAirport(booking.dest).offset - getAirport(booking.origin).offset
  );
  const routeLabel = schedule.route.stopCode
    ? I18N[currentLang].ticketOneStop
    : I18N[currentLang].ticketDirect;
  const stopMarkup = schedule.route.stopCode
    ? `
      <div class="ticket-route-stop">
        <span class="ticket-route-marker" aria-hidden="true">●</span>
        <div>
          <strong>${escapeHtml(getAirportLabel(schedule.route.stopCode))}</strong>
          <span>${escapeHtml(I18N[currentLang].ticketSuggestedStop)}</span>
          <small>${escapeHtml(I18N[currentLang].ticketLocalTime)}: ${escapeHtml(schedule.stopArrival.date)} · ${escapeHtml(schedule.stopArrival.time)} (${escapeHtml(schedule.stopArrival.offset)})</small>
          <small>${escapeHtml(I18N[currentLang].ticketLocalTime)}: ${escapeHtml(schedule.stopDeparture.date)} · ${escapeHtml(schedule.stopDeparture.time)} (${escapeHtml(schedule.stopDeparture.offset)})</small>
          <small>${escapeHtml(I18N[currentLang].ticketDuration)}: ${escapeHtml(formatDuration(schedule.route.transferMinutes))}</small>
        </div>
      </div>
    `
    : "";

  return `
    <div class="ticket-booking-number">
      <span>${escapeHtml(I18N[currentLang].ticketBookingNumber)}</span>
      <strong>${escapeHtml(booking.id)}</strong>
    </div>
    <div class="ticket-data-grid">
      <div><span>${escapeHtml(I18N[currentLang].ticketPassenger)}</span><strong>${escapeHtml(booking.passengerName)}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketEmail)}</span><strong>${escapeHtml(booking.userEmail || "")}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketFlightNumber)}</span><strong>${escapeHtml(flight?.id || booking.flightId)}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketOrigin)}</span><strong>${escapeHtml(I18N[currentLang].ticketCountry)}: ${escapeHtml(originCountry)} · ${escapeHtml(I18N[currentLang].ticketCity)}: ${escapeHtml(getCityLabel(booking.origin))}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketDestination)}</span><strong>${escapeHtml(I18N[currentLang].ticketCountry)}: ${escapeHtml(destinationCountry)} · ${escapeHtml(I18N[currentLang].ticketCity)}: ${escapeHtml(getCityLabel(booking.dest))}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketTravelDate)}</span><strong>${escapeHtml(formatDate(booking.date))}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketCabin)}</span><strong>${escapeHtml(booking.cabin === "Business" ? I18N[currentLang].cabinBus : I18N[currentLang].cabinEco)}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketSeat)}</span><strong>${escapeHtml(booking.seat)}</strong></div>
      <div><span>${escapeHtml(I18N[currentLang].ticketStatus)}</span><strong class="ticket-confirmed">${escapeHtml(I18N[currentLang].ticketConfirmed)}</strong></div>
    </div>
    <section class="ticket-itinerary">
      <div class="ticket-itinerary-heading">
        <h3>${escapeHtml(I18N[currentLang].ticketRouteSchedule)}</h3>
        <span>${escapeHtml(routeLabel)}</span>
      </div>
      <div class="ticket-route">
        <div class="ticket-route-stop">
          <span class="ticket-route-marker" aria-hidden="true">●</span>
          <div>
            <strong>${escapeHtml(getCityLabel(booking.origin))}</strong>
            <span>${escapeHtml(I18N[currentLang].ticketDeparture)}</span>
            <small>${escapeHtml(I18N[currentLang].ticketLocalTime)}: ${escapeHtml(schedule.departure.date)} · ${escapeHtml(schedule.departure.time)} (${escapeHtml(schedule.departure.offset)})</small>
          </div>
        </div>
        ${stopMarkup}
        <div class="ticket-route-stop">
          <span class="ticket-route-marker ticket-route-marker-final" aria-hidden="true">●</span>
          <div>
            <strong>${escapeHtml(getCityLabel(booking.dest))}</strong>
            <span>${escapeHtml(I18N[currentLang].ticketArrival)}</span>
            <small>${escapeHtml(I18N[currentLang].ticketLocalTime)}: ${escapeHtml(schedule.arrival.date)} · ${escapeHtml(schedule.arrival.time)} (${escapeHtml(schedule.arrival.offset)})</small>
          </div>
        </div>
      </div>
      <p class="ticket-total-duration">${escapeHtml(I18N[currentLang].ticketDuration)}: ${escapeHtml(formatDuration(schedule.totalMinutes))}</p>
      <p class="ticket-timezone-difference">${escapeHtml(I18N[currentLang].ticketTimezoneDifference.replace("{difference}", timezoneDifference))}</p>
      <p class="ticket-transit-notice">${escapeHtml(I18N[currentLang].ticketTransitNotice)}</p>
    </section>
  `;
}

function localizedCityText(city, field) {
  const suffix = currentLang === "ar" ? "Ar" : currentLang === "tr" ? "Tr" : "En";
  return city[`${field}${suffix}`] || city[`${field}Tr`] || city[`${field}Ar`] || "";
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  toast.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

function getCityLabel(code) {
  return I18N[currentLang][CITY_LABEL_KEYS[code]] || code;
}

function updateCityOptions(countrySelectId, citySelectId, preferredCode = "") {
  const country = document.getElementById(countrySelectId).value;
  const citySelect = document.getElementById(citySelectId);
  const cityCodes = COUNTRY_CITY_CODES[country] || [];
  citySelect.disabled = false;
  citySelect.innerHTML = `
    <option value="">${I18N[currentLang].selectCity}</option>
    ${cityCodes.map((code) => `<option value="${code}">${getCityLabel(code)}</option>`).join("")}
  `;
  if (cityCodes.includes(preferredCode)) citySelect.value = preferredCode;
  applyTranslations(currentLang, citySelect);
}

function renderSearchForm() {
  const originCity = document.getElementById("originSelect").value;
  const destCity = document.getElementById("destSelect").value;
  updateCityOptions("originCountrySelect", "originSelect", originCity);
  updateCityOptions("destCountrySelect", "destSelect", destCity);
}

function getTakenSeatsForFlight(flight) {
  const bookedSeats = bookings
    .filter((b) => b.flightId === flight.id)
    .map((b) => b.seat);
  return Array.from(new Set([...flight.initialTaken, ...bookedSeats]));
}

function renderFlights(list = FLIGHTS_DATA) {
  const cabin = document.getElementById("cabinSelect").value;
  const dateVal = document.getElementById("dateInput").value || "2026-12-15";
  const formattedDate = formatDate(dateVal);
  const container = document.getElementById("flightsList");

  if (!list.length) {
    container.innerHTML = `<p class="empty-state">${I18N[currentLang].noMatchingFlights}</p>`;
    applyTranslations(currentLang, container);
    return;
  }

  container.innerHTML = list
    .map((f) => {
      const price = cabin === "Business" ? f.priceBus : f.priceEco;
      const takenCount = getTakenSeatsForFlight(f).length;
      const freeCount = SEAT_CAPACITY - takenCount;
      return `
        <article class="flight-card">
          <div>
            <div class="flight-route">
              <span>${getCityLabel(f.origin)}</span>
              <span>✈️</span>
              <span>${getCityLabel(f.dest)}</span>
            </div>
            <div class="flight-meta" style="margin-top:0.6rem">
              <span>${f.id}</span> •
              <span>${formattedDate}</span> •
              <span>${f.departure} - ${f.arrival} (${f.duration.replace(/^(\d+)h (\d+)m$/, (_, h, m) => formatDuration(h * 60 + Number(m)))})</span> •
              <span>${freeCount} ${I18N[currentLang].seatFree}</span>
            </div>
          </div>
          <div class="flight-bottom">
            <span class="price">$${price}</span>
            <button class="btn btn-primary" onclick="openBookingModal('${f.id}')">
              ${I18N[currentLang].selectSeatAction}
            </button>
          </div>
        </article>
      `;
    })
    .join("");
  applyTranslations(currentLang, container);
}

function normalizeAssistantText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, "")
    .replace(/ı/g, "i")
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, " ")
    .trim();
}

function assistantContainsAny(text, terms) {
  return terms.some((term) => text.includes(normalizeAssistantText(term)));
}

function findAssistantCityMentions(question) {
  const normalizedQuestion = normalizeAssistantText(question);
  return Object.entries(ASSISTANT_CITY_ALIASES)
    .map(([code, aliases]) => {
      const positions = aliases
        .map((alias) => normalizedQuestion.indexOf(normalizeAssistantText(alias)))
        .filter((position) => position >= 0);
      return positions.length ? { code, position: Math.min(...positions) } : null;
    })
    .filter(Boolean)
    .sort((first, second) => first.position - second.position)
    .map((mention) => mention.code);
}

function fillAssistantTemplate(template, values) {
  return template.replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? values[key] : match
  );
}

function formatAssistantFlightDuration(flight) {
  const match = /^(\d+)h\s*(\d+)m$/.exec(flight.duration);
  return match ? formatDuration(Number(match[1]) * 60 + Number(match[2])) : flight.duration;
}

function getAssistantRouteDescription(route) {
  if (!route) return "";
  if (!route.stopCode) return I18N[currentLang].assistantRouteDirect;
  return fillAssistantTemplate(I18N[currentLang].assistantRouteStop, {
    stop: getAirportLabel(route.stopCode),
    duration: formatDuration(route.transferMinutes)
  });
}

function getAssistantFlightDescription(flight, templateKey = "assistantFlightLine") {
  return fillAssistantTemplate(I18N[currentLang][templateKey], {
    flight: flight.id,
    origin: getCityLabel(flight.origin),
    destination: getCityLabel(flight.dest),
    departure: flight.departure,
    arrival: flight.arrival,
    duration: formatAssistantFlightDuration(flight),
    price: flight.priceEco
  });
}

function generateLocalAssistantReply(question) {
  const text = normalizeAssistantText(question);
  const i18n = I18N[currentLang];

  if (assistantContainsAny(text, ["contact", "support", "help", "تواصل", "الدعم", "مساعدة", "bize ulas", "iletisim", "destek"])) {
    return i18n.assistantContactInstructions;
  }

  if (assistantContainsAny(text, ["pdf", "download", "ticket", "تذكرة", "تذاكر", "تحميل", "indir", "bilet"])) {
    return i18n.assistantPdfInstructions;
  }

  if (assistantContainsAny(text, ["stopover", "stopovers", "layover", "transit", "transfer", "محطة", "محطات", "توقف", "ترانزيت", "aktarma", "durak"])) {
    const stopovers = Array.from(
      new Set(
        Object.values(ROUTE_SCHEDULES)
          .filter((route) => route.stopCode)
          .map((route) => route.stopCode)
      )
    ).sort();
    if (!stopovers.length) return i18n.assistantNoStops;
    return [
      i18n.assistantStopsIntro,
      ...stopovers.map((code) => {
        const route = Object.values(ROUTE_SCHEDULES).find((item) => item.stopCode === code);
        return fillAssistantTemplate(i18n.assistantStopLine, {
          stop: getAirportLabel(code),
          duration: formatDuration(route.transferMinutes)
        });
      })
    ].join("\n");
  }

  if (assistantContainsAny(text, ["airport", "airports", "havalimani", "havaalani", "terminal", "مطارات", "مطار", "sehir", "şehir", "cities", "المدن التركية"])) {
    const turkishAirports = COUNTRY_CITY_CODES.TR
      .filter((code) => AIRPORTS[code])
      .map((code) => getCityLabel(code));
    const separator = currentLang === "ar" ? "، " : ", ";
    return `${i18n.assistantAirportsIntro}\n${turkishAirports.join(separator)}`;
  }

  const cityMentions = findAssistantCityMentions(question);
  if (cityMentions.length >= 2) {
    const [origin, destination] = cityMentions;
    const originLabel = getCityLabel(origin);
    const destinationLabel = getCityLabel(destination);
    const route = ROUTE_SCHEDULES[`${origin}-${destination}`];
    const matchingFlights = FLIGHTS_DATA
      .filter((flight) => flight.origin === origin && flight.dest === destination)
      .sort((first, second) => first.priceEco - second.priceEco);
    if (!matchingFlights.length) {
      const noFlight = fillAssistantTemplate(i18n.assistantNoFlight, {
        origin: originLabel,
        destination: destinationLabel
      });
      return [noFlight, getAssistantRouteDescription(route)].filter(Boolean).join("\n");
    }

    const flight = matchingFlights[0];
    return [
      i18n.assistantBestFlightHeader,
      getAssistantFlightDescription(flight, "assistantFlightDetail"),
      getAssistantRouteDescription(route)
    ].filter(Boolean).join("\n");
  }

  if (assistantContainsAny(text, ["book", "booking", "reservation", "seat", "rezervasyon", "koltuk", "rezerv", "حجز", "احجز", "مقعد", "مقاعد"])) {
    return i18n.assistantBookingInstructions;
  }

  const flightQuestion = assistantContainsAny(text, [
    "flight", "flights", "schedule", "timetable", "departure", "arrival",
    "uçuş", "ucus", "uçak", "sefer", "kalkis", "varis",
    "رحلة", "رحلات", "الإقلاع", "الوصول", "مواعيد"
  ]);
  if (flightQuestion) {
    const cityCode = cityMentions[0];
    const flights = cityCode
      ? FLIGHTS_DATA.filter((flight) => flight.origin === cityCode || flight.dest === cityCode)
      : FLIGHTS_DATA;
    if (!flights.length) {
      return fillAssistantTemplate(i18n.assistantNoFlightsForCity, {
        city: getCityLabel(cityCode)
      });
    }
    return [
      i18n.assistantFlightsHeading,
      ...flights.map((flight) => getAssistantFlightDescription(flight))
    ].join("\n");
  }

  return i18n.assistantFallback;
}

async function getSabaAssistantReply(question) {
  const userName = getAssistantUserName();
  const context =
    "Saba Wings is a Yemen-Türkiye flight booking platform. " +
    "It covers Yemeni and Turkish cities, stopover routes, interactive seat selection, " +
    "confirmed bookings, and instant PDF ticket downloads.";
  const body = {
    message: question,
    lang: currentLang,
    context,
    userName
  };
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(AI_CONFIG.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    if (!response.ok) {
      const errorText = await response.text();
      let errorMessage = errorText;
      try {
        const errorPayload = JSON.parse(errorText);
        errorMessage = errorPayload.error || errorPayload.message || errorText;
      } catch {
        errorMessage = errorText || "API error";
      }
      console.error(
        "Saba AI API error:",
        "status",
        response.status,
        "message",
        errorMessage
      );
      throw new Error(`${response.status}: ${errorMessage}`);
    }

    const payload = await response.json();
    const reply =
      payload.reply ||
      payload.text ||
      payload.response ||
      payload.message ||
      payload.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n");
    if (typeof reply === "string" && reply.trim()) {
      return reply.trim();
    }
    throw new Error("Invalid response");
  } catch (error) {
    console.error("Saba AI connection error:", error);
    if (error.name === "AbortError") throw new Error("Timeout");
    if (error instanceof TypeError) throw new Error("Network");
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

function getAssistantUserName() {
  if (currentUser?.fullName) return currentUser.fullName.trim();
  if (currentUser?.email) return currentUser.email.split("@")[0];
  return "";
}

function getPersonalizedAssistantGreeting() {
  const name = getAssistantUserName();
  if (currentLang === "tr") {
    return name
      ? `Merhaba ${name}! Uçuşlar, rezervasyonlar veya biletler hakkında soru sorun.`
      : I18N[currentLang].assistantGreeting;
  }
  if (currentLang === "en") {
    return name
      ? `Hello ${name}! Ask me about flights, bookings, or tickets.`
      : I18N[currentLang].assistantGreeting;
  }
  return name
    ? `مرحباً ${name}! اسألني عن الرحلات أو الحجوزات أو التذاكر.`
    : I18N[currentLang].assistantGreeting;
}

function getAssistantErrorMessage(error) {
  const reason = error?.message || "Unknown";
  if (currentLang === "tr") {
    return `Saba AI yardımcısına bağlanılamadı (${reason}). Lütfen tekrar deneyin.`;
  }
  if (currentLang === "en") {
    return `Could not connect to Saba AI (${reason}). Please try again.`;
  }
  return `تعذر الاتصال بمساعد Saba AI (${reason}). حاول مرة أخرى.`;
}

function updateAssistantGreeting() {
  const response = document.getElementById("assistantResponse");
  const userQuestion = document.getElementById("assistantUserQuestion");
  if (userQuestion.classList.contains("hidden")) {
    response.removeAttribute("data-i18n");
    response.textContent = getPersonalizedAssistantGreeting();
  }
}

function setAssistantPanelOpen(isOpen) {
  const assistant = document.getElementById("aiAssistant");
  const panel = document.getElementById("assistantPanel");
  const launcher = document.getElementById("assistantLauncher");
  assistant.classList.toggle("is-open", isOpen);
  panel.classList.toggle("hidden", !isOpen);
  launcher.setAttribute("aria-expanded", String(isOpen));
  launcher.setAttribute("title", "Saba Wings AI Asistanı");
  if (isOpen) document.getElementById("assistantQuestion").focus();
}

document.getElementById("assistantLauncher").addEventListener("click", () => {
  setAssistantPanelOpen(true);
});

document.getElementById("assistantClose").addEventListener("click", () => {
  setAssistantPanelOpen(false);
});

async function renderSabaAssistantAnswer(question, promptKey = null) {
  const userQuestion = document.getElementById("assistantUserQuestion");
  const response = document.getElementById("assistantResponse");
  const normalizedQuestion = String(question || "").trim();
  const requestId = ++assistantRequestSequence;
  if (!normalizedQuestion) {
    lastAssistantQuestion = null;
    lastAssistantPromptKey = null;
    userQuestion.classList.add("hidden");
    response.dataset.i18n = "assistantEmptyQuestion";
    response.textContent = I18N[currentLang].assistantEmptyQuestion;
    applyTranslations(currentLang, document.getElementById("aiAssistant"));
    return;
  }

  setAssistantPanelOpen(true);

  lastAssistantQuestion = normalizedQuestion;
  lastAssistantPromptKey = promptKey;
  userQuestion.textContent = normalizedQuestion;
  userQuestion.classList.remove("hidden");
  response.removeAttribute("data-i18n");
  response.textContent = I18N[currentLang].assistantThinking;
  applyTranslations(currentLang, document.getElementById("aiAssistant"));
  try {
    const reply = await getSabaAssistantReply(normalizedQuestion);
    if (requestId === assistantRequestSequence) {
      const firstReply = !assistantConversationStarted
        ? `${getPersonalizedAssistantGreeting()}\n\n${reply}`
        : reply;
      assistantConversationStarted = true;
      response.textContent = firstReply;
      applyTranslations(currentLang, document.getElementById("aiAssistant"));
    }
  } catch (error) {
    if (requestId !== assistantRequestSequence) return;
    console.error("Saba AI assistant response failed:", error);
    response.textContent = getAssistantErrorMessage(error);
    applyTranslations(currentLang, document.getElementById("aiAssistant"));
  }
}

document.getElementById("assistantForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("assistantQuestion");
  if (!input.value.trim()) {
    renderSabaAssistantAnswer("");
    input.focus();
    return;
  }
  renderSabaAssistantAnswer(input.value);
  input.value = "";
});

document.querySelectorAll("[data-assistant-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    const promptKey = button.dataset.assistantPrompt;
    const question = I18N[currentLang][promptKey];
    document.getElementById("assistantQuestion").value = question;
    renderSabaAssistantAnswer(question, promptKey);
  });
});

function cityImageFallback(city) {
  const title = localizedCityText(city, "title");
  const direction = currentLang === "ar" ? "rtl" : "ltr";
  const countryCode = city.countryCode || CITY_COUNTRIES[city.code] || "YE";
  const countryLabel = I18N[currentLang][countryCode === "TR" ? "countryTurkey" : "countryYemen"];
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#173a5b"/>
          <stop offset="1" stop-color="#07111e"/>
        </linearGradient>
        <linearGradient id="land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c28c39" stop-opacity=".85"/>
          <stop offset="1" stop-color="#7e5428" stop-opacity=".35"/>
        </linearGradient>
      </defs>
      <rect width="1200" height="700" fill="url(#sky)"/>
      <circle cx="950" cy="145" r="95" fill="#eab308" opacity=".16"/>
      <path d="M0 470 180 360l145 95 190-175 170 150 170-125 170 135 175-95v355H0z" fill="#142944"/>
      <path d="M0 545 180 465l180 70 210-130 195 125 205-95 230 115v150H0z" fill="url(#land)"/>
      <path d="M0 610h1200" stroke="#eab308" stroke-opacity=".45" stroke-width="3"/>
      <text x="600" y="480" text-anchor="middle" direction="${direction}" fill="#f3f7fc" font-family="Arial,sans-serif" font-size="76" font-weight="700">${title}</text>
      <text x="600" y="545" text-anchor="middle" fill="#b9c9d8" font-family="Arial,sans-serif" font-size="28" letter-spacing="5">${countryLabel}  •  SABA WINGS</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderCityImageCredit(city, photo, isFallback = false) {
  const credit = document.getElementById("cityDetailCredit");
  credit.replaceChildren();
  if (isFallback) {
    credit.textContent = `${I18N[currentLang].imageFallback} ${localizedCityText(city, "title")}`;
    return;
  }

  const imageCredit = photo.imageCredit || city.imageCredit;
  const imageLicense = photo.imageLicense || city.imageLicense;
  const imagePage = photo.imagePage || city.imagePage;
  const imageLicenseUrl = photo.imageLicenseUrl || city.imageLicenseUrl;
  credit.append(document.createTextNode(`${I18N[currentLang].photoCredit} ${imageCredit} · `));
  const source = document.createElement("a");
  source.href = imagePage;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "Wikimedia Commons";
  credit.append(source, document.createTextNode(" · "));

  if (imageLicenseUrl) {
    const license = document.createElement("a");
    license.href = imageLicenseUrl;
    license.target = "_blank";
    license.rel = "noopener noreferrer";
    license.textContent = imageLicense;
    credit.append(license);
  } else {
    credit.append(document.createTextNode(imageLicense));
  }
}

function setCityImage(image, city) {
  image.classList.remove("image-fallback");
  image.alt = localizedCityText(city, "title");
  image.onerror = () => {
    image.onerror = null;
    image.classList.add("image-fallback");
    image.src = cityImageFallback(city);
  };
  image.src = city.img;
}

function renderHeritage(scrollIntoView = false) {
  const section = document.getElementById("heritage");
  const grid = document.getElementById("heritageGrid");
  const destinationCountry = document.getElementById("destCountrySelect").value;
  const prompt = document.getElementById("heritagePrompt");
  if (!destinationCountry) {
    section.classList.remove("hidden");
    prompt.classList.remove("hidden");
    grid.replaceChildren();
    document.getElementById("heritageHeading").textContent =
      I18N[currentLang].heritageHeading;
    document.getElementById("heritageSub").textContent =
      I18N[currentLang].heritageSub;
    prompt.textContent = I18N[currentLang].destinationPrompt;
    return;
  }

  prompt.classList.add("hidden");
  const isTurkishDestination = destinationCountry === "TR";
  const items = isTurkishDestination ? TURKEY_HERITAGE_ITEMS : YEMEN_HERITAGE_ITEMS;
  section.classList.remove("hidden");
  document.getElementById("heritageHeading").textContent =
    I18N[currentLang][isTurkishDestination ? "turkeyHeritageHeading" : "heritageHeading"];
  document.getElementById("heritageSub").textContent =
    I18N[currentLang][isTurkishDestination ? "turkeyHeritageSub" : "heritageSub"];
  grid.innerHTML = items.map(
    (item, index) => `
      <button type="button" class="tilt-card city-card" data-city-index="${index}" data-city-code="${item.code}">
        <img alt="" loading="lazy" decoding="async" />
        <div class="tilt-body">
          <h3>${localizedCityText(item, "title")}</h3>
          <p>${localizedCityText(item, "desc")}</p>
          <small class="city-image-credit">${item.imageCredit} · ${item.imageLicense}</small>
        </div>
      </button>
    `
  ).join("");

  grid.querySelectorAll(".tilt-card").forEach((card) => {
    const city = items[Number(card.dataset.cityIndex)];
    setCityImage(card.querySelector("img"), city);
    card.addEventListener("click", () => {
      showCityDetails(city);
    });
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  });
  applyTranslations(currentLang, grid);
  if (scrollIntoView) {
    window.requestAnimationFrame(() => {
      section.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

let selectedCity = null;
let selectedGalleryIndex = 0;

function getCityGalleryPhotos(city) {
  return [{ ...city }, ...(CITY_GALLERY_IMAGES[city.titleEn] || [])];
}

function renderCityGallery() {
  if (!selectedCity) return;

  const photos = getCityGalleryPhotos(selectedCity);
  const image = document.getElementById("cityDetailImage");
  const position = document.getElementById("cityGalleryPosition");
  const dots = document.getElementById("cityGalleryDots");
  selectedGalleryIndex = (selectedGalleryIndex + photos.length) % photos.length;
  const photo = photos[selectedGalleryIndex];
  image.classList.remove("image-fallback");
  image.dataset.galleryPhoto = photo.img;
  image.alt = fillAssistantTemplate(I18N[currentLang].cityGalleryImageAlt, {
    city: localizedCityText(selectedCity, "title"),
    current: new Intl.NumberFormat(DATE_LOCALES[currentLang]).format(selectedGalleryIndex + 1),
    total: new Intl.NumberFormat(DATE_LOCALES[currentLang]).format(photos.length)
  });
  image.onerror = () => {
    if (image.dataset.galleryPhoto !== photo.img) return;
    image.onerror = null;
    image.classList.add("image-fallback");
    image.src = cityImageFallback(selectedCity);
    renderCityImageCredit(selectedCity, photo, true);
  };
  image.src = photo.img;
  renderCityImageCredit(selectedCity, photo);

  position.textContent = `${new Intl.NumberFormat(DATE_LOCALES[currentLang]).format(selectedGalleryIndex + 1)} / ${new Intl.NumberFormat(DATE_LOCALES[currentLang]).format(photos.length)}`;
  dots.replaceChildren();
  photos.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "city-gallery-dot";
    button.dataset.galleryIndex = String(index);
    button.setAttribute("aria-label", fillAssistantTemplate(I18N[currentLang].cityGalleryGoTo, {
      number: new Intl.NumberFormat(DATE_LOCALES[currentLang]).format(index + 1)
    }));
    button.setAttribute("aria-pressed", String(index === selectedGalleryIndex));
    if (index === selectedGalleryIndex) button.classList.add("is-active");
    const dot = document.createElement("span");
    dot.setAttribute("aria-hidden", "true");
    button.append(dot);
    dots.append(button);
  });

  const hasMultiplePhotos = photos.length > 1;
  document.getElementById("cityGalleryPrevious").hidden = !hasMultiplePhotos;
  document.getElementById("cityGalleryNext").hidden = !hasMultiplePhotos;
  dots.hidden = !hasMultiplePhotos;
}

function changeCityGalleryPhoto(offset) {
  if (!selectedCity) return;
  const photos = getCityGalleryPhotos(selectedCity);
  selectedGalleryIndex = (selectedGalleryIndex + offset + photos.length) % photos.length;
  renderCityGallery();
}

function renderCityDetails() {
  if (!selectedCity) return;
  const title = localizedCityText(selectedCity, "title");
  document.getElementById("cityDetailTitle").textContent = title;
  document.getElementById("cityDetailDescription").textContent =
    localizedCityText(selectedCity, "detail");
  renderCityGallery();
  const destinationCountry = selectedCity.countryCode || CITY_COUNTRIES[selectedCity.code];
  const supportedCities = COUNTRY_CITY_CODES[destinationCountry] || [];
  const bookCityButton = document.getElementById("bookCityBtn");
  const canBookCity = supportedCities.includes(selectedCity.code);
  bookCityButton.hidden = !canBookCity;
  bookCityButton.classList.toggle("hidden", !canBookCity);
  bookCityButton.disabled = !canBookCity;
  applyTranslations(currentLang, document.getElementById("cityDetails"));
}

function showCityDetails(city, pushHistory = true) {
  selectedCity = city;
  selectedGalleryIndex = 0;
  renderCityDetails();
  document.getElementById("homeSections").classList.add("hidden");
  document.getElementById("aboutPage").classList.add("hidden");
  document.getElementById("cityDetails").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (pushHistory) {
    window.history.pushState({ view: "city", cityCode: city.code }, "", `#city-${city.code}`);
  }
}

function closeCityDetails() {
  document.getElementById("cityDetails").classList.add("hidden");
  document.getElementById("homeSections").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function findCityByCode(code) {
  return [...TURKEY_HERITAGE_ITEMS, ...YEMEN_HERITAGE_ITEMS]
    .find((city) => city.code === code);
}

window.addEventListener("popstate", (event) => {
  if (event.state?.view === "city") {
    const city = findCityByCode(event.state.cityCode);
    if (city) showCityDetails(city, false);
    return;
  }
  closeCityDetails();
});

document.getElementById("openFeatures").addEventListener("click", () => {
  const accordion = document.getElementById("featureAccordion");
  const isOpen = accordion.classList.toggle("is-collapsed") === false;
  document.getElementById("openFeatures").setAttribute("aria-expanded", String(isOpen));
  applyTranslations(currentLang, accordion);
});

document.getElementById("cityGalleryPrevious").addEventListener("click", () => {
  changeCityGalleryPhoto(-1);
});

document.getElementById("cityGalleryNext").addEventListener("click", () => {
  changeCityGalleryPhoto(1);
});

document.getElementById("cityGalleryDots").addEventListener("click", (event) => {
  const button = event.target.closest("[data-gallery-index]");
  if (!button) return;
  selectedGalleryIndex = Number(button.dataset.galleryIndex);
  renderCityGallery();
});

document.getElementById("backToHome").addEventListener("click", () => {
  if (window.history.state?.view === "city") {
    window.history.back();
  } else {
    closeCityDetails();
  }
});

document.getElementById("backFromAbout").addEventListener("click", () => {
  document.getElementById("aboutPage").classList.add("hidden");
  document.getElementById("homeSections").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("bookCityBtn").addEventListener("click", () => {
  if (!selectedCity) return;
  const destinationCountry = selectedCity.countryCode || CITY_COUNTRIES[selectedCity.code];
  if (!(COUNTRY_CITY_CODES[destinationCountry] || []).includes(selectedCity.code)) return;
  document.getElementById("destCountrySelect").value = destinationCountry;
  updateCityOptions("destCountrySelect", "destSelect", selectedCity.code);
  document.getElementById("destSelect").value = selectedCity.code;
  document.getElementById("cityDetails").classList.add("hidden");
  document.getElementById("homeSections").classList.remove("hidden");
  document.getElementById("searchSection").scrollIntoView({ behavior: "smooth" });
});

function renderBookings() {
  const container = document.getElementById("bookingsList");
  if (!bookings.length) {
    container.innerHTML = `<p style="color:var(--muted)">${I18N[currentLang].noBookings}</p>`;
    applyTranslations(currentLang, container);
    return;
  }

  container.innerHTML = bookings
    .map(
      (b) => `
        <article class="booking-card">
          <div>
            <strong>${b.flightId} • ${getCityLabel(b.origin)} ➔ ${getCityLabel(b.dest)}</strong>
            <div class="flight-meta" style="margin-top:0.5rem">
              <span>${b.passengerName}</span> •
              <span>${I18N[currentLang].seatSelected}: <b>${b.seat}</b></span> •
              <span>${formatDate(b.date)}</span>
            </div>
          </div>
          <div class="flight-bottom">
            <span class="price">$${b.price}</span>
            <div class="booking-actions">
              <button class="btn btn-ghost download-ticket-btn" type="button" data-ticket-booking-id="${escapeHtml(b.id)}">
                ${I18N[currentLang].ticketDownload}
              </button>
              <button class="btn btn-danger" onclick="cancelBooking('${b.id}')">
                ${I18N[currentLang].cancelBooking}
              </button>
            </div>
          </div>
        </article>
      `
    )
    .join("");
  applyTranslations(currentLang, container);
}

function openBookingsView() {
  renderBookings();
  document.getElementById("bookingsViewModal").classList.remove("hidden");
}

function closeBookingsView() {
  document.getElementById("bookingsViewModal").classList.add("hidden");
}

function openContactView() {
  document.getElementById("contactViewModal").classList.remove("hidden");
}

function closeContactView() {
  document.getElementById("contactViewModal").classList.add("hidden");
}

document.getElementById("openBookingsView").addEventListener("click", openBookingsView);
document.getElementById("closeBookingsView").addEventListener("click", closeBookingsView);
document.getElementById("openContactView").addEventListener("click", openContactView);
document.getElementById("closeContactView").addEventListener("click", closeContactView);

document.querySelectorAll('a[href="#my-bookings"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    openBookingsView();
  });
});

document.getElementById("bookingsViewModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeBookingsView();
});

document.getElementById("contactViewModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) closeContactView();
});

function openTicketModal(bookingId, printImmediately = false) {
  const booking = bookings.find((item) => String(item.id) === String(bookingId));
  if (!booking) {
    console.error("Could not find booking for ticket:", bookingId);
    showToast(I18N[currentLang].noBookings);
    return;
  }

  const modal = document.getElementById("ticketPrintModal");
  modal.dataset.ticketBookingId = String(booking.id);
  document.getElementById("ticketPrintable").setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
  document.getElementById("ticketContent").innerHTML = renderTicket(booking);
  modal.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
  modal.classList.remove("hidden");
  applyTranslations(currentLang, modal);
  if (printImmediately) window.requestAnimationFrame(() => window.print());
}

document.getElementById("bookingsList").addEventListener("click", (event) => {
  const button = event.target.closest(".download-ticket-btn");
  if (button) openTicketModal(button.dataset.ticketBookingId, true);
});

document.getElementById("downloadTicketBtn").addEventListener("click", () => window.print());
document.getElementById("closeTicketModal").addEventListener("click", () => {
  document.getElementById("ticketPrintModal").classList.add("hidden");
});
document.getElementById("ticketPrintModal").addEventListener("click", (event) => {
  if (event.target === event.currentTarget) {
    document.getElementById("ticketPrintModal").classList.add("hidden");
  }
});

window.openBookingModal = function (flightId) {
  const originSelect = document.getElementById("originSelect");
  const destSelect = document.getElementById("destSelect");
  if (!originSelect.value || !destSelect.value) {
    const firstEmptyCity = !originSelect.value ? originSelect : destSelect;
    document.getElementById("searchSection").scrollIntoView({ behavior: "smooth", block: "start" });
    firstEmptyCity.focus({ preventScroll: true });
    showToast(I18N[currentLang].citySelectionRequired);
    return;
  }

  activeFlight = FLIGHTS_DATA.find((f) => f.id === flightId);
  selectedSeat = null;
  if (!activeFlight) return;

  renderBookingModal();
  document.getElementById("bookingModal").classList.remove("hidden");
  applyTranslations(currentLang, document.getElementById("bookingModal"));
};

function renderBookingModal() {
  if (!activeFlight) return;
  document.getElementById("modalFlightTitle").textContent =
    `${activeFlight.id}: ${getCityLabel(activeFlight.origin)} ➔ ${getCityLabel(activeFlight.dest)}`;
  document.getElementById("modalFlightMeta").textContent =
    `${formatDate(document.getElementById("dateInput").value)} • ${activeFlight.departure} - ${activeFlight.arrival} (${activeFlight.duration})`;
  document.getElementById("selectedSeatSummary").textContent = selectedSeat
    ? `${I18N[currentLang].seatSelected}: ${selectedSeat}`
    : I18N[currentLang].noSeatSelected;
  if (currentUser?.email) {
    document.getElementById("passengerName").value =
      currentUser.fullName || currentUser.email.split("@")[0];
  }

  const taken = getTakenSeatsForFlight(activeFlight);
  const rows = Array.from({ length: SEAT_ROWS }, (_, index) => String(index + 1));
  const cols = SEAT_COLUMNS;
  const seatMap = document.getElementById("seatMap");
  seatMap.setAttribute("aria-label", I18N[currentLang].seatMapLabel);

  seatMap.innerHTML = rows
    .map((row) => {
      const renderSeat = (column) => {
        const code = `${row}${column}`;
        const isTaken = taken.includes(code);
        const status = I18N[currentLang][isTaken ? "seatTaken" : "seatFree"];
        const selected = code === selectedSeat;
        return `
          <button
            type="button"
            class="seat-btn ${isTaken ? "taken" : "free"}${selected ? " selected" : ""}"
            aria-label="${code} - ${status}"
            title="${code} - ${status}"
            ${isTaken ? "disabled" : `onclick="pickSeat('${code}', this)"`}
          >${code}</button>
        `;
      };

      return `
        <div class="seat-row" role="group" aria-label="${I18N[currentLang].rowLabel} ${row}">
          <span class="seat-row-number">${row}</span>
          ${cols.slice(0, 3).map(renderSeat).join("")}
          <span class="seat-aisle" aria-hidden="true"></span>
          ${cols.slice(3).map(renderSeat).join("")}
          <span class="seat-row-number">${row}</span>
        </div>
      `;
    })
    .join("");
  applyTranslations(currentLang, document.getElementById("bookingModal"));
}

window.pickSeat = function (code, btnEl) {
  selectedSeat = code;
  document.querySelectorAll(".seat-btn.selected").forEach((el) => el.classList.remove("selected"));
  btnEl.classList.add("selected");
  document.getElementById("selectedSeatSummary").textContent =
    `${I18N[currentLang].seatSelected}: ${code}`;
  applyTranslations(currentLang, btnEl.closest(".seat-map"));
};

async function persistBookings() {
  localStorage.setItem("saba_bookings", JSON.stringify(bookings));
  if (supabaseClient && bookings.length) {
    const latest = bookings[bookings.length - 1];
    const dbRow = {
      id: latest.id,
      flight_id: latest.flightId,
      origin: latest.origin,
      dest: latest.dest,
      date: latest.date,
      cabin: latest.cabin,
      seat: latest.seat,
      price: latest.price,
      passenger_name: latest.passengerName,
      passport: latest.passport,
      user_email: latest.userEmail
    };
    const { error } = await supabaseClient.from("bookings").upsert(dbRow);
    if (error) {
      console.error("Supabase insert error:", error.message);
      showToast(I18N[currentLang].saveLocalWarning);
    }
  }
}

async function loadBookingsFromSupabase() {
  if (!supabaseClient) return;
  const { data, error } = await supabaseClient.from("bookings").select("*");
  if (!error && Array.isArray(data)) {
    if (data.length) {
      bookings = data.map((row) => ({
        id: row.id,
        flightId: row.flight_id,
        origin: row.origin,
        dest: row.dest,
        date: row.date,
        cabin: row.cabin,
        seat: row.seat,
        price: row.price,
        passengerName: row.passenger_name,
        passport: row.passport,
        userEmail: row.user_email
      }));
      localStorage.setItem("saba_bookings", JSON.stringify(bookings));
      renderBookings();
      renderFlights();
    }
  }
}

window.cancelBooking = async function (bookingId) {
  bookings = bookings.filter((b) => b.id !== bookingId);
  localStorage.setItem("saba_bookings", JSON.stringify(bookings));
  const ticketModal = document.getElementById("ticketPrintModal");
  if (ticketModal.dataset.ticketBookingId === String(bookingId)) {
    ticketModal.classList.add("hidden");
  }
  if (supabaseClient) {
    await supabaseClient.from("bookings").delete().eq("id", bookingId);
  }
  renderBookings();
  renderFlights();
  showToast(I18N[currentLang].cancelSuccess);
};

function getConfirmedAuthUser(user) {
  if (!user?.email || !(user.email_confirmed_at || user.confirmed_at)) return null;
  const fullName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.name;
  return {
    email: user.email,
    fullName: typeof fullName === "string" ? fullName : "",
    isConfirmed: true
  };
}

function isBookingAuthorized() {
  return Boolean(currentUser?.email && currentUser?.isConfirmed === true);
}

function promptForBookingAuth() {
  if (currentUser) {
    showToast(I18N[currentLang].authSignInRequired);
    return;
  }
  setAuthMode("login");
  document.getElementById("authModal").classList.remove("hidden");
  showAuthMessage("authSignInRequired", "warning");
  document.getElementById("authEmail").focus();
}

function applyAuthSession(session) {
  const user = session?.user;
  currentUser = user
    ? getConfirmedAuthUser(user) || {
      email: user.email || "",
      fullName: user.user_metadata?.full_name || user.user_metadata?.name || "",
      isConfirmed: false
    }
    : null;
  updateAuthUI();
  updateAssistantGreeting();

  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  if (user && (hashParams.has("access_token") || hashParams.has("error"))) {
    window.history.replaceState(
      {},
      document.title,
      window.location.pathname + window.location.search
    );
  }
}

async function initializeSupabaseAuth() {
  if (!supabaseClient) return;
  supabaseClient.auth.onAuthStateChange((_event, session) => applyAuthSession(session));
  const { data, error } = await supabaseClient.auth.getSession();
  authSessionChecked = true;
  if (error) {
    updateAuthUI();
    console.error("Supabase session error:", error.message);
    showToast(I18N[currentLang].authSessionError);
    return;
  }
  applyAuthSession(data.session);
}

function renderAuthMode() {
  const isSignup = authMode === "signup";
  const nameField = document.getElementById("authFullNameField");
  const nameInput = document.getElementById("authFullName");
  const passwordInput = document.getElementById("authPassword");
  const loginTab = document.getElementById("authLoginTab");
  const signupTab = document.getElementById("authSignupTab");

  nameField.classList.toggle("hidden", !isSignup);
  nameInput.required = isSignup;
  passwordInput.autocomplete = isSignup ? "new-password" : "current-password";
  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);
  loginTab.setAttribute("aria-selected", String(!isSignup));
  signupTab.setAttribute("aria-selected", String(isSignup));
  document.getElementById("authForm").setAttribute(
    "aria-labelledby",
    isSignup ? "authSignupTab" : "authLoginTab"
  );
  const submitButton = document.getElementById("authSubmit");
  submitButton.setAttribute(
    "data-i18n",
    isSignup ? "authCreateAccount" : "authSubmit"
  );
  applyTranslations(currentLang, submitButton);
}

function renderAuthMessage() {
  const message = document.getElementById("authMessage");
  if (!authMessageKey) {
    message.className = "auth-message hidden";
    message.textContent = "";
    message.removeAttribute("data-i18n");
    return;
  }
  message.className = `auth-message ${authMessageType}`;
  message.setAttribute("data-i18n", authMessageKey);
  applyTranslations(currentLang, message);
}

function showAuthMessage(key, type = "error") {
  authMessageKey = key;
  authMessageType = type;
  renderAuthMessage();
}

function clearAuthMessage() {
  authMessageKey = null;
  authMessageType = "error";
  renderAuthMessage();
}

function setAuthMode(mode) {
  authMode = mode;
  clearAuthMessage();
  renderAuthMode();
}

document.getElementById("confirmBookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!isBookingAuthorized()) {
    promptForBookingAuth();
    return;
  }
  const passengerName = document.getElementById("passengerName");
  const passengerPassport = document.getElementById("passengerPassport");
  if (!passengerName.value.trim()) {
    showToast(I18N[currentLang].bookingValidationName);
    passengerName.focus();
    return;
  }
  if (!passengerPassport.value.trim()) {
    showToast(I18N[currentLang].bookingValidationPassport);
    passengerPassport.focus();
    return;
  }
  if (!activeFlight || !selectedSeat) {
    showToast(I18N[currentLang].seatRequired);
    return;
  }

  const cabin = document.getElementById("cabinSelect").value;
  const price = cabin === "Business" ? activeFlight.priceBus : activeFlight.priceEco;
  const record = {
    id: "BK-" + Date.now(),
    flightId: activeFlight.id,
    origin: activeFlight.origin,
    dest: activeFlight.dest,
    date: document.getElementById("dateInput").value || "2026-12-15",
    cabin,
    seat: selectedSeat,
    price,
    passengerName: passengerName.value.trim(),
    passport: passengerPassport.value.trim(),
    userEmail: currentUser?.email || "guest@sabawings.local"
  };

  bookings.push(record);
  await persistBookings();
  document.getElementById("bookingModal").classList.add("hidden");
  renderBookings();
  renderFlights();
  showToast(`${I18N[currentLang].bookingSuccess}: ${selectedSeat}`);
  openTicketModal(record.id);
});

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const from = document.getElementById("originSelect").value;
  const to = document.getElementById("destSelect").value;
  const originCountry = document.getElementById("originCountrySelect").value;
  const destCountry = document.getElementById("destCountrySelect").value;
  if (CITY_COUNTRIES[from] !== originCountry || CITY_COUNTRIES[to] !== destCountry) {
    showToast(I18N[currentLang].routeSelectionError);
    return;
  }
  const filtered = FLIGHTS_DATA.filter(
    (f) => f.origin === from && f.dest === to
  );
  renderFlights(filtered);
  document.getElementById("flights").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("originCountrySelect").addEventListener("change", () => {
  updateCityOptions("originCountrySelect", "originSelect");
  renderHeritage();
});

document.getElementById("destCountrySelect").addEventListener("change", () => {
  updateCityOptions("destCountrySelect", "destSelect");
  renderHeritage(true);
});

document.getElementById("destSelect").addEventListener("change", () => {
  const cityCode = document.getElementById("destSelect").value;
  if (!cityCode) {
    renderHeritage();
    return;
  }
  renderHeritage(true);
  window.requestAnimationFrame(() => {
    const card = document.querySelector(`.city-card[data-city-code="${cityCode}"]`);
    document.querySelectorAll(".city-card.is-highlighted")
      .forEach((element) => element.classList.remove("is-highlighted"));
    if (!card) return;
    card.classList.add("is-highlighted");
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});

document.getElementById("closeBookingModal").addEventListener("click", () => {
  document.getElementById("bookingModal").classList.add("hidden");
});

document.getElementById("authBtn").addEventListener("click", async () => {
  if (currentUser) {
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) {
        console.error("Supabase sign-out error:", error.message);
        showToast(I18N[currentLang].signOutError);
        return;
      }
      currentUser = null;
      updateAuthUI();
      showToast(I18N[currentLang].signedOut);
    } catch (error) {
      console.error("Supabase sign-out request failed:", error);
      showToast(I18N[currentLang].authNetworkError);
    }
  } else {
    setAuthMode("login");
    document.getElementById("authModal").classList.remove("hidden");
  }
});

document.getElementById("closeAuthModal").addEventListener("click", () => {
  if (currentUser) {
    document.getElementById("authModal").classList.add("hidden");
  }
});

document.getElementById("authLoginTab").addEventListener("click", () => setAuthMode("login"));
document.getElementById("authSignupTab").addEventListener("click", () => setAuthMode("signup"));

document.getElementById("googleAuthBtn").addEventListener("click", async () => {
  clearAuthMessage();
  if (!supabaseClient) {
    showAuthMessage("authUnavailable", "warning");
    return;
  }

  const googleButton = document.getElementById("googleAuthBtn");
  googleButton.disabled = true;
  try {
    const { error } = await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin,
        queryParams: { prompt: "select_account" }
      }
    });
    if (error) {
      console.error("Supabase Google sign-in error:", error.message);
      showAuthMessage("authGoogleError");
    }
  } catch (error) {
    console.error("Supabase Google sign-in request failed:", error);
    showAuthMessage("authNetworkError");
  } finally {
    googleButton.disabled = false;
  }
});

document.getElementById("authForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthMessage();
  const fullNameInput = document.getElementById("authFullName");
  const emailInput = document.getElementById("authEmail");
  const passwordInput = document.getElementById("authPassword");
  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (authMode === "signup" && !fullName) {
    showAuthMessage("authValidationName");
    fullNameInput.focus();
    return;
  }
  if (!email) {
    showAuthMessage("authValidationEmail");
    emailInput.focus();
    return;
  }
  if (!emailInput.validity.valid) {
    showAuthMessage("authValidationEmailInvalid");
    emailInput.focus();
    return;
  }
  if (!password) {
    showAuthMessage("authValidationPassword");
    passwordInput.focus();
    return;
  }
  if (password.length < 6) {
    showAuthMessage("authValidationPasswordLength");
    passwordInput.focus();
    return;
  }
  if (!supabaseClient) {
    showAuthMessage("authUnavailable", "warning");
    return;
  }

  const submitButton = document.getElementById("authSubmit");
  submitButton.disabled = true;

  try {
    if (authMode === "signup") {
      const { error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } }
      });
      if (error) {
        console.error("Supabase sign-up error:", error.message);
        showAuthMessage("authSignupError");
        return;
      }
      document.getElementById("authPassword").value = "";
      showAuthMessage("authSignupSuccess", "success");
      return;
    }

    const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
    if (error) {
      console.error("Supabase sign-in error:", error.message);
      const isUnconfirmed =
        error.code === "email_not_confirmed" ||
        String(error.message).toLowerCase().includes("email not confirmed");
      showAuthMessage(
        isUnconfirmed ? "authEmailUnconfirmed" : "authLoginError",
        isUnconfirmed ? "warning" : "error"
      );
      return;
    }

    const confirmedUser = getConfirmedAuthUser(data.user);
    if (!confirmedUser) {
      if (data.session) {
        const { error: signOutError } = await supabaseClient.auth.signOut();
        if (signOutError) console.error("Supabase unconfirmed session sign-out error:", signOutError.message);
      }
      showAuthMessage("authEmailUnconfirmed", "warning");
      return;
    }
    if (!data.session) {
      showAuthMessage("authLoginError");
      return;
    }

    currentUser = confirmedUser;
    updateAuthUI();
    showToast(`${I18N[currentLang].welcomeUser} ${email}`);
  } catch (error) {
    console.error("Supabase authentication request failed:", error);
    showAuthMessage("authNetworkError");
  } finally {
    submitButton.disabled = false;
  }
});

function updateAuthUI() {
  const btn = document.getElementById("authBtn");
  const signedIn = Boolean(currentUser);
  const userLabel = document.getElementById("authUser");
  userLabel.textContent = currentUser?.fullName || currentUser?.email || "";
  userLabel.title = userLabel.textContent;
  userLabel.classList.toggle("hidden", !signedIn || !userLabel.textContent);
  btn.setAttribute("data-i18n", signedIn ? "logoutBtn" : "loginBtn");
  applyTranslations(currentLang, btn);
  document.getElementById("menuToggle").setAttribute("aria-label", I18N[currentLang].menuToggle);
  document.getElementById("drawerClose").setAttribute("aria-label", I18N[currentLang].drawerClose);
  document.getElementById("sideDrawer").setAttribute(
    "aria-label",
    I18N[currentLang].menuToggle
  );

  document.body.classList.toggle("auth-gate-active", !signedIn);
  const authModal = document.getElementById("authModal");
  authModal.classList.toggle("hidden", signedIn || (supabaseClient && !authSessionChecked));

  if (signedIn) {
    clearAuthMessage();
    startGuideMessageAutoHide();
  } else {
    if (guideAutoHideTimer !== null) {
      window.clearTimeout(guideAutoHideTimer);
      guideAutoHideTimer = null;
    }
    guideAutoHideComplete = false;
    closeSideDrawer();
    setAuthMode("login");
  }
}

const drawerOverlay = document.getElementById("drawerOverlay");
const sideDrawer = document.getElementById("sideDrawer");
if (drawerOverlay.parentElement !== document.body) document.body.appendChild(drawerOverlay);
if (sideDrawer.parentElement !== document.body) document.body.appendChild(sideDrawer);

function openSideDrawer() {
  if (!currentUser) return;
  document.getElementById("sideDrawer").classList.add("open");
  document.getElementById("drawerOverlay").classList.add("open");
  document.getElementById("sideDrawer").setAttribute("aria-hidden", "false");
  document.getElementById("drawerOverlay").setAttribute("aria-hidden", "false");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "true");
  document.body.style.overflow = "hidden";
  document.getElementById("drawerClose").focus();
}

function closeSideDrawer() {
  document.getElementById("sideDrawer").classList.remove("open");
  document.getElementById("drawerOverlay").classList.remove("open");
  document.getElementById("sideDrawer").setAttribute("aria-hidden", "true");
  document.getElementById("drawerOverlay").setAttribute("aria-hidden", "true");
  document.getElementById("menuToggle").setAttribute("aria-expanded", "false");
  document.body.style.overflow = "";
}

document.getElementById("menuToggle").addEventListener("click", openSideDrawer);
document.getElementById("drawerClose").addEventListener("click", closeSideDrawer);
document.getElementById("drawerOverlay").addEventListener("click", closeSideDrawer);
document.getElementById("drawerLangSelect").addEventListener("change", (event) => {
  applyLanguage(event.target.value);
});
document.getElementById("drawerLogout").addEventListener("click", () => {
  closeSideDrawer();
  document.getElementById("authBtn").click();
});

document.querySelectorAll("[data-drawer-target]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const cityDetails = document.getElementById("cityDetails");
    const aboutPage = document.getElementById("aboutPage");
    const homeSections = document.getElementById("homeSections");
    if (aboutPage) aboutPage.classList.add("hidden");
    if (cityDetails && !cityDetails.classList.contains("hidden")) {
      cityDetails.classList.add("hidden");
      homeSections.classList.remove("hidden");
    }
    if (link.dataset.drawerTarget === "#aboutPage") {
      homeSections.classList.add("hidden");
      cityDetails?.classList.add("hidden");
      aboutPage.classList.remove("hidden");
    } else if (homeSections.classList.contains("hidden")) {
      homeSections.classList.remove("hidden");
    }
    const target = document.querySelector(link.dataset.drawerTarget);
    closeSideDrawer();
    if (link.dataset.drawerTarget === "#my-bookings") {
      openBookingsView();
    } else if (link.dataset.drawerTarget === "#contact") {
      openContactView();
    } else if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

const navContactLink = document.getElementById("navContactLink");
if (navContactLink) {
  navContactLink.addEventListener("click", (event) => {
    event.preventDefault();
    document.getElementById("aboutPage").classList.add("hidden");
    document.getElementById("cityDetails").classList.add("hidden");
    document.getElementById("homeSections").classList.remove("hidden");
    openContactView();
  });
} else {
  console.warn("Selector not found: #navContactLink");
}

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const nameInput = form.elements.name;
  const emailInput = form.elements.email;
  const issueInput = form.elements.issueType;
  const descriptionInput = form.elements.description;
  const feedback = document.getElementById("contactFeedback");
  const requiredInputs = [nameInput, emailInput, issueInput, descriptionInput];
  requiredInputs.forEach((input) => input.removeAttribute("aria-invalid"));
  feedback.classList.add("hidden");
  feedback.classList.remove("success");
  feedback.removeAttribute("data-i18n");

  let invalidInput = null;
  let messageKey = null;
  if (!nameInput.value.trim()) {
    invalidInput = nameInput;
    messageKey = "contactValidationName";
  } else if (!emailInput.value.trim()) {
    invalidInput = emailInput;
    messageKey = "contactValidationEmail";
  } else if (!emailInput.validity.valid) {
    invalidInput = emailInput;
    messageKey = "contactValidationEmailInvalid";
  } else if (!issueInput.value) {
    invalidInput = issueInput;
    messageKey = "contactValidationIssue";
  } else if (!descriptionInput.value.trim()) {
    invalidInput = descriptionInput;
    messageKey = "contactValidationDescription";
  } else if (!CONTACT_EMAIL.trim()) {
    messageKey = "contactConfigError";
  }

  if (messageKey) {
    feedback.dataset.i18n = messageKey;
    applyTranslations(currentLang, feedback);
    feedback.classList.remove("hidden");
    if (invalidInput) {
      invalidInput.setAttribute("aria-invalid", "true");
      invalidInput.focus();
    }
    return;
  }

  const issueLabel = I18N[currentLang][issueInput.selectedOptions[0].dataset.i18n];
  const bookingNumber = form.elements.bookingNumber.value.trim();
  const subject = `${I18N[currentLang].contactSubject}: ${issueLabel}`;
  const body = [
    `${I18N[currentLang].contactFullName}: ${nameInput.value.trim()}`,
    `${I18N[currentLang].contactEmail}: ${emailInput.value.trim()}`,
    `${I18N[currentLang].contactIssueType}: ${issueLabel}`,
    `${I18N[currentLang].contactBookingNumber}: ${bookingNumber || "-"}`,
    `${I18N[currentLang].contactDescription}:`,
    descriptionInput.value.trim()
  ].join("\n");
  const mailtoUrl = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  window.location.href = mailtoUrl;
  form.reset();
  feedback.dataset.i18n = "contactSuccess";
  applyTranslations(currentLang, feedback);
  feedback.classList.add("success");
  feedback.classList.remove("hidden");
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeSideDrawer();
  closeBookingsView();
  closeContactView();
});

let guideFadeTimer = null;
let guideAutoHideTimer = null;
let guideAutoHideComplete = false;
const GUIDE_AUTO_HIDE_DELAY_MS = 60 * 1000;

function startGuideMessageAutoHide() {
  if (guideAutoHideTimer !== null || guideAutoHideComplete) return;
  guideAutoHideTimer = window.setTimeout(() => {
    guideAutoHideTimer = null;
    guideAutoHideComplete = true;
    setGuideMessageVisibility(false);
  }, GUIDE_AUTO_HIDE_DELAY_MS);
}

function setGuideMessageVisibility(isVisible) {
  const message = document.getElementById("guideMessage");
  const characterButton = document.getElementById("guideCharacterButton");
  const closeButton = document.getElementById("guideMessageClose");
  if (isVisible) {
    if (guideFadeTimer !== null) {
      window.clearTimeout(guideFadeTimer);
      guideFadeTimer = null;
    }
    message.hidden = false;
    message.classList.remove("is-fading-out");
  } else if (!message.hidden && !message.classList.contains("is-fading-out")) {
    message.classList.add("is-fading-out");
    const fadeDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 650;
    guideFadeTimer = window.setTimeout(() => {
      message.hidden = true;
      message.classList.remove("is-fading-out");
      guideFadeTimer = null;
    }, fadeDuration);
  }
  const isExpanded = !message.hidden && !message.classList.contains("is-fading-out");
  characterButton.setAttribute("aria-expanded", String(isExpanded));
  characterButton.setAttribute("aria-label", I18N[currentLang].guideToggle);
  closeButton.setAttribute("aria-label", I18N[currentLang].guideClose);
  closeButton.title = I18N[currentLang].guideClose;
}

document.getElementById("guideCharacterButton").addEventListener("click", () => {
  const message = document.getElementById("guideMessage");
  const isVisible = !message.hidden && !message.classList.contains("is-fading-out");
  setGuideMessageVisibility(!isVisible);
});

document.getElementById("guideMessageClose").addEventListener("click", () => {
  setGuideMessageVisibility(false);
});

function applyTranslations(language = currentLang, root = document) {
  if (!SUPPORTED_LANGUAGES.includes(language)) return;
  const translations = I18N[language];
  const findElements = (selector) => {
    const elements = [];
    if (root.nodeType === Node.ELEMENT_NODE && root.matches(selector)) {
      elements.push(root);
    }
    if (typeof root.querySelectorAll === "function") {
      elements.push(...root.querySelectorAll(selector));
    }
    return elements;
  };
  const applyAttribute = (dataAttribute, attribute) => {
    findElements(`[${dataAttribute}]`).forEach((element) => {
      const key = element.getAttribute(dataAttribute);
      if (Object.prototype.hasOwnProperty.call(translations, key)) {
        element.setAttribute(attribute, translations[key]);
      }
    });
  };

  findElements("[data-i18n]").forEach((element) => {
    const key = element.getAttribute("data-i18n");
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      element.textContent = translations[key];
    }
  });
  applyAttribute("data-i18n-placeholder", "placeholder");
  applyAttribute("data-i18n-aria-label", "aria-label");
  applyAttribute("data-i18n-title", "title");
  applyAttribute("data-i18n-alt", "alt");
  if (root === document) {
    document.documentElement.setAttribute("lang", language);
    document.documentElement.setAttribute("dir", language === "ar" ? "rtl" : "ltr");
    document.title = translations.pageTitle;
  }
}

function applyLanguage(language) {
  if (!SUPPORTED_LANGUAGES.includes(language)) return;
  currentLang = language;
  localStorage.setItem("saba_language", currentLang);
  document.documentElement.setAttribute("lang", currentLang);
  document.documentElement.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
  document.getElementById("langSelect").value = currentLang;
  document.getElementById("drawerLangSelect").value = currentLang;
  document.getElementById("authLangSelect").value = currentLang;
  const toast = document.getElementById("toast");
  toast.classList.add("hidden");
  clearTimeout(toast._timer);
  const dateInput = document.getElementById("dateInput");
  dateInput.setAttribute("lang", currentLang);
  dateInput.setAttribute("dir", currentLang === "ar" ? "rtl" : "ltr");
  dateCalendarMonth = null;
  updateLocalizedDateDisplay();
  renderDateCalendar();

  applyTranslations(currentLang, document);
  renderSearchForm();
  renderCorridorDeck();
  updateAssistantGreeting();
  if (lastAssistantQuestion) {
    const question = lastAssistantPromptKey
      ? I18N[currentLang][lastAssistantPromptKey]
      : lastAssistantQuestion;
    renderSabaAssistantAnswer(question, lastAssistantPromptKey);
  }
  const guideMessage = document.getElementById("guideMessage");
  setGuideMessageVisibility(!guideMessage.hidden && !guideMessage.classList.contains("is-fading-out"));
  renderAuthMode();
  renderAuthMessage();
  updateAuthUI();
  renderFlights();
  renderHeritage();
  renderCityDetails();
  renderBookings();
  if (activeFlight && !document.getElementById("bookingModal").classList.contains("hidden")) {
    renderBookingModal();
  }
  const ticketModal = document.getElementById("ticketPrintModal");
  if (!ticketModal.classList.contains("hidden")) {
    openTicketModal(ticketModal.dataset.ticketBookingId);
  }
}

document.getElementById("langSelect").addEventListener("change", (event) => {
  applyLanguage(event.target.value);
});

document.getElementById("authLangSelect").addEventListener("change", (event) => {
  applyLanguage(event.target.value);
});

document.getElementById("dateInput").addEventListener("change", () => {
  dateCalendarMonth = null;
  updateLocalizedDateDisplay();
  renderDateCalendar();
  renderFlights();
  if (activeFlight && !document.getElementById("bookingModal").classList.contains("hidden")) {
    renderBookingModal();
  }
});

const GLOBE_VIEWBOX = { width: 500, height: 300 };
const GLOBE_TURN_RADIUS = 16;
const GLOBE_PLANE_HEADING_OFFSET = Math.PI / 4;

function globePoint(x, y) {
  return { x, y };
}

function globeCubic(start, control1, control2, end) {
  return { start, control1, control2, end };
}

function globePointOnCubic(segment, t) {
  const inverse = 1 - t;
  const inverseSquared = inverse * inverse;
  const tSquared = t * t;
  return {
    x:
      inverseSquared * inverse * segment.start.x +
      3 * inverseSquared * t * segment.control1.x +
      3 * inverse * tSquared * segment.control2.x +
      tSquared * t * segment.end.x,
    y:
      inverseSquared * inverse * segment.start.y +
      3 * inverseSquared * t * segment.control1.y +
      3 * inverse * tSquared * segment.control2.y +
      tSquared * t * segment.end.y
  };
}

function globeCubicTangent(segment, t) {
  const inverse = 1 - t;
  return {
    x:
      3 * inverse * inverse * (segment.control1.x - segment.start.x) +
      6 * inverse * t * (segment.control2.x - segment.control1.x) +
      3 * t * t * (segment.end.x - segment.control2.x),
    y:
      3 * inverse * inverse * (segment.control1.y - segment.start.y) +
      6 * inverse * t * (segment.control2.y - segment.control1.y) +
      3 * t * t * (segment.end.y - segment.control2.y)
  };
}

function globeUnitVector(vector) {
  const length = Math.hypot(vector.x, vector.y) || 1;
  return { x: vector.x / length, y: vector.y / length };
}

function globeCreateHalfTurn(center, radius, startAngle) {
  const segments = [];
  const controlScale = (4 / 3) * Math.tan(Math.PI / 8);
  const quarterTurn = Math.PI / 2;
  for (let index = 0; index < 2; index += 1) {
    const fromAngle = startAngle + index * quarterTurn;
    const toAngle = fromAngle + quarterTurn;
    const start = globePoint(
      center.x + radius * Math.cos(fromAngle),
      center.y + radius * Math.sin(fromAngle)
    );
    const end = globePoint(
      center.x + radius * Math.cos(toAngle),
      center.y + radius * Math.sin(toAngle)
    );
    const fromTangent = globePoint(-Math.sin(fromAngle), Math.cos(fromAngle));
    const toTangent = globePoint(-Math.sin(toAngle), Math.cos(toAngle));
    segments.push(globeCubic(
      start,
      globePoint(
        start.x + controlScale * radius * fromTangent.x,
        start.y + controlScale * radius * fromTangent.y
      ),
      globePoint(
        end.x - controlScale * radius * toTangent.x,
        end.y - controlScale * radius * toTangent.y
      ),
      end
    ));
  }
  return segments;
}

function globeLineCubic(start, end) {
  return globeCubic(
    start,
    globePoint(start.x + (end.x - start.x) / 3, start.y + (end.y - start.y) / 3),
    globePoint(start.x + (2 * (end.x - start.x)) / 3, start.y + (2 * (end.y - start.y)) / 3),
    end
  );
}

function globeMeasureCubic(segment) {
  const samples = [{ t: 0, distance: 0 }];
  let previous = segment.start;
  let length = 0;
  const sampleCount = 64;
  for (let index = 1; index <= sampleCount; index += 1) {
    const t = index / sampleCount;
    const point = globePointOnCubic(segment, t);
    length += Math.hypot(point.x - previous.x, point.y - previous.y);
    samples.push({ t, distance: length });
    previous = point;
  }
  return { ...segment, samples, length };
}

function globeMeasurePath(segments) {
  let length = 0;
  const measuredSegments = segments.map((segment) => {
    const measured = globeMeasureCubic(segment);
    measured.startDistance = length;
    length += measured.length;
    return measured;
  });
  return { segments: measuredSegments, length };
}

function globePointOnPath(path, progress) {
  let distance = ((progress % 1) + 1) % 1 * path.length;
  let segment = path.segments[path.segments.length - 1];
  for (const candidate of path.segments) {
    if (distance <= candidate.startDistance + candidate.length) {
      segment = candidate;
      break;
    }
  }

  const segmentDistance = Math.max(0, distance - segment.startDistance);
  let upperIndex = segment.samples.findIndex((sample) => sample.distance >= segmentDistance);
  if (upperIndex < 0) upperIndex = segment.samples.length - 1;
  const upper = segment.samples[upperIndex];
  const lower = segment.samples[Math.max(0, upperIndex - 1)];
  const distanceSpan = upper.distance - lower.distance;
  const fraction = distanceSpan ? (segmentDistance - lower.distance) / distanceSpan : 0;
  const t = lower.t + (upper.t - lower.t) * fraction;
  const point = globePointOnCubic(segment, t);
  const tangent = globeCubicTangent(segment, t);
  return { ...point, angle: Math.atan2(tangent.y, tangent.x) };
}

function globePathToSvg(segments) {
  const first = segments[0].start;
  const commands = [`M ${first.x} ${first.y}`];
  segments.forEach((segment) => {
    commands.push(
      `C ${segment.control1.x} ${segment.control1.y} ` +
      `${segment.control2.x} ${segment.control2.y} ${segment.end.x} ${segment.end.y}`
    );
  });
  return `${commands.join(" ")} Z`;
}

function globeCreateRoutePath() {
  const origin = globePoint(92, 76);
  const destination = globePoint(430, 224);
  const outbound = [
    globeCubic(origin, globePoint(190, 42), globePoint(228, 60), globePoint(286, 112)),
    globeCubic(globePoint(286, 112), globePoint(344, 164), globePoint(380, 194), destination)
  ];
  const startTangent = globeUnitVector(globeCubicTangent(outbound[0], 0));
  const endTangent = globeUnitVector(globeCubicTangent(outbound[outbound.length - 1], 1));
  const startNormal = globePoint(-startTangent.y, startTangent.x);
  const endNormal = globePoint(-endTangent.y, endTangent.x);
  const radius = GLOBE_TURN_RADIUS;
  const offsetOrigin = globePoint(
    origin.x + 2 * radius * startNormal.x,
    origin.y + 2 * radius * startNormal.y
  );
  const offsetDestination = globePoint(
    destination.x + 2 * radius * endNormal.x,
    destination.y + 2 * radius * endNormal.y
  );
  const destinationTurn = globeCreateHalfTurn(
    globePoint(
      destination.x + radius * endNormal.x,
      destination.y + radius * endNormal.y
    ),
    radius,
    Math.atan2(-endNormal.y, -endNormal.x)
  );
  const returnHandleLength = 100;
  const returnRoute = globeCubic(
    offsetDestination,
    globePoint(
      offsetDestination.x - returnHandleLength * endTangent.x,
      offsetDestination.y - returnHandleLength * endTangent.y
    ),
    globePoint(
      offsetOrigin.x + returnHandleLength * startTangent.x,
      offsetOrigin.y + returnHandleLength * startTangent.y
    ),
    offsetOrigin
  );
  const originTurn = globeCreateHalfTurn(
    globePoint(
      origin.x + radius * startNormal.x,
      origin.y + radius * startNormal.y
    ),
    radius,
    Math.atan2(startNormal.y, startNormal.x)
  );
  return [...outbound, ...destinationTurn, returnRoute, ...originTurn];
}

function globeInterpolateAngle(start, end, amount) {
  const fullTurn = Math.PI * 2;
  const difference = ((end - start + Math.PI) % fullTurn + fullTurn) % fullTurn - Math.PI;
  return start + difference * amount;
}

function initializeGlobeFlight() {
  const scene = document.getElementById("globeFallback");
  const routeElement = scene.querySelector(".globe-route-path");
  const mainPlane = scene.querySelector(".globe-route-plane");
  const backgroundPlanes = Array.from(scene.querySelectorAll(".globe-background-plane"));
  const routeSegments = globeCreateRoutePath();
  const mainPath = globeMeasurePath(routeSegments);
  const backgroundPaths = backgroundPlanes.map((_, index) => {
    const radius = 8;
    const left = 22;
    const right = GLOBE_VIEWBOX.width - left;
    const top = [30, 128, 218][index % 3];
    const topLeft = globePoint(left, top);
    const topRight = globePoint(right, top);
    const bottomRight = globePoint(right, top + radius * 2);
    const bottomLeft = globePoint(left, top + radius * 2);
    return globeMeasurePath([
      globeLineCubic(topLeft, topRight),
      ...globeCreateHalfTurn(globePoint(right, top + radius), radius, -Math.PI / 2),
      globeLineCubic(bottomRight, bottomLeft),
      ...globeCreateHalfTurn(globePoint(left, top + radius), radius, Math.PI / 2)
    ]);
  });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let progress = 0;
  let current = globePointOnPath(mainPath, progress);
  let returning = null;
  let dragging = null;
  let lastFrameTime = 0;
  const backgroundProgress = backgroundPlanes.map((_, index) => (index * 0.31 + 0.12) % 1);
  const backgroundDurations = backgroundPlanes.map((_, index) => 18000 + index * 2600);

  routeElement.setAttribute("d", globePathToSvg(routeSegments));

  function renderPlane(plane, position) {
    plane.style.left = `${(position.x / GLOBE_VIEWBOX.width) * 100}%`;
    plane.style.top = `${(position.y / GLOBE_VIEWBOX.height) * 100}%`;
    plane.style.transform =
      `translate(-50%, -50%) rotate(${position.angle + GLOBE_PLANE_HEADING_OFFSET}rad)`;
  }

  function clampPointer(point) {
    const margin = 10;
    return {
      x: Math.max(margin, Math.min(GLOBE_VIEWBOX.width - margin, point.x)),
      y: Math.max(margin, Math.min(GLOBE_VIEWBOX.height - margin, point.y))
    };
  }

  function pointerToViewBox(event) {
    const bounds = scene.getBoundingClientRect();
    return clampPointer({
      x: ((event.clientX - bounds.left) / bounds.width) * GLOBE_VIEWBOX.width,
      y: ((event.clientY - bounds.top) / bounds.height) * GLOBE_VIEWBOX.height
    });
  }

  function resumeFlight(releaseCapture) {
    if (!dragging) return;
    const pointerId = dragging.pointerId;
    dragging = null;
    returning = {
      from: { ...current },
      startedAt: performance.now(),
      duration: 900
    };
    if (releaseCapture && mainPlane.hasPointerCapture(pointerId)) {
      mainPlane.releasePointerCapture(pointerId);
    }
  }

  mainPlane.addEventListener("pointerdown", (event) => {
    if ((event.pointerType === "mouse" && event.button !== 0) || !event.isPrimary) return;
    event.preventDefault();
    const pointer = pointerToViewBox(event);
    dragging = {
      pointerId: event.pointerId,
      offset: { x: current.x - pointer.x, y: current.y - pointer.y },
      target: { x: current.x, y: current.y },
      angle: current.angle,
      lastPointer: pointer,
      lastMovedAt: performance.now()
    };
    returning = null;
    mainPlane.setPointerCapture(event.pointerId);
  });

  mainPlane.addEventListener("pointermove", (event) => {
    if (!dragging || dragging.pointerId !== event.pointerId) return;
    const pointer = pointerToViewBox(event);
    const deltaX = pointer.x - dragging.lastPointer.x;
    const deltaY = pointer.y - dragging.lastPointer.y;
    if (Math.hypot(deltaX, deltaY) > 0.25) {
      dragging.angle = Math.atan2(deltaY, deltaX);
      dragging.lastMovedAt = performance.now();
    }
    dragging.target = clampPointer({
      x: pointer.x + dragging.offset.x,
      y: pointer.y + dragging.offset.y
    });
    dragging.lastPointer = pointer;
  });

  mainPlane.addEventListener("pointerup", (event) => {
    if (dragging && dragging.pointerId === event.pointerId) resumeFlight(false);
  });

  mainPlane.addEventListener("pointercancel", (event) => {
    if (dragging && dragging.pointerId === event.pointerId) resumeFlight(false);
  });

  mainPlane.addEventListener("lostpointercapture", (event) => {
    if (dragging && dragging.pointerId === event.pointerId) resumeFlight(false);
  });

  function animate(timestamp) {
    const delta = lastFrameTime ? Math.min(timestamp - lastFrameTime, 80) : 16;
    lastFrameTime = timestamp;

    if (dragging && timestamp - dragging.lastMovedAt > 2000) {
      resumeFlight(true);
    }

    if (dragging) {
      const easing = 1 - Math.exp(-delta / 45);
      current.x += (dragging.target.x - current.x) * easing;
      current.y += (dragging.target.y - current.y) * easing;
      current.angle = globeInterpolateAngle(current.angle, dragging.angle, easing);
    } else if (returning) {
      const amount = Math.min(1, (timestamp - returning.startedAt) / returning.duration);
      const eased = amount * amount * (3 - 2 * amount);
      const target = globePointOnPath(mainPath, progress);
      current = {
        x: returning.from.x + (target.x - returning.from.x) * eased,
        y: returning.from.y + (target.y - returning.from.y) * eased,
        angle: globeInterpolateAngle(returning.from.angle, target.angle, eased)
      };
      if (amount === 1) {
        current = target;
        returning = null;
      }
    } else {
      if (!reducedMotion) progress = (progress + delta / 20000) % 1;
      current = globePointOnPath(mainPath, progress);
    }
    renderPlane(mainPlane, current);

    backgroundPlanes.forEach((plane, index) => {
      if (!reducedMotion) {
        backgroundProgress[index] =
          (backgroundProgress[index] + delta / backgroundDurations[index]) % 1;
      }
      renderPlane(plane, globePointOnPath(backgroundPaths[index], backgroundProgress[index]));
    });

    window.requestAnimationFrame(animate);
  }

  window.requestAnimationFrame(animate);
}

let activeCorridorRoute = { origin: "IST", destination: "SAH" };
let routeRadarSegment = null;

function corridorElement(id) {
  const element = document.getElementById(id);
  if (!element) console.warn(`Selector not found: #${id}`);
  return element;
}

function radarMapPoint(code) {
  const airport = AIRPORTS[code];
  if (!airport) return { x: 250, y: 150 };
  const x = 80 + ((airport.lon - 27) / (54 - 27)) * 350;
  const y = 55 + ((41 - airport.lat) / (41 - 12)) * 190;
  return {
    x: Math.max(70, Math.min(430, x)),
    y: Math.max(55, Math.min(235, y))
  };
}

function renderCorridorDeck() {
  const card = corridorElement("routeRadar");
  if (!card) return;
  const { origin: originCode, destination: destinationCode } = activeCorridorRoute;
  card.dataset.origin = originCode;
  card.dataset.destination = destinationCode;
  const origin = radarMapPoint(originCode);
  const destination = radarMapPoint(destinationCode);
  const control1 = {
    x: origin.x + (destination.x - origin.x) * 0.33,
    y: Math.min(origin.y, destination.y) - 42
  };
  const control2 = {
    x: origin.x + (destination.x - origin.x) * 0.67,
    y: Math.min(origin.y, destination.y) - 18
  };
  routeRadarSegment = globeCubic(
    origin,
    control1,
    control2,
    destination
  );
  const path = globePathToSvg([routeRadarSegment]).replace(/ Z$/, "");
  corridorElement("routeArc")?.setAttribute("d", path);
  corridorElement("routeTrail")?.setAttribute("d", path);
  corridorElement("routeOrigin")?.setAttribute(
    "transform",
    `translate(${origin.x} ${origin.y})`
  );
  corridorElement("routeDestination")?.setAttribute(
    "transform",
    `translate(${destination.x} ${destination.y})`
  );
  const originLabel = corridorElement("routeOriginLabel");
  const destinationLabel = corridorElement("routeDestinationLabel");
  const originName = getCityLabel(originCode).replace(/\s*\([^)]*\)$/, "");
  const destinationName = getCityLabel(destinationCode).replace(/\s*\([^)]*\)$/, "");
  if (originLabel) {
    originLabel.setAttribute("x", origin.x);
    originLabel.setAttribute("y", origin.y - 18);
    originLabel.textContent = originName;
  }
  if (destinationLabel) {
    destinationLabel.setAttribute("x", destination.x);
    destinationLabel.setAttribute("y", destination.y + 30);
    destinationLabel.textContent = destinationName;
  }
  const schedule = createRouteSchedule(originCode, destinationCode);
  const name = corridorElement("routeActiveName");
  const duration = corridorElement("routeDuration");
  const layover = corridorElement("routeLayover");
  if (name) name.textContent = `${originName} ⇄ ${destinationName}`;
  if (duration) duration.textContent = formatDuration(schedule.totalMinutes);
  if (layover) {
    layover.textContent = schedule.stopCode
      ? `${I18N[currentLang].ticketOneStop} • ${getAirportLabel(schedule.stopCode)}`
      : I18N[currentLang].ticketDirect;
  }
  const live = card.querySelector(".flight-corridor-live");
  if (live?.lastChild) live.lastChild.textContent = ` ${I18N[currentLang].corridorLive}`;
  const buttons = card.querySelectorAll("[data-airport][data-country]");
  if (!buttons.length) console.warn("Selector not found: #routeRadar [data-airport][data-country]");
  buttons.forEach((button) => {
    const active = button.dataset.airport ===
      (button.dataset.country === "TR" ? originCode : destinationCode);
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function initializeRouteRadar() {
  const card = corridorElement("routeRadar");
  if (!card) return;
  const plane = corridorElement("routePlaneMarker");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  let progress = 0;
  let lastFrame = 0;

  renderCorridorDeck();
  card.addEventListener("click", (event) => {
    const button = event.target.closest("[data-airport][data-country]");
    if (!button || !card.contains(button)) return;
    const { airport, country } = button.dataset;
    if (!COUNTRY_CITY_CODES[country]?.includes(airport)) {
      console.warn(`Invalid corridor airport: ${country} ${airport}`);
      return;
    }
    if (country === "TR") activeCorridorRoute.origin = airport;
    else if (country === "YE") activeCorridorRoute.destination = airport;
    else return;
    progress = 0;
    renderCorridorDeck();
  });

  if (!coarsePointer && !reducedMotion) {
    card.addEventListener("pointermove", (event) => {
      const bounds = card.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      card.style.transform =
        `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg)`;
    });
    card.addEventListener("pointerleave", () => {
      card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
    });
  }

  corridorElement("corridorSearchBtn")?.addEventListener("click", () => {
    const originCountry = corridorElement("originCountrySelect");
    const originSelect = corridorElement("originSelect");
    const destCountry = corridorElement("destCountrySelect");
    const destSelect = corridorElement("destSelect");
    const searchSection = corridorElement("searchSection");
    if (!originCountry || !originSelect || !destCountry || !destSelect) return;
    originCountry.value = "TR";
    updateCityOptions("originCountrySelect", "originSelect", activeCorridorRoute.origin);
    destCountry.value = "YE";
    updateCityOptions("destCountrySelect", "destSelect", activeCorridorRoute.destination);
    renderHeritage();
    searchSection?.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function animate(timestamp) {
    if (!routeRadarSegment) {
      window.requestAnimationFrame(animate);
      return;
    }
    const delta = lastFrame ? Math.min(timestamp - lastFrame, 80) : 16;
    lastFrame = timestamp;
    if (!reducedMotion) progress = (progress + delta / 13000) % 1;
    else progress = 0.68;
    const point = globePointOnCubic(routeRadarSegment, progress);
    const tangent = globeCubicTangent(routeRadarSegment, progress);
    const angle = Math.atan2(tangent.y, tangent.x) * 180 / Math.PI;
    plane?.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
    window.requestAnimationFrame(animate);
  }

  window.requestAnimationFrame(animate);
}

initializeRouteRadar();
document.getElementById("dateInput").valueAsDate = new Date(Date.now() + 86400000 * 7);
document.getElementById("originCountrySelect").value = "";
document.getElementById("destCountrySelect").value = "";
document.getElementById("originSelect").value = "";
document.getElementById("destSelect").value = "";
applyLanguage(currentLang);
setGuideMessageVisibility(true);
startGuideMessageAutoHide();
void initializeSupabaseAuth();
loadBookingsFromSupabase();