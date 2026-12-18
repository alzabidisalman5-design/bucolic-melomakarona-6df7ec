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
  YE: ["SAH", "ADE", "GXF", "TAI", "RIY", "SCT", "IBB"],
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
  TZX: "cityTZX",
  AYT: "cityAYT",
  ADB: "cityADB"
};
const CITY_COUNTRIES = Object.fromEntries(
  Object.entries(COUNTRY_CITY_CODES).flatMap(([country, codes]) =>
    codes.map((code) => [code, country])
  )
);

const HERITAGE_ITEMS = [
  {
    code: "SAH",
    titleAr: "صنعاء القديمة",
    titleTr: "Eski Sana",
    descAr: "مدينة تاريخية مدرجة ضمن التراث العالمي تشتهر بمعمارها الفريد ونوافذها القمرية.",
    descTr: "UNESCO Dünya Mirası listesinde yer alan, özgün mimarisiyle ünlü tarihi şehir.",
    detailAr: "تأخذك صنعاء القديمة إلى قلب تاريخ اليمن؛ فبين أزقتها وأسواقها العريقة ترتفع بيوت الأبراج المزخرفة ذات النوافذ القمرية، وتروي الجوامع والحمامات والأسوار حكايات مدينة ازدهرت عبر قرون. تجوّل في سوق الملح، وتأمل جامع صنعاء الكبير وملامح العمارة اليمنية المبنية من الطين والآجر، ثم استمتع بإطلالات الجبال المحيطة وأجواء المدينة الأصيلة.",
    detailTr: "Eski Sana, Yemen tarihinin kalbine açılan bir kapıdır. Dar sokaklarında ve köklü çarşılarında ay pencereli, süslü kule evler yükselir; camileri, hamamları ve surları yüzyılların hikayesini anlatır. Souq al-Milh çarşısını ve Büyük Sana Camii'ni keşfedin, kerpiç ve tuğladan Yemen mimarisini inceleyin; ardından çevredeki dağ manzaralarının ve şehrin özgün atmosferinin tadını çıkarın.",
    img: "https://upload.wikimedia.org/wikipedia/commons/5/51/Sanaa%2C_Yemen_%287%29.jpg",
    imageCredit: "Hasso Hohmann",
    imageLicense: "CC BY 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Sanaa,_Yemen_(7).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0/"
  },
  {
    code: "SCT",
    titleAr: "جزيرة سقطرى",
    titleTr: "Sokotra Adası",
    descAr: "أرخبيل طبيعي نادر يشتهر بأشجار دم الأخوين وتنوعه البيئي الفريد في المحيط الهندي.",
    descTr: "Ejderha kanı ağaçları ve eşsiz biyolojik çeşitliliğiyle bilinen nadir takımada.",
    detailAr: "سقطرى أرخبيل يمني في المحيط الهندي يبدو كعالم طبيعي مستقل، وتمنحه نباتاته المتوطنة وأشجار دم الأخوين ملامح لا تشبه مكاناً آخر. تتنوع رحلاتها بين شواطئها الهادئة وكثبانها البيضاء وهضابها الجبلية وكهوفها، فيما تكشف القرى الساحلية عن حياة مرتبطة بالبحر وتراث محلي عريق. إنها وجهة لمحبي الطبيعة والتصوير والاستكشاف المسؤول.",
    detailTr: "Hint Okyanusu'ndaki Yemen'e bağlı Sokotra Takımadaları, kendine özgü bitkileri ve ejderha kanı ağaçlarıyla başka hiçbir yere benzemeyen bir doğa dünyası sunar. Sakin plajlar, beyaz kum tepeleri, dağlık yaylalar ve mağaralar arasında keşif yapabilir; kıyı köylerinde denizle iç içe geçmiş yerel yaşamı ve köklü kültürü tanıyabilirsiniz. Doğa, fotoğraf ve sorumlu keşif tutkunları için eşsiz bir duraktır.",
    img: "https://upload.wikimedia.org/wikipedia/commons/8/83/Socotra_dragon_tree.JPG",
    imageCredit: "Boris Khvostichenko",
    imageLicense: "CC BY-SA 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Socotra_dragon_tree.JPG",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
  },
  {
    code: "GXF",
    titleAr: "شبام حضرموت",
    titleTr: "Şibam Hadramut",
    descAr: "تُعرف بمانهاتن الصحراء لبيوتها الطينية الشاهقة التي تعود لقرون عديدة.",
    descTr: "Yüzyıllara dayanan yüksek kerpiç evleriyle bilinen Çöl Manhattan'ı.",
    detailAr: "في وادي حضرموت، تجمع سيئون بين أجواء الواحات وعمق التاريخ الحضرمي، وتُعد نقطة انطلاق لاكتشاف القصور الطينية والأسواق والوديان المحيطة. وعلى مقربة منها تقف شبام، المدينة المسوّرة التي اشتهرت بأبراجها الطينية الشاهقة حتى لُقبت بمانهاتن الصحراء. تكشف الرحلة بين سيئون وشبام عن براعة العمارة الطينية، وطرق التجارة القديمة، وكرم الضيافة في حضرموت.",
    detailTr: "Hadramut Vadisi'ndeki Seyun, vaha atmosferini köklü Hadramut tarihiyle birleştirir; kerpiç sarayları, çarşıları ve çevredeki vadileri keşfetmek için ideal bir başlangıç noktasıdır. Yakınındaki surlarla çevrili Şibam, yükselen kerpiç kuleleri nedeniyle Çöl Manhattan'ı olarak anılır. Seyun ve Şibam arasında yapacağınız yolculuk, kerpiç mimarinin ustalığını, eski ticaret yollarını ve Hadramut'un misafirperverliğini tanıtır.",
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
    descAr: "مدينة جبلية يكسوها الخضار وتشتهر بمدرجاتها الزراعية وقراها التاريخية.",
    descTr: "Yeşil dağları, teraslı tarlaları ve tarihi köyleriyle tanınan bir şehir.",
    detailAr: "تُعرف إب بلقب «اللواء الأخضر»؛ فمرتفعاتها ومدرجاتها الزراعية تكتسي بالخضرة في موسم الأمطار، وتطل منها قرى حجرية ووديان واسعة على مشاهد جبلية آسرة. يمكن للزائر استكشاف مدينة إب القديمة وأسواقها، والتوجه إلى جبال بعدان وحصن حب وقرى جبل حبيش، حيث تجتمع العمارة التقليدية مع الطبيعة الريفية وذاكرة الطرق التجارية القديمة.",
    detailTr: "İbb, «Yeşil Sancak» adıyla bilinir. Yüksek yaylaları ve teraslı tarlaları yağmur mevsiminde yeşile bürünür; taş köyler ve geniş vadiler etkileyici dağ manzaralarına açılır. Ziyaretçiler Eski İbb'yi ve çarşılarını keşfedebilir, Ba'dan Dağları'na, Habb Kalesi'ne ve Cebel Habîş köylerine uzanarak geleneksel mimariyi, kırsal doğayı ve eski ticaret yollarının izlerini görebilir.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Old_Ibb_city%2C_Ibb%2C_Yemen.jpg/1280px-Old_Ibb_city%2C_Ibb%2C_Yemen.jpg",
    imageCredit: "Fuad Al-Qrize",
    imageLicense: "CC BY 4.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Old_Ibb_city,_Ibb,_Yemen.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by/4.0/"
  },
  {
    code: "GXF",
    titleAr: "سيئون",
    titleTr: "Seyun",
    descAr: "واحة حضرمية تحتضن قصور الطين والأسواق، وبوابة إلى وادي حضرموت.",
    descTr: "Kerpiç sarayları ve çarşılarıyla Hadramut Vadisi'nin vaha şehri.",
    detailAr: "تتوسط سيئون وادي حضرموت وتشتهر بقصر السلطان الكثيري، أحد أبرز معالم العمارة الطينية في المنطقة، وبأسواقها التي تحفظ ملامح الحياة الحضرمية. تمنحك شوارعها وواحات النخيل المحيطة بها فرصة للتعرف إلى تاريخ الدولة الكثيرية وطرق التجارة القديمة، كما تجعلها موقعاً مناسباً لزيارة شبام والقرى التاريخية والوديان القريبة.",
    detailTr: "Seyun, Hadramut Vadisi'nin merkezinde yer alır ve bölgenin en önemli kerpiç mimari eserlerinden biri olan Kesiri Sultan Sarayı ile geleneksel Hadramut yaşamını yansıtan çarşılarıyla tanınır. Sokakları ve çevresindeki hurma vahaları, Kesiri Devleti'nin tarihini ve eski ticaret yollarını keşfetme fırsatı verir. Şibam'a, tarihi köylere ve yakın vadilere yapılacak geziler için de elverişli bir başlangıç noktasıdır.",
    img: "https://upload.wikimedia.org/wikipedia/commons/d/da/Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg",
    imageCredit: "JialiangGao",
    imageLicense: "CC BY-SA 3.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Sultan_Al_Kathiri_Palace_Seiyun_Yemen.jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/"
  },
  {
    code: "TAI",
    titleAr: "تعز",
    titleTr: "Taiz",
    descAr: "مدينة تاريخية بين الجبال، تزدان بقلعة القاهرة ومدارسها وأسواقها القديمة.",
    descTr: "Dağlar arasındaki tarihi şehir; Kahire Kalesi, medreseleri ve eski çarşılarıyla öne çıkar.",
    detailAr: "تستقر تعز على سفوح جبل صبر، وتجمع بين المشهد الجبلي والعمق الثقافي لمدينة كانت عاصمة يمنية ومركزاً للعلم والتجارة. تطل قلعة القاهرة على أحيائها وأسواقها، فيما تشهد المدارس التاريخية والجوامع والمدينة القديمة على عصور ازدهارها. ويمكن للزائر الاستمتاع بإطلالات جبل صبر والتعرف إلى الحرف والأسواق المحلية والمطبخ التعزي.",
    detailTr: "Taiz, Cebel Sabır'ın yamaçlarında yer alır ve dağ manzaralarını, bir dönem Yemen başkenti ve önemli bir ilim-ticaret merkezi olmuş şehrin kültürel derinliğiyle birleştirir. Kahire Kalesi mahallelere ve çarşılara yukarıdan bakar; tarihi medreseler, camiler ve eski şehir geçmişteki canlılığı anlatır. Ziyaretçiler Cebel Sabır manzaralarının keyfini çıkarabilir, yerel el sanatlarını, çarşıları ve Taiz mutfağını tanıyabilir.",
    img: "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Taiz_%2815182373707%29.jpg/1280px-Taiz_%2815182373707%29.jpg",
    imageCredit: "المصور أنس الحاج",
    imageLicense: "CC BY-SA 2.0",
    imagePage: "https://commons.wikimedia.org/wiki/File:Taiz_(15182373707).jpg",
    imageLicenseUrl: "https://creativecommons.org/licenses/by-sa/2.0/"
  }
];

