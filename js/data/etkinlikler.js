// etkinlikler.js — Etkinlikler sayfasının içerikleri. Yeni etkinlik eklemek için bu
// listeye yeni bir kayıt eklemek yeterli; oynatıcı (js/etkinlik.js) kaydı okuyup kurar.
//
//  tur      : 'cark' (çarkıfelek + iki resimli şık)
//  resimler : resim kümesi (Kodro'daki adı): kart(ad) ve simge(ad) işlevleri
//  sorular  : { soru, simge, dogru: [yazı, resim], yanlis: [yazı, resim], bilgi }
//  hayal    : doğru cevabı olmayan son soru; öğrenci sahneyi kurup hikâyesini anlatır
//  bitis    : bitince tanıtılan karakterler
window.Kodro = window.Kodro || {};
Kodro.etkinlikler = {
  ayilar: {
    ad: 'Ayıları Tanıyalım',
    tur: 'cark',
    grup: 'Okul Öncesi',
    konu: 'Hayvanlar',
    tanit: 'Çarkı çevir, ayıların dünyasını keşfet!',
    resimler: 'AyiResim',
    sorular: [
      { simge: 'pati', soru: 'Kaç çeşit ayı vardır?', dogru: ['8 tane', 'sekiz'], yanlis: ['3 tane', 'uc'], bilgi: 'Dünyada 8 çeşit ayı vardır!' },
      { simge: 'ev', soru: 'Ayılar nerede yaşar?', dogru: ['Gür ormanlarda, dağlarda', 'orman'], yanlis: ['Denizlerde', 'deniz'], bilgi: 'Ayılar gür ormanlarda ve dağlarda yaşar.' },
      { simge: 'tabak', soru: 'Ayılar ne yer?', dogru: ['Meyve, bal, ot, balık', 'ayiYemek'], yanlis: ['Kuş', 'kus'], bilgi: 'Ayılar meyve, bal, ot ve balık yer.' },
      { simge: 'tembel', soru: 'Tembel ayılar neden tembel ismini almıştır?', dogru: ['Uzun tırnakları ve tüyleriyle ağaçlarda asılı durabildikleri için', 'asili'], yanlis: ['Kolları uzun olduğu için', 'uzunKol'], bilgi: 'Uzun tırnakları ve tüyleriyle ağaçlarda asılı durabilirler.' },
      { simge: 'hilal', soru: 'Boynunda sarı turuncu lekesi olan ayı hangisidir?', dogru: ['Güneş ayısı', 'gunesAyi'], yanlis: ['Kara Asya ayısı', 'asyaAyi'], bilgi: 'Güneş ayısının boynunda sarı turuncu bir leke vardır.' },
      { simge: 'cetvel', soru: 'Ayı ailesinin en küçük üyesi hangisidir?', dogru: ['Güneş ayısı', 'kucuk'], yanlis: ['Kutup ayısı', 'buyuk'], bilgi: 'Ayı ailesinin en küçüğü güneş ayısıdır.' },
      { simge: 'yavru', soru: 'Tembel ayılar yavrularını nasıl taşırlar?', dogru: ['Sırtlarında', 'sirtta'], yanlis: ['Kucaklarında', 'kucakta'], bilgi: 'Tembel ayılar yavrularını sırtlarında taşır.' },
      { simge: 'panda', soru: 'Pandalar ne yer?', dogru: ['Bambu', 'bambu'], yanlis: ['Balık', 'balik'], bilgi: 'Pandalar bambu yer.' },
      { simge: 'ay', soru: 'Ayılar kış uykusuna nerede yatarlar?', dogru: ['Mağaralarda', 'magara'], yanlis: ['Ağaç üzerinde', 'agacta'], bilgi: 'Ayılar kış uykusuna mağaralarda yatar. İyi uykular!' },
      { simge: 'kalkan', soru: 'Ayılar kendilerini nasıl savunurlar?', dogru: ['Yüksek bir ağaca çıkıp ses çıkararak', 'agacaCik'], yanlis: ['Yiyeceğini paylaşarak', 'paylas'], bilgi: 'Ayılar yüksek bir ağaca çıkar ve ses çıkarır.' },
      { simge: 'pusula', soru: 'Kutup ayısı nerede yaşar?', dogru: ['Kutuplarda', 'kutuplar'], yanlis: ['Ekvatorda', 'ekvator'], bilgi: 'Kutup ayısı buzlarla kaplı kutuplarda yaşar.' },
      { simge: 'kutup', soru: 'Kutup ayıları neyle beslenir?', dogru: ['Balık ve fok balığı', 'balikFok'], yanlis: ['Köpek balığı', 'kopekbaligi'], bilgi: 'Kutup ayıları balık ve fok balığı ile beslenir.' },
      { simge: 'dunya', soru: 'Güney Amerika’da yaşayan tek ayı türü hangisidir?', dogru: ['Gözlüklü ayı', 'gozlukluAyi'], yanlis: ['Tembel ayı', 'tembelAyi'], bilgi: 'Güney Amerika’da gözlüklü ayı yaşar.' },
      { simge: 'bal', soru: 'Bal ayısının diğer ismi nedir?', dogru: ['Güneş ayısı', 'balAyisi'], yanlis: ['Asya ayısı', 'asyaAyi'], bilgi: 'Bal ayısının diğer ismi güneş ayısıdır.' },
      { simge: 'yildiz', soru: 'Ayıların en önemli özellikleri nelerdir?', dogru: ['Keskin koku alması ve harika tırmanması', 'kokluTirman'], yanlis: ['Yürümesi', 'yuruyen'], bilgi: 'Ayılar çok iyi koku alır ve harika tırmanır.' },
    ],
    hayal: {
      simge: 'hayal',
      soru: 'Kutup ayıları kutuplarda değil de ormanda yaşasaydı ne olurdu?',
      yonerge: 'Resimleri ormana koy, hayalini anlat!',
      ipuclari: [['Hava nasıl olurdu?', 'gunes'], ['Ne yerdi?', 'bal'], ['Kiminle arkadaş olurdu?', 'arkadas'], ['Nasıl serinlerdi?', 'havuz']],
      kutlama: 'Harika bir hayal! Hepimiz seni alkışlıyoruz!',
    },
    bitis: { baslik: 'Ayı ailesiyle tanıştın!', alt: 'Bir ayıya dokun, adını öğren.', turler: ['boz', 'kutup', 'panda', 'gunes', 'asya', 'amerika', 'gozluklu', 'tembel'] },
  },
  penguenler: {
    ad: 'Penguenleri Tanıyalım',
    tur: 'cark',
    grup: 'Okul Öncesi',
    konu: 'Hayvanlar',
    tanit: 'Çarkı çevir, buzların sevimli dostlarını keşfet!',
    resimler: 'PenguenResim',
    sorular: [
      { simge: 'sure', soru: 'Penguenler karada mı daha hızlı hareket eder, suda mı?', dogru: ['Suda', 'suda'], yanlis: ['Karada', 'karada'], bilgi: 'Penguenler suda çok hızlı yüzer!' },
      { simge: 'penguen', soru: 'Penguenlerin kanatları vardır ama denizde de yüzerler. Sence penguenler kuş mu, balık mı?', dogru: ['Kuş', 'kus'], yanlis: ['Balık', 'balik'], bilgi: 'Penguenler yüzebilen kuşlardır.' },
      { simge: 'tabak', soru: 'Penguenler ne ile beslenir?', dogru: ['Balıklarla', 'baliklarla'], yanlis: ['Yeşil yapraklarla', 'yaprakla'], bilgi: 'Penguenler balıklarla beslenir.' },
      { simge: 'palet', soru: 'Penguenlerin tüyleri ne renktir?', dogru: ['Siyah beyaz', 'siyahBeyaz'], yanlis: ['Sarı pembe', 'sariPembe'], bilgi: 'Penguenlerin tüyleri siyah beyazdır.' },
      { simge: 'dunya', soru: 'Penguenler nerede yaşar?', dogru: ['Antarktika', 'antarktika'], yanlis: ['Kuzey Kutbu', 'kuzey'], bilgi: 'Penguenler dünyanın güneyinde, Antarktika’da yaşar.' },
      { simge: 'kanat', soru: 'Penguenler kanatlarını ne için kullanır?', dogru: ['Yüzebilmek için', 'yuzmek'], yanlis: ['Uçabilmek için', 'ucmak'], bilgi: 'Penguenler kanatlarıyla yüzer.' },
      { simge: 'kar', soru: 'Penguenler neden üşümezler?', dogru: ['Su geçirmez tüyleri ve yağlı vücutları olduğu için', 'tuyYag'], yanlis: ['Siyah beyaz kıyafetleri olduğu için', 'kiyafet'], bilgi: 'Su geçirmez tüyleri ve yağlı vücutları onları sıcak tutar.' },
      { simge: 'yumurta', soru: 'İmparator penguenlerin yumurtalarını kim ısıtır?', dogru: ['Baba penguen', 'baba'], yanlis: ['Anne penguen', 'anne'], bilgi: 'Yumurtayı baba penguen ayaklarının üstünde ısıtır.' },
      { simge: 'sayi', soru: 'Kaç farklı penguen türü vardır?', dogru: ['18', 'onsekiz'], yanlis: ['3', 'uc'], bilgi: 'Dünyada 18 farklı penguen türü vardır!' },
      { simge: 'cetvel', soru: 'En büyük penguenler hangileridir?', dogru: ['İmparator penguenler', 'imparator'], yanlis: ['Mavi penguenler', 'maviP'], bilgi: 'En büyük penguenler imparator penguenlerdir.' },
      { simge: 'buyutec', soru: 'Penguenler nerede yemek arar?', dogru: ['Denizde', 'denizde'], yanlis: ['Ormanda', 'ormanda'], bilgi: 'Penguenler yemeklerini denizde arar.' },
    ],
    bitis: { baslik: 'Penguen ailesiyle tanıştın!', alt: 'Bir penguene dokun, adını öğren.', turler: ['imparator', 'kral', 'adelie', 'gentoo', 'kaya', 'makaroni', 'mavi', 'afrika'] },
  },
};
