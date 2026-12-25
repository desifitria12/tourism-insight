/* ==================================================================
   config.js - KONFIGURASI (aman diedit)
   Semua daftar tetap: tahun, kelompok topik, 16 segmen minat (+ kata kunci), kawasan, dan nama negara.
   Dimuat sebelum dashboard.js dan metodologi.js.
   - menu       : daftar halaman (kunci, label menu, nama file) -> dipakai membuat menu di semua halaman
   - segmen[i]  : topik ke-i hasil BERTopic (en = label, id = terjemahan, kelompok = nomor kelompok, kata = kata kunci c-TF-IDF)
   - kawasan    : kunci => { nama, negara:[...] }; mencakup semua negara asal ulasan (kunci negara huruf kecil seperti pada data)
   - negaraKosong : negara pengganti untuk ulasan yang kolom negaranya kosong (NaN) = negara dengan data tersedikit
   - provinsi   : nama tampil provinsi bila berbeda dari kunci data (selain itu otomatis huruf kapital di awal kata)
   - negara     : nama Indonesia untuk dropdown "Per negara" (hanya negara dengan >= 1.000 ulasan yang muncul di dropdown)
   ================================================================== */
const APP = {
  "negaraKosong": "equatorial guinea",
  "menu": [
    {"kunci":"beranda","label":"Dashboard","file":"index.html"},
    {"kunci":"segmen","label":"Segmen Minat","file":"segmen-minat.html"},
    {"kunci":"asal","label":"Asal Wisatawan","file":"asal-wisatawan.html"},
    {"kunci":"tren","label":"Tren Waktu","file":"tren-waktu.html"},
    {"kunci":"loyalitas","label":"Loyalitas","file":"loyalitas.html"},
    {"kunci":"lengkap","label":"Data Lengkap","file":"data-lengkap.html"},
    {"kunci":"metodologi","label":"Metodologi","file":"metodologi.html"}
  ],
    "tahun": [
        2022,
        2023,
        2024,
        2025
    ],
    "kelompok": {
        "1": "Santai & Kesehatan",
        "2": "Petualangan & Alam",
        "3": "Budaya & Spiritual",
        "4": "Kuliner & Gaya Hidup"
    },
    "segmen": [
        {
            "en": "Relaxation Seeker",
            "id": "Pencari Relaksasi",
            "kelompok": 1,
            "kata": "lush, villas, spa, bathtub, laundry, marriott, beachfront, beach"
        },
        {
            "en": "Wellness Enthusiast",
            "id": "Penggemar Kesehatan & Kebugaran",
            "kelompok": 1,
            "kata": "massage, spa, salon, manicure, masseuse, aromatherapy, pedicure, yoga"
        },
        {
            "en": "Marine Adventure Seeker",
            "id": "Pencari Petualangan Laut",
            "kelompok": 2,
            "kata": "snorkeler, snorkel, snorkeling, scuba, divemaster, marine, diving, underwater, reef"
        },
        {
            "en": "Mountain Adventure Traveler",
            "id": "Pelancong Petualangan Gunung",
            "kelompok": 2,
            "kata": "hiking, trekking, hiker, climb, trail, climbing, summit, trek"
        },
        {
            "en": "Cultural Immersion Enthusiast",
            "id": "Penggemar Pendalaman Budaya",
            "kelompok": 3,
            "kata": "cultural, culture, traveller, language, personality, passion, traveler, professionalism, english"
        },
        {
            "en": "Foodie Explorer",
            "id": "Penjelajah Kuliner",
            "kelompok": 4,
            "kata": "cuisine, recipe, chili, flavour, seafood, culinary, flavor, appetizer, sushi"
        },
        {
            "en": "Consumerist Traveler",
            "id": "Pelancong Belanja",
            "kelompok": 4,
            "kata": "mall, shop, shopping, strategic, supermarket, downtown, store, checkout"
        },
        {
            "en": "Nature Lovers Explorer",
            "id": "Penjelajah Pecinta Alam",
            "kelompok": 2,
            "kata": "forest, plantation, monkey, jungle, coffee, bean, park, forrest"
        },
        {
            "en": "Culinary Delight Seeker",
            "id": "Pencari Kenikmatan Kuliner",
            "kelompok": 4,
            "kata": "breakfast, egg, cuisine, strategic, culinary, daily, bed, center, mall"
        },
        {
            "en": "Wildlife Conservationist",
            "id": "Pegiat Konservasi Satwa Liar",
            "kelompok": 2,
            "kata": "jungle, rainforest, wildlife, orangutan, orangutans, zoo, forest, fauna, habitat"
        },
        {
            "en": "Indigenous Culture Explorer",
            "id": "Penjelajah Budaya Adat",
            "kelompok": 3,
            "kata": "mayans, forest, culture, sudarsana, cultural, guyana, martha, country, petra"
        },
        {
            "en": "Spiritual Heritage Seeker",
            "id": "Pencari Warisan Spiritual",
            "kelompok": 3,
            "kata": "temple, borobudur, shrine, monastery, prambanan, unesco, statue, volcano, angkor"
        },
        {
            "en": "Cultural Performance Enthusiast",
            "id": "Penggemar Pertunjukan Budaya",
            "kelompok": 3,
            "kata": "uluwatu (dan variasi ejaannya), dance, temple, dancing, dancer, amphitheater, keck"
        },
        {
            "en": "Meat Connoisseur",
            "id": "Penikmat Daging",
            "kelompok": 4,
            "kata": "pork, steak, meat, steakhouse, beef, rib, bbq, brisket, grill"
        },
        {
            "en": "Art Appreciation Enthusiast",
            "id": "Penggemar Apresiasi Seni",
            "kelompok": 3,
            "kata": "artwork, museum, sculpture, statue, art, painter, painting, exhibition, monument"
        },
        {
            "en": "Social Drinking Enthusiast",
            "id": "Penggemar Minum Bersama",
            "kelompok": 4,
            "kata": "cocktail, tequila, liquor, whiskey, whisky, vodka, drunk, tonic, bartender"
        }
    ],
    "kawasan": {
        "asia-tenggara": {
            "nama": "Asia Tenggara",
            "negara": [
                "malaysia",
                "singapore",
                "timor-leste",
                "brunei",
                "thailand",
                "philippines",
                "vietnam",
                "cambodia",
                "myanmar",
                "laos"
            ]
        },
        "asia-timur": {
            "nama": "Asia Timur",
            "negara": [
                "japan",
                "china",
                "south korea",
                "taiwan",
                "mongolia",
                "north korea"
            ]
        },
        "asia-selatan-tengah": {
            "nama": "Asia Selatan & Tengah",
            "negara": [
                "india",
                "sri lanka",
                "maldives",
                "pakistan",
                "nepal",
                "bangladesh",
                "bhutan",
                "afghanistan",
                "kazakhstan",
                "uzbekistan",
                "kyrgyzstan",
                "turkmenistan",
                "tajikistan"
            ]
        },
        "timur-tengah": {
            "nama": "Timur Tengah",
            "negara": [
                "united arab emirates",
                "saudi arabia",
                "qatar",
                "oman",
                "israel",
                "kuwait",
                "bahrain",
                "jordan",
                "iran",
                "lebanon",
                "iraq",
                "yemen",
                "palestine",
                "syria",
                "turkey"
            ]
        },
        "eropa": {
            "nama": "Eropa",
            "negara": [
                "united kingdom",
                "germany",
                "france",
                "netherlands",
                "italy",
                "spain",
                "switzerland",
                "belgium",
                "russia",
                "denmark",
                "austria",
                "ireland",
                "portugal",
                "sweden",
                "norway",
                "poland",
                "romania",
                "greece",
                "hungary",
                "finland",
                "czech republic",
                "luxembourg",
                "croatia",
                "ukraine",
                "malta",
                "bulgaria",
                "slovenia",
                "cyprus",
                "lithuania",
                "latvia",
                "estonia",
                "slovakia",
                "serbia",
                "iceland",
                "belarus",
                "albania",
                "monaco",
                "andorra",
                "moldova",
                "montenegro",
                "north macedonia",
                "bosnia and herzegovina",
                "liechtenstein",
                "san marino",
                "armenia",
                "azerbaijan",
                "kosovo"
            ]
        },
        "amerika-utara": {
            "nama": "Amerika Utara",
            "negara": [
                "united states",
                "canada"
            ]
        },
        "amerika-tengah-selatan": {
            "nama": "Amerika Tengah & Selatan",
            "negara": [
                "brazil",
                "mexico",
                "argentina",
                "chile",
                "colombia",
                "peru",
                "costa rica",
                "ecuador",
                "panama",
                "dominican republic",
                "bahamas",
                "bolivia",
                "uruguay",
                "cuba",
                "jamaica",
                "guatemala",
                "barbados",
                "paraguay",
                "trinidad and tobago",
                "venezuela",
                "honduras",
                "nicaragua",
                "belize",
                "saint kitts and nevis",
                "antigua and barbuda",
                "saint lucia",
                "saint vincent and the grenadines",
                "el salvador",
                "grenada",
                "suriname"
            ]
        },
        "oseania": {
            "nama": "Oseania",
            "negara": [
                "australia",
                "new zealand",
                "papua new guinea",
                "fiji",
                "vanuatu",
                "solomon islands",
                "tonga",
                "palau",
                "samoa",
                "marshall islands",
                "nauru"
            ]
        },
        "afrika": {
            "nama": "Afrika",
            "negara": [
                "south africa",
                "egypt",
                "morocco",
                "tunisia",
                "kenya",
                "tanzania",
                "mauritius",
                "algeria",
                "rwanda",
                "nigeria",
                "ghana",
                "seychelles",
                "mozambique",
                "namibia",
                "zimbabwe",
                "zambia",
                "angola",
                "uganda",
                "ethiopia",
                "cape verde",
                "libya",
                "senegal",
                "ivory coast",
                "sierra leone",
                "democratic republic of the congo",
                "eswatini",
                "botswana",
                "malawi",
                "gambia",
                "mali",
                "madagascar",
                "cameroon",
                "sudan",
                "guinea",
                "benin",
                "liberia",
                "equatorial guinea",
                "sao tome and principe",
                "republic of the congo",
                "togo"
            ]
        }
    },
    "negara": {}, // nama negara memakai bahasa Inggris (dari data); isi {kunci: "nama"} di sini bila ingin mengganti nama tertentu
  "provinsi": {
    "jakarta": "DKI Jakarta", "yogyakarta": "DI Yogyakarta", "sumatra barat": "Sumatera Barat",
    "sumatra selatan": "Sumatera Selatan", "sumatra utara": "Sumatera Utara", "kepulauan riau": "Kepulauan Riau"
  }
};