const I18N = {
  ar: {
    brandName: "أجنحة سبأ",
    brandSub: "تركيا ⇄ اليمن",
    navFlights: "الرحلات",
    navHeritage: "تراث وثقافة اليمن",
    navBookings: "حجوزاتي",
    loginBtn: "تسجيل الدخول",
    logoutBtn: "تسجيل الخروج",
    heroTag: "رحلات مباشرة ومجدولة • تركيا ↔ اليمن",
    heroTitle: "سافر بين إسطنبول وأنقرة وصنعاء وعدن بتجربة رقمية متكاملة",
    heroDesc: "منصة حجز تذاكر طيران ذكية مخصصة لمسارات اليمن وتركيا، مع استعراض تفاعلي للمقصورة واختيار حي للمقاعد وتجربة حجز سلسة.",
    exploreFlights: "استعرض الرحلات",
    guideWelcome: "مرحباً بك في أجنحة سبأ!",
    guideToggle: "إظهار أو إخفاء رسالة المرشد",
    guideClose: "إغلاق الرسالة",
    photoCredit: "الصورة:",
    imageFallback: "تعذّر تحميل الصورة؛ رسم بديل باسم المدينة.",
    globeTitle: "مسار الطيران ثلاثي الأبعاد",
    globeSub: "تركيا (39°N) ➔ اليمن (15°N) • اسحب للتدوير",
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
    cityTZX: "طرابزون (TZX)",
    cityAYT: "أنطاليا (AYT)",
    cityADB: "إزمير (ADB)",
    noMatchingFlights: "لا توجد رحلات مجدولة مطابقة للمسار المحدد حالياً.",
    routeSelectionError: "يرجى اختيار دولة ومدينة صحيحتين للمغادرة والوصول.",
    flightsHeading: "الرحلات المتاحة",
    flightsSub: "اختر رحلة لفتح خريطة المقاعد التفاعلية وتأكيد الحجز",
    heritageHeading: "اليمن: تاريخ وحضارة وطبيعة",
    heritageSub: "بطاقات تفاعلية ثلاثية الأبعاد (3D Tilt) تبرز أبرز المعالم اليمنية",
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
    noSeatSelected: "لم يتم اختيار مقعد بعد",
    confirmBookingBtn: "تأكيد الحجز",
    selectSeatAction: "اختيار المقعد والحجز",
    noBookings: "لا توجد حجوزات مسجلة حتى الآن.",
    cancelBooking: "إلغاء الحجز",
    authTitle: "حساب المسافر",
    authLoginTab: "تسجيل الدخول",
    authSignupTab: "إنشاء حساب جديد",
    authFullName: "الاسم الكامل",
    emailLabel: "البريد الإلكتروني",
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
    brandName: "Saba Wings",
    brandSub: "Türkiye ⇄ Yemen",
    navFlights: "Uçuşlar",
    navHeritage: "Yemen Kültürü ve Mirası",
    navBookings: "Biletlerim",
    loginBtn: "Giriş Yap",
    logoutBtn: "Çıkış Yap",
    heroTag: "Planlı Uçuşlar • Türkiye ↔ Yemen",
    heroTitle: "İstanbul, Ankara, Sana ve Aden Arasında Dijital Bilet Deneyimi",
    heroDesc: "Yemen ve Türkiye rotalarına özel akıllı uçak bileti platformu; etkileşimli kabin görünümü, canlı koltuk seçimi ve sorunsuz rezervasyon deneyimi.",
    exploreFlights: "Uçuşları Gör",
    guideWelcome: "Saba Wings'e hoş geldiniz!",
    guideToggle: "Rehber mesajını göster veya gizle",
    guideClose: "Mesajı kapat",
    photoCredit: "Fotoğraf:",
    imageFallback: "Fotoğraf yüklenemedi; şehir adıyla yedek görsel gösteriliyor.",
    globeTitle: "3D Uçuş Rotası",
    globeSub: "Türkiye (39°N) ➔ Yemen (15°N) • Döndürmek için sürükleyin",
    fromCountryLabel: "Kalkış ülkesi",
    fromLabel: "Kalkış şehri",
    toCountryLabel: "Varış ülkesi",
    toLabel: "Varış şehri",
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
    cityTZX: "Trabzon (TZX)",
    cityAYT: "Antalya (AYT)",
    cityADB: "İzmir (ADB)",
    noMatchingFlights: "Seçilen rota için şu anda planlanmış uçuş bulunmuyor.",
    routeSelectionError: "Lütfen kalkış ve varış için geçerli ülke ve şehirleri seçin.",
    flightsHeading: "Uygun Uçuşlar",
    flightsSub: "İnteraktif koltuk haritasını açmak ve rezervasyon yapmak için uçuş seçin",
    heritageHeading: "Yemen: Tarih, Kültür ve Doğa",
    heritageSub: "Öne çıkan Yemen mekanlarını sunan 3D eğimli kartlar",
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
    noSeatSelected: "Henüz koltuk seçilmedi",
    confirmBookingBtn: "Rezervasyonu Onayla",
    selectSeatAction: "Koltuk Seç",
    noBookings: "Henüz kayıtlı rezervasyon bulunmuyor.",
    cancelBooking: "İptal Et",
    authTitle: "Yolcu Hesabı",
    authLoginTab: "Giriş Yap",
    authSignupTab: "Yeni Hesap Oluştur",
    authFullName: "Ad Soyad",
    emailLabel: "E-posta",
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
  }
};

