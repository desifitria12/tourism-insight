/* ==================================================================
   config.js - KONFIGURASI (aman diedit)
   Konstanta teks: nama segmen, pengelompokan, dan kelompok topik.
   Dimuat setelah data-ringkasan.js dan sebelum file lain.
   ================================================================== */

// S = nama 17 segmen minat hasil pemodelan topik (BERTopic).
// Indeks 0 = outlier (topik -1), indeks 1..16 = topik 0..15,
// sehingga nomor topik = indeks - 1. Dipakai di dropdown, tabel, dan kartu.
const S=["Outlier (-1)","Relaxation Seeker (Pencari Relaksasi)","Wellness Enthusiast (Penggemar Kesehatan & Kebugaran)","Marine Adventure Seeker (Pencari Petualangan Laut)","Mountain Adventure Traveler (Pelancong Petualangan Gunung)","Cultural Immersion Enthusiast (Penggemar Pendalaman Budaya)","Foodie Explorer (Penjelajah Kuliner)","Consumerist Traveler (Pelancong Belanja)","Nature Lovers Explorer (Penjelajah Pecinta Alam)","Culinary Delight Seeker (Pencari Kenikmatan Kuliner)","Wildlife Conservationist (Pegiat Konservasi Satwa Liar)","Indigenous Culture Explorer (Penjelajah Budaya Adat)","Spiritual Heritage Seeker (Pencari Warisan Spiritual)","Cultural Performance Enthusiast (Penggemar Pertunjukan Budaya)","Meat Connoisseur (Penikmat Daging)","Art Appreciation Enthusiast (Penggemar Apresiasi Seni)","Social Drinking Enthusiast (Penggemar Minum Bersama)"];
// G[i] = nomor kelompok topik untuk segmen ke-i
// (0 = tidak terklasifikasi, 1..4 = empat kelompok).
// TH[g] = nama kelompok ke-g. Contoh: G[1]=1 -> segmen 'Relaxation Seeker'
// masuk kelompok 'Santai & Kesehatan'.
const G=[0,1,1,2,2,3,4,4,2,4,2,3,3,3,4,3,4],TH=["Tidak terklasifikasi","Santai & Kesehatan","Petualangan & Alam","Budaya & Spiritual","Kuliner & Gaya Hidup"];
// KATA[i] = kata kunci teratas (skor c-TF-IDF) topik ke-(i-1) hasil BERTopic, dibaca dari grafik "Top Words per Topic".
// Indeks sama dengan S: 0 = outlier (tidak punya topik), 1..16 = topik 0..15. Dipakai di tabel hasil pemodelan topik (halaman Metodologi).
const KATA=["Ulasan yang tidak masuk klaster HDBSCAN (tidak punya topik)",
"lush, villas, spa, bathtub, laundry, marriott, beachfront, beach",
"massage, spa, salon, manicure, masseuse, aromatherapy, pedicure, yoga",
"snorkeler, snorkel, snorkeling, scuba, divemaster, marine, diving, underwater, reef",
"hiking, trekking, hiker, climb, trail, climbing, summit, trek",
"cultural, culture, traveller, language, personality, passion, traveler, professionalism, english",
"cuisine, recipe, chili, flavour, seafood, culinary, flavor, appetizer, sushi",
"mall, shop, shopping, strategic, supermarket, downtown, store, checkout",
"forest, plantation, monkey, jungle, coffee, bean, park, forrest",
"breakfast, egg, cuisine, strategic, culinary, daily, bed, center, mall",
"jungle, rainforest, wildlife, orangutan, orangutans, zoo, forest, fauna, habitat",
"mayans, forest, culture, sudarsana, cultural, guyana, martha, country, petra",
"temple, borobudur, shrine, monastery, prambanan, unesco, statue, volcano, angkor",
"uluwatu (dan variasi ejaannya), dance, temple, dancing, dancer, amphitheater, keck",
"pork, steak, meat, steakhouse, beef, rib, bbq, brisket, grill",
"artwork, museum, sculpture, statue, art, painter, painting, exhibition, monument",
"cocktail, tequila, liquor, whiskey, whisky, vodka, drunk, tonic, bartender"];
