# Bir Kafe Trabzon – Dijital Menü Web Sitesi

- **Canlı Site Adresi:** https://kafe-dijital-menu.vercel.app/
- **GitHub Deposu:** https://github.com/birfatma/kafe-dijital-menu
- **Ders:** CEN303 Web Mobil Programlama – Final Projesi

---

## 1. Sitenin Amacı

**Bir Kafe Trabzon**, herhangi bir CSS/JS çerçevesi (framework) veya harici kütüphane kullanmadan yalnızca saf **HTML5, CSS3 ve JavaScript** ile geliştirilmiş, mobil öncelikli (mobile-first), duyarlı ve etkileşimli bir kafe dijital menü web sitesidir.

Misafirler telefonlarından veya bilgisayarlarından kafenin açık/kapalı durumunu görebilir, 30 ürünlük menüyü ayrı kategori sekmeleri altında inceleyebilir, canlı arama/sıralama/vegan filtresi uygulayabilir, ürün detaylarını açabilir, favorilerini ve masa sipariş listesini tarayıcıda saklayabilir ve doğrulamalı form üzerinden masa rezervasyonu veya mesaj gönderebilir.

---

## 2. Sayfaların Kısa Açıklaması

- **`index.html` (Ana Sayfa):** Trabzon Bordo–Mavi kimliğini yansıtan karşılama (hero) alanı, gün ve saate göre güncellenen canlı *Açık/Kapalı* durum rozeti, istatistik şeridi, `menu.html` sekmelerine doğrudan yönlendiren 4 hızlı kategori kısayolu, `data.json` üzerinden dinamik yüklenen *Şefin Seçtikleri* ürünleri, *Neden Bir Kafe?* kartları, *Hikâyemiz* ve *Çalışma Saatleri* bölümleri.
- **`menu.html` (Dijital Menü):** 30 ürünün **Sıcak İçecekler (8)**, **Soğuk İçecekler (8)**, **Tatlılar (7)**, **Atıştırmalıklar (7)** ve **Favorilerim** sekmeleri altında ayrı ayrı görüntülendiği etkileşimli menü sayfası. Canlı arama, fiyat/isim sıralaması, *Sadece Vegan* filtresi, porsiyon/alerjen bilgisi içeren **Ürün Detay Modalı** ve tüm sayfalardan erişilebilen **Masa Sipariş Listesi (Sepet)** içerir.
- **`iletisim.html` (İletişim & Rezervasyon):** Trabzon (Ortahisar) iletişim bilgileri, canlı çalışma durumu, talep türü (`select`), geçmiş tarihe izin vermeyen tarih seçici (`date`), canlı karakter sayacı ve alan bazlı doğrulamaya sahip rezervasyon/mesaj formu ile açılır-kapanır **Sıkça Sorulan Sorular (Accordion)** bölümü.

---

## 3. Teknik Gereksinimlerin Karşılandığı Dosya ve Satırlar