let currentLang = "ar";
let currentUser = null;
let bookings = JSON.parse(localStorage.getItem("saba_bookings") || "[]");
let activeFlight = null;
let selectedSeat = null;
let authMode = "login";
let authMessageKey = null;
let authMessageType = "error";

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
  const placeholderKey = cityCodes.length ? "selectCity" : "selectCountryFirst";

  citySelect.disabled = cityCodes.length === 0;
  citySelect.innerHTML = `
    <option value="">${I18N[currentLang][placeholderKey]}</option>
    ${cityCodes.map((code) => `<option value="${code}">${getCityLabel(code)}</option>`).join("")}
  `;
  if (cityCodes.includes(preferredCode)) citySelect.value = preferredCode;
}

function refreshCityOptions() {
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
  const container = document.getElementById("flightsList");

  if (!list.length) {
    container.innerHTML = `<p class="empty-state">${I18N[currentLang].noMatchingFlights}</p>`;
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
              <span>${dateVal}</span> •
              <span>${f.departure} - ${f.arrival} (${f.duration})</span> •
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
}

function cityImageFallback(city) {
  const title = currentLang === "ar" ? city.titleAr : city.titleTr;
  const direction = currentLang === "ar" ? "rtl" : "ltr";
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
      <text x="600" y="545" text-anchor="middle" fill="#b9c9d8" font-family="Arial,sans-serif" font-size="28" letter-spacing="5">YEMEN  •  SABA WINGS</text>
    </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

function renderCityImageCredit(city, isFallback = false) {
  const credit = document.getElementById("cityDetailCredit");
  credit.replaceChildren();
  if (isFallback) {
    credit.textContent = `${I18N[currentLang].imageFallback} ${currentLang === "ar" ? city.titleAr : city.titleTr}`;
    return;
  }

  credit.append(document.createTextNode(`${I18N[currentLang].photoCredit} ${city.imageCredit} · `));
  const source = document.createElement("a");
  source.href = city.imagePage;
  source.target = "_blank";
  source.rel = "noopener noreferrer";
  source.textContent = "Wikimedia Commons";
  credit.append(source, document.createTextNode(" · "));

  const license = document.createElement("a");
  license.href = city.imageLicenseUrl;
  license.target = "_blank";
  license.rel = "noopener noreferrer";
  license.textContent = city.imageLicense;
  credit.append(license);
}

function setCityImage(image, city) {
  image.classList.remove("image-fallback");
  image.alt = currentLang === "ar" ? city.titleAr : city.titleTr;
  image.onerror = () => {
    image.onerror = null;
    image.classList.add("image-fallback");
    image.src = cityImageFallback(city);
    if (image.id === "cityDetailImage") renderCityImageCredit(city, true);
  };
  if (image.id === "cityDetailImage") renderCityImageCredit(city);
  image.src = city.img;
}

function renderHeritage() {
  const grid = document.getElementById("heritageGrid");
  grid.innerHTML = HERITAGE_ITEMS.map(
    (item, index) => `
      <button type="button" class="tilt-card city-card" data-city-index="${index}">
        <img alt="" loading="lazy" />
        <div class="tilt-body">
          <h3>${currentLang === "ar" ? item.titleAr : item.titleTr}</h3>
          <p>${currentLang === "ar" ? item.descAr : item.descTr}</p>
          <small class="city-image-credit">${item.imageCredit} · ${item.imageLicense}</small>
        </div>
      </button>
    `
  ).join("");

  grid.querySelectorAll(".tilt-card").forEach((card) => {
    const city = HERITAGE_ITEMS[Number(card.dataset.cityIndex)];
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
}

let selectedCity = null;

function renderCityDetails() {
  if (!selectedCity) return;
  const title = currentLang === "ar" ? selectedCity.titleAr : selectedCity.titleTr;
  document.getElementById("cityDetailTitle").textContent = title;
  document.getElementById("cityDetailDescription").textContent =
    currentLang === "ar" ? selectedCity.detailAr : selectedCity.detailTr;
  setCityImage(document.getElementById("cityDetailImage"), selectedCity);
}

function showCityDetails(city) {
  selectedCity = city;
  renderCityDetails();
  document.getElementById("homeSections").classList.add("hidden");
  document.getElementById("cityDetails").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("backToHome").addEventListener("click", () => {
  document.getElementById("cityDetails").classList.add("hidden");
  document.getElementById("homeSections").classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
});

document.getElementById("bookCityBtn").addEventListener("click", () => {
  if (!selectedCity) return;
  const destinationCountry = CITY_COUNTRIES[selectedCity.code];
  if (destinationCountry) {
    document.getElementById("destCountrySelect").value = destinationCountry;
  }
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
              <span>${b.date}</span>
            </div>
          </div>
          <div class="flight-bottom">
            <span class="price">$${b.price}</span>
            <button class="btn btn-danger" onclick="cancelBooking('${b.id}')">
              ${I18N[currentLang].cancelBooking}
            </button>
          </div>
        </article>
      `
    )
    .join("");
}

window.openBookingModal = function (flightId) {
  activeFlight = FLIGHTS_DATA.find((f) => f.id === flightId);
  selectedSeat = null;
  if (!activeFlight) return;

  document.getElementById("modalFlightTitle").textContent =
    `${activeFlight.id}: ${getCityLabel(activeFlight.origin)} ➔ ${getCityLabel(activeFlight.dest)}`;
  document.getElementById("modalFlightMeta").textContent =
    `${activeFlight.departure} - ${activeFlight.arrival} (${activeFlight.duration})`;
  document.getElementById("selectedSeatSummary").textContent = I18N[currentLang].noSeatSelected;
  if (currentUser?.email) {
    document.getElementById("passengerName").value =
      currentUser.fullName || currentUser.email.split("@")[0];
  }

  const taken = getTakenSeatsForFlight(activeFlight);
  const rows = Array.from({ length: SEAT_ROWS }, (_, index) => String(index + 1));
  const cols = SEAT_COLUMNS;
  const seatMap = document.getElementById("seatMap");
  seatMap.setAttribute(
    "aria-label",
    currentLang === "ar" ? "مخطط مقاعد الطائرة" : "Uçak koltuk planı"
  );

  seatMap.innerHTML = rows
    .map((row) => {
      const renderSeat = (column) => {
        const code = `${row}${column}`;
        const isTaken = taken.includes(code);
        const status = I18N[currentLang][isTaken ? "seatTaken" : "seatFree"];
        return `
          <button
            type="button"
            class="seat-btn ${isTaken ? "taken" : "free"}"
            aria-label="${code} - ${status}"
            title="${code} - ${status}"
            ${isTaken ? "disabled" : `onclick="pickSeat('${code}', this)"`}
          >${code}</button>
        `;
      };

      return `
        <div class="seat-row" role="group" aria-label="${currentLang === "ar" ? "الصف" : "Sıra"} ${row}">
          <span class="seat-row-number">${row}</span>
          ${cols.slice(0, 3).map(renderSeat).join("")}
          <span class="seat-aisle" aria-hidden="true"></span>
          ${cols.slice(3).map(renderSeat).join("")}
          <span class="seat-row-number">${row}</span>
        </div>
      `;
    })
    .join("");

  document.getElementById("bookingModal").classList.remove("hidden");
};

window.pickSeat = function (code, btnEl) {
  selectedSeat = code;
  document.querySelectorAll(".seat-btn.selected").forEach((el) => el.classList.remove("selected"));
  btnEl.classList.add("selected");
  document.getElementById("selectedSeatSummary").textContent =
    `${I18N[currentLang].seatSelected}: ${code}`;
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
      showToast("تم الحفظ محلياً (تحقق من إعدادات الاتصال)");
    }
  }
}

async function loadBookingsFromSupabase() {
  if (!supabaseClient) return;
  const dbBadge = document.getElementById("dbStatus");
  const { data, error } = await supabaseClient.from("bookings").select("*");
  if (!error && Array.isArray(data)) {
    dbBadge.textContent = currentLang === "ar" ? "متصل" : "Bağlı";
    dbBadge.classList.add("connected");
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
  if (supabaseClient) {
    await supabaseClient.from("bookings").delete().eq("id", bookingId);
  }
  renderBookings();
  renderFlights();
  showToast(currentLang === "ar" ? "تم إلغاء الحجز وتحرير المقعد" : "Rezervasyon iptal edildi");
};

function getConfirmedAuthUser(user) {
  if (!user?.email || !(user.email_confirmed_at || user.confirmed_at)) return null;
  const fullName = user.user_metadata?.full_name;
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
  setAuthMode("login");
  document.getElementById("authModal").classList.remove("hidden");
  showAuthMessage("authSignInRequired", "warning");
  document.getElementById("authEmail").focus();
}

function applyAuthSession(session) {
  const confirmedUser = getConfirmedAuthUser(session?.user);
  currentUser = confirmedUser;
  updateAuthUI();
}

async function initializeSupabaseAuth() {
  if (!supabaseClient) return;
  supabaseClient.auth.onAuthStateChange((_event, session) => applyAuthSession(session));
  const { data, error } = await supabaseClient.auth.getSession();
  if (error) {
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
  document.getElementById("authSubmit").textContent =
    I18N[currentLang][isSignup ? "authCreateAccount" : "authSubmit"];
}

function renderAuthMessage() {
  const message = document.getElementById("authMessage");
  if (!authMessageKey) {
    message.className = "auth-message hidden";
    message.textContent = "";
    return;
  }
  message.className = `auth-message ${authMessageType}`;
  message.textContent = I18N[currentLang][authMessageKey];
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
  if (!document.getElementById("confirmBookingForm").reportValidity()) return;
  if (!activeFlight || !selectedSeat) {
    showToast(currentLang === "ar" ? "يرجى اختيار مقعد أولاً" : "Lütfen bir koltuk seçin");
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
    passengerName: document.getElementById("passengerName").value.trim(),
    passport: document.getElementById("passengerPassport").value.trim(),
    userEmail: currentUser?.email || "guest@sabawings.local"
  };

  bookings.push(record);
  await persistBookings();
  document.getElementById("bookingModal").classList.add("hidden");
  renderBookings();
  renderFlights();
  showToast(currentLang === "ar" ? `تم تأكيد حجز المقعد ${selectedSeat}` : `${selectedSeat} koltuğu onaylandı`);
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
});

document.getElementById("destCountrySelect").addEventListener("change", () => {
  updateCityOptions("destCountrySelect", "destSelect");
});

document.getElementById("closeBookingModal").addEventListener("click", () => {
  document.getElementById("bookingModal").classList.add("hidden");
});

document.getElementById("authBtn").addEventListener("click", async () => {
  if (currentUser?.isConfirmed) {
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) {
        console.error("Supabase sign-out error:", error.message);
        showToast(currentLang === "ar" ? "تعذر تسجيل الخروج" : "Çıkış yapılamadı");
        return;
      }
      currentUser = null;
      updateAuthUI();
      showToast(currentLang === "ar" ? "تم تسجيل الخروج" : "Çıkış yapıldı");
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
  document.getElementById("authModal").classList.add("hidden");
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
      options: { redirectTo: window.location.origin }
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
  if (!supabaseClient) {
    showAuthMessage("authUnavailable", "warning");
    return;
  }

  const fullName = document.getElementById("authFullName").value.trim();
  const email = document.getElementById("authEmail").value.trim();
  const password = document.getElementById("authPassword").value;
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
    document.getElementById("authModal").classList.add("hidden");
    clearAuthMessage();
    updateAuthUI();
    showToast(currentLang === "ar" ? `مرحباً ${email}` : `Hoş geldiniz ${email}`);
  } catch (error) {
    console.error("Supabase authentication request failed:", error);
    showAuthMessage("authNetworkError");
  } finally {
    submitButton.disabled = false;
  }
});

function updateAuthUI() {
  const btn = document.getElementById("authBtn");
  btn.textContent = isBookingAuthorized() ? I18N[currentLang].logoutBtn : I18N[currentLang].loginBtn;
}

function setGuideMessageVisibility(isVisible) {
  const message = document.getElementById("guideMessage");
  const characterButton = document.getElementById("guideCharacterButton");
  const closeButton = document.getElementById("guideMessageClose");
  message.hidden = !isVisible;
  characterButton.setAttribute("aria-expanded", String(isVisible));
  characterButton.setAttribute("aria-label", I18N[currentLang].guideToggle);
  closeButton.setAttribute("aria-label", I18N[currentLang].guideClose);
  closeButton.title = I18N[currentLang].guideClose;
}

document.getElementById("guideCharacterButton").addEventListener("click", () => {
  setGuideMessageVisibility(document.getElementById("guideMessage").hidden);
});

document.getElementById("guideMessageClose").addEventListener("click", () => {
  setGuideMessageVisibility(false);
});

document.getElementById("langToggle").addEventListener("click", () => {
  currentLang = currentLang === "ar" ? "tr" : "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (I18N[currentLang][key]) el.textContent = I18N[currentLang][key];
  });
  setGuideMessageVisibility(!document.getElementById("guideMessage").hidden);
  renderAuthMode();
  renderAuthMessage();
  refreshCityOptions();
  updateAuthUI();
  renderFlights();
  renderHeritage();
  renderCityDetails();
  renderBookings();
});

// مشهد Three.js ثلاثي الأبعاد للكرة الأرضية ومسار الطيران
function initGlobe3D() {
  const container = document.getElementById("globeCanvas");
  if (!container || !window.THREE) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.z = 2.6;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const globeGeo = new THREE.SphereGeometry(1, 32, 32);
  const globeMat = new THREE.MeshStandardMaterial({
    color: 0x0f3b5e,
    wireframe: true,
    transparent: true,
    opacity: 0.45
  });
  const globe = new THREE.Mesh(globeGeo, globeMat);
  scene.add(globe);

  const coreGeo = new THREE.SphereGeometry(0.97, 32, 32);
  const coreMat = new THREE.MeshStandardMaterial({ color: 0x091a2e, roughness: 0.7 });
  const core = new THREE.Mesh(coreGeo, coreMat);
  scene.add(core);

  // قوس يمثل المسار بين تركيا واليمن
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0.42, 0.72, 0.55),
    new THREE.Vector3(0.55, 0.55, 0.85),
    new THREE.Vector3(0.58, 0.25, 0.77)
  );
  const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.014, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  const routeArc = new THREE.Mesh(tubeGeo, tubeMat);
  globe.add(routeArc);

  // مجسم طائرة صغير يتحرك على المسار
  const plane = new THREE.Mesh(
    new THREE.ConeGeometry(0.035, 0.09, 8),
    new THREE.MeshBasicMaterial({ color: 0x14b8a6 })
  );
  globe.add(plane);

  const light = new THREE.DirectionalLight(0xffffff, 1.4);
  light.position.set(3, 4, 5);
  scene.add(light);
  scene.add(new THREE.AmbientLight(0x88aadd, 0.7));

  let isDragging = false;
  let prevX = 0, prevY = 0;

  container.addEventListener("pointerdown", (e) => {
    isDragging = true;
    prevX = e.clientX;
    prevY = e.clientY;
  });
  window.addEventListener("pointerup", () => (isDragging = false));
  window.addEventListener("pointermove", (e) => {
    if (!isDragging) return;
    globe.rotation.y += (e.clientX - prevX) * 0.008;
    globe.rotation.x += (e.clientY - prevY) * 0.008;
    prevX = e.clientX;
    prevY = e.clientY;
  });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    if (!isDragging) globe.rotation.y += 0.003;
    t = (t + 0.004) % 1;
    const pos = curve.getPointAt(t);
    plane.position.copy(pos);
    renderer.render(scene, camera);
  }
  animate();
}

document.getElementById("dateInput").valueAsDate = new Date(Date.now() + 86400000 * 7);
refreshCityOptions();
renderAuthMode();
updateAuthUI();
renderFlights();
renderHeritage();
renderBookings();
initGlobe3D();
void initializeSupabaseAuth();
loadBookingsFromSupabase();