| Katman | Gereksinim | Dosya ve Satır |
| :--- | :--- | :--- |
| **HTML** | En az 3 ayrı sayfa ve ortak gezinme menüsü | `index.html` (19–53), `menu.html` (19–53), `iletisim.html` (19–53) |
| **HTML** | Anlamsal etiketler (`header`, `nav`, `main`, `section`, `article`, `footer`) | `index.html` (19, 25, 55, 57, 145, 191), `iletisim.html` (19, 25, 55, 65, 68, 206) |
| **HTML** | `meta viewport` etiketi | `index.html` (5), `menu.html` (5), `iletisim.html` (5) |
| **HTML** | Doğrulama nitelikli form (`required`, `type="email"`, `minlength`, `min`/`max`) | `iletisim.html` (85–162; `minlength="3"` 102. satır, `type="email"` 112. satır, `minlength="10"` 152. satır) |
| **HTML** | Görsellerde anlamlı `alt` metni | `data.json` (her üründe `alt` alanı), `js/ortak.js` (496. satır), `js/menu.js` (87. satır) |
| **CSS** | Tek harici stil dosyası | `css/style.css` (tüm sayfalarda `<head>` içinde 12. satır) |
| **CSS** | CSS değişkenleri (`:root`) ve karanlık mod | `css/style.css` (`:root` 7–26. satır, `body.karanlik-mod` 29–78. satır) |
| **CSS** | Flexbox kullanımı | `css/style.css` (`.header-icerik` 190. satır, `.nav-listesi` 295. satır, `.urun-alt-satir` 892. satır) |
| **CSS** | CSS Grid kullanımı | `css/style.css` (`.istatistik-seridi` 439. satır, `.ozellik-grid` 548. satır, `.menu-grid` 792. satır) |
| **CSS** | En az 2 kırılma noktalı medya sorgusu (telefon → tablet → masaüstü) | `css/style.css` (`@media (min-width: 768px)` 1451. satır, `@media (min-width: 1024px)` 1507. satır, `prefers-reduced-motion` 1532. satır) |
| **CSS** | Mobilde açılıp kapanan menü | `css/style.css` (`.ana-nav` / `.ana-nav.acik` 282–293. satır) & `js/ortak.js` (87–107. satır) |
| **CSS** | Geçiş (`transition`) ve animasyon (`@keyframes`) | `css/style.css` (`@keyframes kartGiris` 1419, `menuAcilis` 1430, `fadeIn` 1441. satır) |
| **CSS** | `:hover` ve `:focus` durumları | `css/style.css` (`.atla-link:focus` 164, `a:focus`/`button:focus`/`input:focus` 169–176, `:hover` kuralları 213, 310, 342, 810. satırlar) |
| **JS: DOM & Olaylar** | Modüler harici `.js` dosyaları (satır içi `onclick` yok) | `js/ortak.js`, `js/anasayfa.js`, `js/menu.js`, `js/iletisim.js` (`defer` ile bağlandı; HTML dosyalarında satır içi olay yok) |
| **JS: DOM & Olaylar** | `addEventListener` ile 3+ farklı olay (`click`, `input`, `change`, `submit`, `keydown`, `scroll`) | `js/ortak.js` (`click` 75, `keydown` 101, `scroll` 160), `js/menu.js` (`input` 326, `change` 334 & 342), `js/iletisim.js` (`submit` 110) |
| **JS: DOM & Olaylar** | JSON verisinden `createElement` ile dinamik öğe oluşturma | `js/ortak.js` (`urunKartiOlustur` 484–603. satır, `sepetiCiz` 346–426. satır) |
| **JS: DOM & Olaylar** | Arama, kategori sekmesi, sıralama ve vegan filtreleme | `js/menu.js` (`sekmeDurumunuGuncelle` 146–158, `menuyuFiltreleVeCiz` 172–251, `menuSayfasiBaslat` 301–365. satır) |
| **JS: DOM & Olaylar** | `classList` ile görünüm değiştirme (karanlık mod, mobil menü, aktif sekme, SSS) | `js/ortak.js` (65, 76, 96), `js/menu.js` (155), `js/iletisim.js` (214. satır) |
| **JS: Erişilebilirlik** | Modallarda odak kilitleme (*focus trap*), `Escape` ve açan öğeye dönüş | `js/ortak.js` (`modalAc` 191–212, `modalKapat` 214–233, `modalKlavyeYonetimiBaslat` 235–271. satır) |
| **JS: Veri** | `fetch` ve `async/await` ile `data.json` çekme + yükleniyor & hata durumu | `js/anasayfa.js` (`oneCikanlariYukle` 8–38. satır), `js/menu.js` (`menuVerisiniYukle` 253–299. satır) |
| **JS: Veri** | `localStorage` ile veri saklama (tema, favoriler, sepet, form taslağı) | `js/ortak.js` (`depodanOku`/`depoyaYaz` 22–37. satır; anahtarlar 10–13. satır) |
| **JS: Form** | `preventDefault` ile doğrulama, alan bazlı hata ve başarılı geri bildirim | `js/iletisim.js` (`iletisimFormuBaslat` 31–206. satır; `preventDefault` 111. satır) |
| **Güvenli Kodlama** | Kullanıcı girdisi yalnızca `textContent` ile yazılır (`innerHTML` yok, API anahtarı yok) | `js/iletisim.js` (186, 195. satırlar; proje genelinde `innerHTML` kullanımı **0**) |
| **Kod Yönetimi** | Düzenli klasör yapısı (`css/`, `js/`, `img/`) ve modüler dosyalar | Kök dizin (`index.html`, `menu.html`, `iletisim.html`, `data.json`), `css/style.css`, `js/` (`ortak.js`, `anasayfa.js`, `menu.js`, `iletisim.js`), `img/` |

---

## 4. Kullanılan Veri Kaynağı, Fontlar ve Açık Lisanslı Görseller

- **Veri Kaynağı:** Yerel [`data.json`](data.json) dosyası (30 ürün, 4 kategori; `fetch` + `async/await` ile yüklenir, API anahtarı gerektirmez).
- **Web Fontları:** Google Fonts – *Playfair Display* (başlıklar) ve *Plus Jakarta Sans* (gövde metni).
- **Görseller (Açık Lisanslı – Wikimedia Commons & Openverse / Flickr):** Tüm ürün fotoğrafları [Wikimedia Commons](https://commons.wikimedia.org) ve [Openverse](https://openverse.org) üzerinden açık lisanslarla (`CC0`, `CC BY`, `CC BY-SA`, `Public domain`) alınarak çevrimdışı/canlı uyumluluk için `img/` klasörüne kaydedilmiştir:

| Ürün | Dosya | Açık Kaynak Bağlantısı | Lisans |
| :--- | :--- | :--- | :--- |
| Caffè Latte | `img/latte.jpg` | [Wikimedia Commons – Two Hands Cafe latte art (Unsplash)](https://commons.wikimedia.org/wiki/File:Two_Hands_Cafe_latte_art_(Unsplash).jpg) | CC0 |
| Flat White | `img/flat-white.jpg` | [Wikimedia Commons – Flat white](https://commons.wikimedia.org/wiki/File:Flat_white.jpg) | CC BY 2.0 |
| Double Espresso | `img/espresso.jpg` | [Wikimedia Commons – CremaWithSwirls](https://commons.wikimedia.org/wiki/File:CremaWithSwirls.jpg) | CC BY-SA 4.0 |
| Türk Kahvesi | `img/turk-kahvesi.jpg` | [Wikimedia Commons – Turkish coffee in Istanbul](https://commons.wikimedia.org/wiki/File:Turkish_coffee_in_Istanbul.jpg) | CC BY-SA 3.0 |
| Cappuccino | `img/cappuccino.jpg` | [Wikimedia Commons – Latte art on cappuccino (Unsplash)](https://commons.wikimedia.org/wiki/File:Latte_art_on_cappuccino_(Unsplash).jpg) | CC0 |
| Matcha Latte | `img/matcha.jpg` | [Wikimedia Commons – Matcha tea latte](https://commons.wikimedia.org/wiki/File:Matcha_tea_latte_with_rosetta_latte_art.jpg) | CC BY-SA 4.0 |
| Caffè Mocha | `img/mocha.jpg` | [Wikimedia Commons – Mocha coffee](https://commons.wikimedia.org/wiki/File:Mocha_coffee.jpg) | CC BY-SA 2.0 |
| Chai Tea Latte | `img/chai-latte.jpg` | [Openverse / Flickr – Chai Tea Latte](https://www.flickr.com/photos/121707277@N03/14879598577) | CC BY 2.0 |
| Iced Caramel Latte | `img/iced-caramel-latte.jpg` | [Wikimedia Commons – Café Central Coffee](https://commons.wikimedia.org/wiki/File:Caf%C3%A9_Central_Coffee.jpg) | CC BY 2.0 |
| Cold Brew | `img/cold-brew.jpg` | [Wikimedia Commons – Iced Coffee (Unsplash)](https://commons.wikimedia.org/wiki/File:Iced_Coffee_(Unsplash).jpg) | CC0 |
| Limonata | `img/limonata.jpg` | [Openverse / Flickr – Fresh lemonade](https://www.flickr.com/photos/48932459@N04/4992031921) | CC BY-SA 2.0 |
| Iced Matcha Latte | `img/iced-matcha.jpg` | [Wikimedia Commons – Green tea latte 2](https://commons.wikimedia.org/wiki/File:Green_tea_latte_2.jpg) | CC BY-SA 4.0 |
| Hibiskus Çayı | `img/hibiskus.jpg` | [Wikimedia Commons – Sparkling Hibiscus Iced Tea](https://commons.wikimedia.org/wiki/File:Sparkling_Hibiscus_Iced_Tea_with_Raspberry_%26_Tarragon_-_GAIL%27s_2025-07-14.jpg) | CC0 |
| Iced Americano | `img/iced-americano.jpg` | [Wikimedia Commons – Iced americano](https://commons.wikimedia.org/wiki/File:Iced_americano.jpg) | CC BY 2.0 |
| Affogato | `img/affogato.jpg` | [Wikimedia Commons – Affogato (Spring Cafe)](https://commons.wikimedia.org/wiki/File:Affogato_-_Spring_Cafe_2026-11-16.jpg) | CC0 |
| Meyveli Smoothie | `img/smoothie.jpg` | [Wikimedia Commons – Strawberry and lemon smoothie](https://commons.wikimedia.org/wiki/File:Strawberry_and_lemon_smoothie_(14430283996).jpg) | CC BY 2.0 |
| Cheesecake | `img/cheesecake.jpg` | [Wikimedia Commons – Cheesecake with strawberry sauce](https://commons.wikimedia.org/wiki/File:Mondays_at_Il_Forno_-_Cheesecake_with_strawberry_sauce.jpg) | CC BY 2.0 |
| Tiramisu | `img/tiramisu.jpg` | [Wikimedia Commons – Tiramisu dessert](https://commons.wikimedia.org/wiki/File:Tiramisu_dessert.jpg) | CC BY-SA 4.0 |
| Brownie | `img/brownie.jpg` | [Wikimedia Commons – Chocolatebrownie](https://commons.wikimedia.org/wiki/File:Chocolatebrownie.JPG) | CC BY-SA 3.0 |
| Havuçlu Kek | `img/havuclu-kek.jpg` | [Openverse / Flickr – Carrot Cake](https://www.flickr.com/photos/11121785@N00/110294233) | CC BY 2.0 |
| Waffle | `img/waffle.jpg` | [Wikimedia Commons – Berries on heart waffles (Unsplash)](https://commons.wikimedia.org/wiki/File:Berries_on_heart_waffles_(Unsplash).jpg) | CC0 |
| Makaron | `img/makaron.jpg` | [Wikimedia Commons – Colorful Macarons (Unsplash)](https://commons.wikimedia.org/wiki/File:Colorful_Macarons_(Unsplash).jpg) | CC0 |
| Elmalı Tart | `img/elmali-tart.jpg` | [Wikimedia Commons – Apple pie](https://commons.wikimedia.org/wiki/File:Apple_pie.jpg) | CC BY-SA 2.0 |
| Kruvasan | `img/croissant.jpg` | [Openverse / Flickr – Butter Croissants](https://www.flickr.com/photos/38142119@N00/28777473581) | CC BY 2.0 |
| Avokado Tost | `img/avokado-tost.jpg` | [Wikimedia Commons – Avocado toast](https://commons.wikimedia.org/wiki/File:Avocado_toast_with_lemon,_smoked_paprika,_and_sesame_seeds.jpg) | CC BY-SA 4.0 |
| Kulüp Sandviç | `img/sandvic.jpg` | [Openverse / Flickr – Chicken and avocado club sandwich](https://www.flickr.com/photos/34948727@N00/6064066039) | CC BY 2.0 |
| Muffin | `img/muffin.jpg` | [Wikimedia Commons – Blueberry muffin](https://commons.wikimedia.org/wiki/File:2021-03-23_14_10_03_Blueberry_muffin_from_Costco_in_the_Dulles_section_of_Sterling,_Loudoun_County,_Virginia.jpg) | CC BY-SA 4.0 |
| Cookie | `img/cookie.jpg` | [Openverse / Flickr – Milk and chocolate chip cookies](https://www.flickr.com/photos/65798313@N06/6858180551) | CC0 |
| Simit | `img/simit.jpg` | [Wikimedia Commons – Turkish tea and simit](https://commons.wikimedia.org/wiki/File:Turkish_tea_and_simit.jpg) | CC BY 4.0 |
| Panini | `img/panini.jpg` | [Wikimedia Commons – Moroccan Chicken panini](https://commons.wikimedia.org/wiki/File:Moroccan_Chicken_panini_(4477824766).jpg) | CC BY 2.0 |

---

## 5. Yerelde Çalıştırma

`fetch("data.json")` çağrısı tarayıcı güvenlik politikası (CORS) nedeniyle `file://` protokolünde engellenebilir. Projeyi yerelde test etmek için:

1. Proje klasörünü **VS Code** ile açın.
2. **Live Server** eklentisini kurup `index.html` dosyasına sağ tıklayın → **Open with Live Server** seçin.

---

## 6. Ekran Görüntüleri

### Ana Sayfa
![Ana Sayfa Masaüstü](img/ekran-goruntuleri/anasayfa-masaustu.png)
![Ana Sayfa Mobil](img/ekran-goruntuleri/anasayfa-mobil.png)

### Dijital Menü
![Dijital Menü Masaüstü](img/ekran-goruntuleri/menu-masaustu.png)
![Dijital Menü Mobil](img/ekran-goruntuleri/menu-mobil.png)

### İletişim & Rezervasyon
![İletişim Masaüstü](img/ekran-goruntuleri/iletisim-masaustu.png)
![İletişim Mobil](img/ekran-goruntuleri/iletisim-mobil.png)

---

## 7. Yapay Zekâ Kullanım Beyanı

Bu proje, CEN303 ders kurallarına uygun olarak **Google Antigravity** yapay zekâ asistanı ile **karşılıklı iş birliği ve öğrenme süreci** içinde geliştirilmiştir. Yapay zekâ tek başına projeyi üretmemiş; adım adım rehberlik ederek, kod mantığını açıklayarak ve öğrencinin yönlendirmeleri doğrultusunda birlikte geliştirme yapılmıştır.

### Öğrenci Tarafından Yapılanlar ve Ortak Çalışma Süreci
- **Konsept, Mimari ve Başlangıç Kurulumu:** Kafe konseptinin (*Bir Kafe Trabzon*), Bordo–Mavi renk temasının belirlenmesi ve `css/`, `js/`, `img/`, `index.html`, `menu.html`, `iletisim.html`, `data.json` klasör/dosya yapısının kurulması.
- **İçerik ve Tasarım Kararları:** Menünün 30 ürüne çıkarılması, kategorilerin alt alta yığılmak yerine ayrı sekmelere ayrılması, ürün adlarının ve açıklamalarının klasik kafe menüsü diline sadeleştirilmesi, fotoğraf alanlarının büyütülmesi ve fiyatların güncel Türkiye kafe piyasasına göre düzenlenmesi.
- **Görsel Seçimi, Denetim ve Yayın:** Açık lisanslı (Wikimedia Commons & Openverse) görsellerin kalitesinin tek tek kontrol edilip beğenilmeyenlerin değiştirilmesi, VS Code Live Server ile mobil/masaüstü testlerinin yapılması ve GitHub deposu/GitHub Pages yayınının yönetilmesi.

### Yapay Zekâ Desteği ve Rehberliği Alınan Kısımlar
- **HTML, CSS ve JavaScript Öğretimi & Kodlama:** Semantik HTML5 iskeleti, Bordo–Mavi `:root` değişkenleri, Flexbox/CSS Grid yerleşimleri, medya sorguları, `fetch`/`async-await` veri çekme, `createElement` + `textContent` ile güvenli DOM üretimi, `localStorage` ve `preventDefault` form doğrulaması konularında adım adım anlatım, kod örneği üretimi ve birlikte hata ayıklama.
- **Veri ve Dokümantasyon:** 30 ürünlük `data.json` yapısının düzenlenmesi, açık lisanslı fotoğraf kaynaklarının bulunup lisans bağlantılarının `README.md` tablosuna işlenmesi.
