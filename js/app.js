/* =========================================================
   Bir Kafe Trabzon - Harici JavaScript Dosyası (js/app.js)
   Tüm DOM üretimi createElement + textContent ile yapılır;
   satır içi olay veya güvensiz HTML ekleme kullanılmaz.
   ========================================================= */

"use strict";

// localStorage anahtarları
const TEMA_ANAHTARI = "birKafeTema";
const FAVORI_ANAHTARI = "birKafeFavoriler";
const SEPET_ANAHTARI = "birKafeSepet";
const FORM_TASLAK_ANAHTARI = "birKafeFormTaslak";

// Menü sayfası durum değişkenleri
let tumUrunler = [];
let aktifKategori = "Sıcak İçecekler";
let aramaMetni = "";
let aktifSiralama = "varsayilan";
let sadeceVegan = false;
let seciliModalUrun = null;
let bildirimZamanlayici = null;

/* =========================================================
   1. YARDIMCILAR (localStorage + Toast Bildirimi)
   ========================================================= */
function depodanOku(anahtar, varsayilanDeger) {
  try {
    const hamVeri = localStorage.getItem(anahtar);
    return hamVeri !== null ? JSON.parse(hamVeri) : varsayilanDeger;
  } catch (hata) {
    return varsayilanDeger;
  }
}

function depoyaYaz(anahtar, deger) {
  try {
    localStorage.setItem(anahtar, JSON.stringify(deger));
  } catch (hata) {
    // Depolama alanı dolu veya kısıtlıysa sessizce devam et
  }
}

function bildirimGoster(mesaj) {
  const toast = document.getElementById("toast-kutusu");
  if (!toast) {
    return;
  }

  toast.textContent = mesaj;
  toast.classList.add("gorunur");

  if (bildirimZamanlayici) {
    clearTimeout(bildirimZamanlayici);
  }
  bildirimZamanlayici = setTimeout(() => {
    toast.classList.remove("gorunur");
  }, 2400);
}

/* =========================================================
   2. KARANLIK MOD (classList + localStorage + click)
   ========================================================= */
function temaBaslat() {
  const temaButonu = document.getElementById("tema-butonu");
  const temaIkon = document.getElementById("tema-ikon");

  const kayitliTema = depodanOku(TEMA_ANAHTARI, "aydinlik");
  if (kayitliTema === "karanlik") {
    document.body.classList.add("karanlik-mod");
    if (temaIkon) {
      temaIkon.textContent = "☀️";
    }
  }

  if (!temaButonu) {
    return;
  }

  temaButonu.addEventListener("click", () => {
    const karanlikMi = document.body.classList.toggle("karanlik-mod");
    if (temaIkon) {
      temaIkon.textContent = karanlikMi ? "☀️" : "🌙";
    }
    depoyaYaz(TEMA_ANAHTARI, karanlikMi ? "karanlik" : "aydinlik");
  });
}

/* =========================================================
   3. MOBİL GEZİNME MENÜSÜ (classList + click & keydown)
   ========================================================= */
function mobilMenuBaslat() {
  const menuButonu = document.getElementById("menu-butonu");
  const anaNav = document.getElementById("ana-nav");

  if (!menuButonu || !anaNav) {
    return;
  }

  menuButonu.addEventListener("click", () => {
    const acikMi = anaNav.classList.toggle("acik");
    menuButonu.setAttribute("aria-expanded", String(acikMi));
  });

  document.addEventListener("keydown", (olay) => {
    if (olay.key === "Escape" && anaNav.classList.contains("acik")) {
      anaNav.classList.remove("acik");
      menuButonu.setAttribute("aria-expanded", "false");
      menuButonu.focus();
    }
  });
}

/* =========================================================
   4. CANLI ÇALIŞMA DURUMU ROZETİ & YUKARI ÇIK BUTONU
   ========================================================= */
function calismaDurumuGoster() {
  const rozet = document.getElementById("acik-durum-rozeti");
  if (!rozet) {
    return;
  }

  const simdi = new Date();
  const gun = simdi.getDay(); // 0: Pazar, 6: Cumartesi
  const dakika = simdi.getHours() * 60 + simdi.getMinutes();

  let acilis = 8 * 60;
  let acilisMetin = "08:00";
  let kapanis = 22 * 60 + 30;
  let kapanisMetin = "22:30";

  if (gun === 6) {
    acilis = 9 * 60;
    acilisMetin = "09:00";
    kapanis = 23 * 60 + 30;
    kapanisMetin = "23:30";
  } else if (gun === 0) {
    acilis = 9 * 60 + 30;
    acilisMetin = "09:30";
    kapanis = 22 * 60;
    kapanisMetin = "22:00";
  }

  const acikMi = dakika >= acilis && dakika < kapanis;
  rozet.classList.remove("acik", "kapali");

  if (acikMi) {
    rozet.classList.add("acik");
    rozet.textContent = `● Şu an açığız • Kapanış ${kapanisMetin}`;
  } else if (dakika < acilis) {
    rozet.classList.add("kapali");
    rozet.textContent = `● Şu an kapalıyız • Bugün ${acilisMetin}'de açılıyoruz`;
  } else {
    rozet.classList.add("kapali");
    rozet.textContent = "● Şu an kapalıyız • Yarın görüşmek üzere";
  }
}

function yukariCikBaslat() {
  const yukariButon = document.getElementById("yukari-cik-butonu");
  if (!yukariButon) {
    return;
  }

  window.addEventListener("scroll", () => {
    if (window.scrollY > 320) {
      yukariButon.classList.add("gorunur");
    } else {
      yukariButon.classList.remove("gorunur");
    }
  });

  yukariButon.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =========================================================
   5. MASA SİPARİŞ LİSTESİ / SEPET (localStorage + Modal)
   ========================================================= */
function sepetiGetir() {
  const liste = depodanOku(SEPET_ANAHTARI, []);
  return Array.isArray(liste) ? liste : [];
}

function sepetiKaydet(liste) {
  depoyaYaz(SEPET_ANAHTARI, liste);
  sepetSayaciniGuncelle();
  sepetiCiz();
}

function sepetSayaciniGuncelle() {
  const sayac = document.getElementById("sepet-sayac");
  if (!sayac) {
    return;
  }
  const toplamAdet = sepetiGetir().reduce((toplam, oge) => toplam + oge.adet, 0);
  sayac.textContent = String(toplamAdet);
}

function sepeteEkle(urun) {
  const sepet = sepetiGetir();
  const mevcut = sepet.find((oge) => oge.id === urun.id);

  if (mevcut) {
    mevcut.adet += 1;
  } else {
    sepet.push({
      id: urun.id,
      ad: urun.ad,
      fiyat: urun.fiyat,
      adet: 1
    });
  }

  sepetiKaydet(sepet);
  bildirimGoster(`${urun.ad} sipariş listesine eklendi.`);
}

function sepetAdetDegistir(urunId, fark) {
  const sepet = sepetiGetir();
  const sira = sepet.findIndex((oge) => oge.id === urunId);
  if (sira === -1) {
    return;
  }

  sepet[sira].adet += fark;
  if (sepet[sira].adet <= 0) {
    sepet.splice(sira, 1);
  }

  sepetiKaydet(sepet);
}

function sepetiCiz() {
  const icerik = document.getElementById("sepet-icerik");
  const toplamEl = document.getElementById("sepet-toplam");
  const ozetMesaj = document.getElementById("sepet-ozet-mesaj");

  if (!icerik || !toplamEl) {
    return;
  }

  const sepet = sepetiGetir();
  icerik.replaceChildren();
  if (ozetMesaj) {
    ozetMesaj.textContent = "";
  }

  if (sepet.length === 0) {
    const bosMesaj = document.createElement("p");
    bosMesaj.className = "sepet-bos";
    bosMesaj.textContent = "Sipariş listeniz boş. Menüden beğendiğiniz ürünleri ekleyebilirsiniz.";
    icerik.appendChild(bosMesaj);
    toplamEl.textContent = "0 ₺";
    return;
  }

  let genelToplam = 0;

  sepet.forEach((oge) => {
    const satirToplam = oge.fiyat * oge.adet;
    genelToplam += satirToplam;

    const satir = document.createElement("div");
    satir.className = "sepet-satir";

    const bilgi = document.createElement("div");
    bilgi.className = "sepet-urun-bilgi";

    const adEl = document.createElement("strong");
    adEl.textContent = oge.ad;

    const fiyatEl = document.createElement("span");
    fiyatEl.textContent = `${oge.fiyat} ₺ × ${oge.adet} = ${satirToplam} ₺`;

    bilgi.appendChild(adEl);
    bilgi.appendChild(fiyatEl);

    const kontrol = document.createElement("div");
    kontrol.className = "adet-kontrol";

    const azaltBtn = document.createElement("button");
    azaltBtn.type = "button";
    azaltBtn.className = "adet-buton";
    azaltBtn.textContent = "−";
    azaltBtn.setAttribute("aria-label", `${oge.ad} adedini azalt`);
    azaltBtn.addEventListener("click", () => sepetAdetDegistir(oge.id, -1));

    const adetEl = document.createElement("span");
    adetEl.className = "adet-sayi";
    adetEl.textContent = String(oge.adet);

    const artirBtn = document.createElement("button");
    artirBtn.type = "button";
    artirBtn.className = "adet-buton";
    artirBtn.textContent = "+";
    artirBtn.setAttribute("aria-label", `${oge.ad} adedini artır`);
    artirBtn.addEventListener("click", () => sepetAdetDegistir(oge.id, 1));

    kontrol.appendChild(azaltBtn);
    kontrol.appendChild(adetEl);
    kontrol.appendChild(artirBtn);

    satir.appendChild(bilgi);
    satir.appendChild(kontrol);
    icerik.appendChild(satir);
  });

  toplamEl.textContent = `${genelToplam} ₺`;
}

function modalAc(modalEl) {
  if (!modalEl) return;
  modalEl.hidden = false;
  document.body.classList.add("modal-acik");
}

function modalKapat(modalEl) {
  if (!modalEl) return;
  modalEl.hidden = true;
  const acikBaskaModal = document.querySelector(".modal-katman:not([hidden])");
  if (!acikBaskaModal) {
    document.body.classList.remove("modal-acik");
  }
}

function sepetModalBaslat() {
  const sepetButonu = document.getElementById("sepet-butonu");
  const sepetModal = document.getElementById("sepet-modal");
  const kapatButonu = document.getElementById("sepet-kapat");
  const temizleButonu = document.getElementById("sepet-temizle");
  const onaylaButonu = document.getElementById("sepet-onayla");
  const ozetMesaj = document.getElementById("sepet-ozet-mesaj");

  sepetSayaciniGuncelle();

  if (!sepetButonu || !sepetModal) {
    return;
  }

  sepetButonu.addEventListener("click", () => {
    sepetiCiz();
    modalAc(sepetModal);
  });

  if (kapatButonu) {
    kapatButonu.addEventListener("click", () => modalKapat(sepetModal));
  }

  sepetModal.addEventListener("click", (olay) => {
    if (olay.target === sepetModal) {
      modalKapat(sepetModal);
    }
  });

  if (temizleButonu) {
    temizleButonu.addEventListener("click", () => {
      if (sepetiGetir().length === 0) {
        return;
      }
      sepetiKaydet([]);
      bildirimGoster("Sipariş listesi temizlendi.");
    });
  }

  if (onaylaButonu && ozetMesaj) {
    onaylaButonu.addEventListener("click", () => {
      const sepet = sepetiGetir();
      if (sepet.length === 0) {
        ozetMesaj.textContent = "Özet oluşturmak için önce listeye ürün ekleyin.";
        return;
      }
      const toplamAdet = sepet.reduce((toplam, oge) => toplam + oge.adet, 0);
      const toplamTutar = sepet.reduce((toplam, oge) => toplam + oge.fiyat * oge.adet, 0);
      ozetMesaj.textContent = `Sipariş özetiniz hazır: ${toplamAdet} ürün, toplam ${toplamTutar} ₺. Bu ekranı garsonumuza gösterebilirsiniz.`;
    });
  }

  document.addEventListener("keydown", (olay) => {
    if (olay.key === "Escape" && !sepetModal.hidden) {
      modalKapat(sepetModal);
    }
  });
}

/* =========================================================
   6. FAVORİLER VE ÜRÜN KARTI OLUŞTURMA (createElement)
   ========================================================= */
function favorileriGetir() {
  const liste = depodanOku(FAVORI_ANAHTARI, []);
  return Array.isArray(liste) ? liste : [];
}

function favoriSayisiniGuncelle() {
  const sayac = document.getElementById("favori-sayisi");
  if (sayac) {
    sayac.textContent = String(favorileriGetir().length);
  }
}

function favoriDegistir(urun) {
  const favoriler = favorileriGetir();
  const sira = favoriler.indexOf(urun.id);
  let eklendiMi = false;

  if (sira === -1) {
    favoriler.push(urun.id);
    eklendiMi = true;
  } else {
    favoriler.splice(sira, 1);
  }

  depoyaYaz(FAVORI_ANAHTARI, favoriler);
  favoriSayisiniGuncelle();
  menuyuFiltreleVeCiz();

  if (seciliModalUrun && seciliModalUrun.id === urun.id) {
    modalFavoriDurumunuGuncelle(eklendiMi);
  }

  bildirimGoster(eklendiMi ? `${urun.ad} favorilere eklendi.` : `${urun.ad} favorilerden çıkarıldı.`);
}

function modalFavoriDurumunuGuncelle(favoriMi) {
  const modalFavBtn = document.getElementById("modal-favori-buton");
  if (!modalFavBtn) return;
  modalFavBtn.textContent = favoriMi ? "★ Favoride" : "☆ Favorile";
  modalFavBtn.setAttribute("aria-pressed", String(favoriMi));
}

function urunDetayAc(urun) {
  const modal = document.getElementById("urun-modal");
  if (!modal) return;

  seciliModalUrun = urun;
  const favoriMi = favorileriGetir().includes(urun.id);

  document.getElementById("modal-urun-kategori").textContent = urun.kategori;
  document.getElementById("modal-urun-baslik").textContent = urun.ad;
  document.getElementById("modal-urun-fiyat").textContent = `${urun.fiyat} ₺`;
  document.getElementById("modal-urun-aciklama").textContent = urun.aciklama;
  document.getElementById("modal-urun-porsiyon").textContent = urun.porsiyon || "Standart porsiyon";
  document.getElementById("modal-urun-alerjen").textContent = urun.alerjen || "Bilgi için baristamıza danışın";

  const gorselSarici = document.getElementById("modal-gorsel-sarici");
  const etiketEl = document.getElementById("modal-urun-etiket");
  if (gorselSarici) {
    const eskiGorsel = gorselSarici.querySelector("img");
    if (eskiGorsel) {
      eskiGorsel.remove();
    }
    const yeniGorsel = document.createElement("img");
    yeniGorsel.className = "modal-gorsel";
    yeniGorsel.src = urun.gorsel;
    yeniGorsel.alt = urun.alt;
    gorselSarici.insertBefore(yeniGorsel, etiketEl);
  }

  if (etiketEl) {
    etiketEl.textContent = urun.etiket || urun.kategori;
  }

  modalFavoriDurumunuGuncelle(favoriMi);
  modalAc(modal);
}

function urunDetayModalBaslat() {
  const modal = document.getElementById("urun-modal");
  const kapatBtn = document.getElementById("urun-modal-kapat");
  const sepeteBtn = document.getElementById("modal-sepete-ekle");
  const favBtn = document.getElementById("modal-favori-buton");

  if (!modal) return;

  if (kapatBtn) {
    kapatBtn.addEventListener("click", () => modalKapat(modal));
  }

  modal.addEventListener("click", (olay) => {
    if (olay.target === modal) {
      modalKapat(modal);
    }
  });

  if (sepeteBtn) {
    sepeteBtn.addEventListener("click", () => {
      if (seciliModalUrun) {
        sepeteEkle(seciliModalUrun);
      }
    });
  }

  if (favBtn) {
    favBtn.addEventListener("click", () => {
      if (seciliModalUrun) {
        favoriDegistir(seciliModalUrun);
      }
    });
  }

  document.addEventListener("keydown", (olay) => {
    if (olay.key === "Escape" && !modal.hidden) {
      modalKapat(modal);
    }
  });
}

function urunKartiOlustur(urun, favoriMi, onizlemeMi = false) {
  const kart = document.createElement("article");
  kart.className = "urun-karti";

  const gorselSarici = document.createElement("div");
  gorselSarici.className = "urun-gorsel-sarici";

  const gorsel = document.createElement("img");
  gorsel.className = "urun-gorsel";
  gorsel.src = urun.gorsel;
  gorsel.alt = urun.alt;
  gorsel.loading = "lazy";
  gorselSarici.appendChild(gorsel);

  if (urun.etiket) {
    const etiket = document.createElement("span");
    etiket.className = "urun-etiket";
    etiket.textContent = urun.etiket;
    gorselSarici.appendChild(etiket);
  }

  if (!onizlemeMi) {
    gorselSarici.addEventListener("click", () => urunDetayAc(urun));
  }

  const govde = document.createElement("div");
  govde.className = "urun-govde";

  const ustSatir = document.createElement("div");
  ustSatir.className = "urun-ust-satir";

  const kategori = document.createElement("span");
  kategori.className = "urun-kategori";
  kategori.textContent = urun.kategori;
  ustSatir.appendChild(kategori);

  if (urun.porsiyon) {
    const porsiyon = document.createElement("span");
    porsiyon.className = "urun-porsiyon";
    porsiyon.textContent = urun.porsiyon;
    ustSatir.appendChild(porsiyon);
  }

  const baslik = document.createElement("h3");
  baslik.className = "urun-baslik";
  baslik.textContent = urun.ad;

  const aciklama = document.createElement("p");
  aciklama.className = "urun-aciklama";
  aciklama.textContent = urun.aciklama;

  const altSatir = document.createElement("div");
  altSatir.className = "urun-alt-satir";

  const fiyat = document.createElement("span");
  fiyat.className = "urun-fiyat";
  fiyat.textContent = `${urun.fiyat} ₺`;

  const aksiyonlar = document.createElement("div");
  aksiyonlar.className = "urun-aksiyonlar";

  if (onizlemeMi) {
    const ekleBtn = document.createElement("button");
    ekleBtn.type = "button";
    ekleBtn.className = "kart-buton kart-buton-ekle";
    ekleBtn.textContent = "+ Ekle";
    ekleBtn.addEventListener("click", () => sepeteEkle(urun));

    const menudeGor = document.createElement("a");
    menudeGor.className = "kart-buton";
    menudeGor.href = `menu.html?kategori=${encodeURIComponent(urun.kategori)}`;
    menudeGor.textContent = "Menüde Gör";

    aksiyonlar.appendChild(ekleBtn);
    aksiyonlar.appendChild(menudeGor);
  } else {
    const detayBtn = document.createElement("button");
    detayBtn.type = "button";
    detayBtn.className = "kart-buton";
    detayBtn.textContent = "Detay";
    detayBtn.addEventListener("click", () => urunDetayAc(urun));

    const ekleBtn = document.createElement("button");
    ekleBtn.type = "button";
    ekleBtn.className = "kart-buton kart-buton-ekle";
    ekleBtn.textContent = "+ Ekle";
    ekleBtn.addEventListener("click", () => sepeteEkle(urun));

    const favoriButonu = document.createElement("button");
    favoriButonu.type = "button";
    favoriButonu.className = favoriMi ? "kart-buton favori-buton favori-aktif" : "kart-buton favori-buton";
    favoriButonu.textContent = favoriMi ? "★" : "☆";
    favoriButonu.setAttribute("aria-label", favoriMi ? `${urun.ad} favorilerden çıkar` : `${urun.ad} favorilere ekle`);
    favoriButonu.setAttribute("aria-pressed", String(favoriMi));
    favoriButonu.addEventListener("click", () => favoriDegistir(urun));

    aksiyonlar.appendChild(detayBtn);
    aksiyonlar.appendChild(ekleBtn);
    aksiyonlar.appendChild(favoriButonu);
  }

  altSatir.appendChild(fiyat);
  altSatir.appendChild(aksiyonlar);

  govde.appendChild(ustSatir);
  govde.appendChild(baslik);
  govde.appendChild(aciklama);
  govde.appendChild(altSatir);

  kart.appendChild(gorselSarici);
  kart.appendChild(govde);

  return kart;
}

/* =========================================================
   7. ANA SAYFA ÖNE ÇIKAN ÜRÜNLER (fetch + async/await)
   ========================================================= */
async function oneCikanlariYukle() {
  const liste = document.getElementById("one-cikan-listesi");
  const durum = document.getElementById("one-cikan-durum");
  if (!liste || !durum) {
    return;
  }

  durum.classList.remove("gizli", "hata");
  durum.textContent = "Öne çıkan ürünler yükleniyor...";

  try {
    const yanit = await fetch("data.json");
    if (!yanit.ok) {
      throw new Error(`HTTP hata kodu: ${yanit.status}`);
    }
    const veri = await yanit.json();
    const oneCikanlar = Array.isArray(veri) ? veri.filter((urun) => urun.oneCikan) : [];

    liste.replaceChildren();
    durum.classList.add("gizli");

    oneCikanlar.forEach((urun) => {
      const kart = urunKartiOlustur(urun, false, true);
      liste.appendChild(kart);
    });
  } catch (hata) {
    durum.classList.remove("gizli");
    durum.classList.add("hata");
    durum.textContent = "Öne çıkan ürünler yüklenemedi. Yerelde test ediyorsanız VS Code Live Server kullanın.";
  }
}

/* =========================================================
   8. DİJİTAL MENÜ SAYFASI (Sekmeler, Arama, Sıralama, Vegan)
   ========================================================= */
function kategoriSayaclariniGuncelle() {
  const sayaclar = document.querySelectorAll("[data-sayac]");
  sayaclar.forEach((sayacEl) => {
    const kategoriAdi = sayacEl.dataset.sayac;
    const adet = tumUrunler.filter((urun) => urun.kategori === kategoriAdi).length;
    sayacEl.textContent = String(adet);
  });
}

function urunleriSirala(liste) {
  const kopya = [...liste];
  if (aktifSiralama === "fiyat-artan") {
    kopya.sort((a, b) => a.fiyat - b.fiyat);
  } else if (aktifSiralama === "fiyat-azalan") {
    kopya.sort((a, b) => b.fiyat - a.fiyat);
  } else if (aktifSiralama === "isim-az") {
    kopya.sort((a, b) => a.ad.localeCompare(b.ad, "tr"));
  }
  return kopya;
}

function menuyuFiltreleVeCiz() {
  const menuListesi = document.getElementById("menu-listesi");
  const durumKutusu = document.getElementById("menu-durum");
  const baslikEl = document.getElementById("aktif-kategori-baslik");
  const adetEl = document.getElementById("aktif-kategori-adet");

  if (!menuListesi || !durumKutusu) {
    return;
  }

  const favoriler = favorileriGetir();
  const aranan = aramaMetni.trim().toLocaleLowerCase("tr-TR");

  const filtrelenmis = tumUrunler.filter((urun) => {
    const veganUygun =
      !sadeceVegan ||
      (urun.etiket && urun.etiket.toLocaleLowerCase("tr-TR").includes("vegan")) ||
      (urun.alerjen && urun.alerjen.toLocaleLowerCase("tr-TR").includes("vegan"));

    if (!veganUygun) {
      return false;
    }

    if (aranan) {
      const aranabilirMetin = `${urun.ad} ${urun.aciklama} ${urun.kategori} ${urun.etiket || ""} ${urun.alerjen || ""}`
        .toLocaleLowerCase("tr-TR");
      return aranabilirMetin.includes(aranan);
    }

    if (aktifKategori === "favoriler") {
      return favoriler.includes(urun.id);
    }

    return urun.kategori === aktifKategori;
  });

  const siraliListe = urunleriSirala(filtrelenmis);

  if (baslikEl) {
    if (aranan) {
      baslikEl.textContent = `"${aramaMetni.trim()}" için Arama Sonuçları`;
    } else if (aktifKategori === "favoriler") {
      baslikEl.textContent = "Favorilerim";
    } else {
      baslikEl.textContent = aktifKategori;
    }
  }

  if (adetEl) {
    adetEl.textContent = `${siraliListe.length} ürün`;
  }

  menuListesi.replaceChildren();

  if (siraliListe.length === 0) {
    durumKutusu.classList.remove("gizli", "hata");
    durumKutusu.textContent =
      aktifKategori === "favoriler" && !aranan
        ? "Henüz favori ürün eklemediniz. Beğendiğiniz ürünlerde yıldız butonuna tıklayabilirsiniz."
        : "Seçili filtrelere veya aramanıza uygun ürün bulunamadı.";
    return;
  }

  durumKutusu.classList.add("gizli");
  durumKutusu.classList.remove("hata");

  siraliListe.forEach((urun) => {
    const favoriMi = favoriler.includes(urun.id);
    const kart = urunKartiOlustur(urun, favoriMi, false);
    menuListesi.appendChild(kart);
  });
}

async function menuVerisiniYukle() {
  const durumKutusu = document.getElementById("menu-durum");
  const menuListesi = document.getElementById("menu-listesi");

  if (!durumKutusu || !menuListesi) {
    return;
  }

  durumKutusu.classList.remove("gizli", "hata");
  durumKutusu.replaceChildren();
  durumKutusu.textContent = "Menü yükleniyor...";

  try {
    const yanit = await fetch("data.json");
    if (!yanit.ok) {
      throw new Error(`HTTP hata kodu: ${yanit.status}`);
    }

    const veri = await yanit.json();
    if (!Array.isArray(veri)) {
      throw new Error("Menü verisi beklenen dizi biçiminde değil.");
    }

    tumUrunler = veri;
    kategoriSayaclariniGuncelle();
    favoriSayisiniGuncelle();
    menuyuFiltreleVeCiz();
  } catch (hata) {
    menuListesi.replaceChildren();
    durumKutusu.classList.remove("gizli");
    durumKutusu.classList.add("hata");
    durumKutusu.replaceChildren();

    const hataMesaji = document.createElement("p");
    hataMesaji.textContent =
      "Menü verisi yüklenirken bir hata oluştu. Yerelde açıyorsanız VS Code Live Server kullanın veya tekrar deneyin.";

    const tekrarButonu = document.createElement("button");
    tekrarButonu.type = "button";
    tekrarButonu.className = "buton buton-ikincil tekrar-dene-buton";
    tekrarButonu.textContent = "Tekrar Dene";
    tekrarButonu.addEventListener("click", () => menuVerisiniYukle());

    durumKutusu.appendChild(hataMesaji);
    durumKutusu.appendChild(tekrarButonu);
  }
}

function menuSayfasiBaslat() {
  const menuListesi = document.getElementById("menu-listesi");
  if (!menuListesi) {
    return;
  }

  const aramaGirdi = document.getElementById("menu-arama");
  const siralamaSecim = document.getElementById("menu-siralama");
  const veganCheckbox = document.getElementById("vegan-filtre");
  const kategoriCubugu = document.getElementById("kategori-cubugu");

  // URL parametresinden kategori seçilmişse (ör. menu.html?kategori=Tatlılar) o sekmeyi aç
  const urlParam = new URLSearchParams(window.location.search).get("kategori");
  if (urlParam && kategoriCubugu) {
    const eslesenButon = Array.from(kategoriCubugu.querySelectorAll(".kategori-buton")).find(
      (btn) => btn.dataset.kategori === urlParam
    );
    if (eslesenButon) {
      kategoriCubugu.querySelectorAll(".kategori-buton").forEach((diger) => {
        diger.classList.remove("aktif");
        diger.setAttribute("aria-selected", "false");
      });
      eslesenButon.classList.add("aktif");
      eslesenButon.setAttribute("aria-selected", "true");
      aktifKategori = urlParam;
    }
  }

  // Canlı arama (input olayı)
  if (aramaGirdi) {
    aramaGirdi.addEventListener("input", (olay) => {
      aramaMetni = olay.target.value;
      menuyuFiltreleVeCiz();
    });
  }

  // Sıralama (change olayı)
  if (siralamaSecim) {
    siralamaSecim.addEventListener("change", (olay) => {
      aktifSiralama = olay.target.value;
      menuyuFiltreleVeCiz();
    });
  }

  // Sadece Vegan filtresi (change olayı)
  if (veganCheckbox) {
    veganCheckbox.addEventListener("change", (olay) => {
      sadeceVegan = olay.target.checked;
      menuyuFiltreleVeCiz();
    });
  }

  // Kategori sekmeleri (click olayı + classList)
  if (kategoriCubugu) {
    const butonlar = kategoriCubugu.querySelectorAll(".kategori-buton");
    butonlar.forEach((buton) => {
      buton.addEventListener("click", () => {
        butonlar.forEach((diger) => {
          diger.classList.remove("aktif");
          diger.setAttribute("aria-selected", "false");
        });
        buton.classList.add("aktif");
        buton.setAttribute("aria-selected", "true");
        aktifKategori = buton.dataset.kategori || "Sıcak İçecekler";
        if (aramaGirdi && aramaGirdi.value.trim() !== "") {
          aramaGirdi.value = "";
          aramaMetni = "";
        }
        menuyuFiltreleVeCiz();
      });
    });
  }

  urunDetayModalBaslat();
  menuVerisiniYukle();
}

/* =========================================================
   9. İLETİŞİM FORMU DOĞRULAMA & SSS ACCORDION
   ========================================================= */
function alanHataGoster(girdiEl, hataEl, mesaj) {
  if (!girdiEl || !hataEl) {
    return;
  }

  hataEl.textContent = mesaj;
  if (mesaj) {
    girdiEl.classList.add("hatali");
    girdiEl.setAttribute("aria-invalid", "true");
  } else {
    girdiEl.classList.remove("hatali");
    girdiEl.removeAttribute("aria-invalid");
  }
}

function bugunTarihMetni() {
  const bugun = new Date();
  const yil = bugun.getFullYear();
  const ay = String(bugun.getMonth() + 1).padStart(2, "0");
  const gun = String(bugun.getDate()).padStart(2, "0");
  return `${yil}-${ay}-${gun}`;
}

function iletisimFormuBaslat() {
  const form = document.getElementById("iletisim-formu");
  if (!form) {
    return;
  }

  const konuSelect = document.getElementById("konu");
  const adSoyadInput = document.getElementById("ad-soyad");
  const epostaInput = document.getElementById("eposta");
  const tarihInput = document.getElementById("tarih");
  const kisiSayisiInput = document.getElementById("kisi-sayisi");
  const mesajInput = document.getElementById("mesaj");
  const mesajSayac = document.getElementById("mesaj-sayac");

  const hataAdSoyad = document.getElementById("hata-ad-soyad");
  const hataEposta = document.getElementById("hata-eposta");
  const hataTarih = document.getElementById("hata-tarih");
  const hataKisiSayisi = document.getElementById("hata-kisi-sayisi");
  const hataMesaj = document.getElementById("hata-mesaj");
  const formSonuc = document.getElementById("form-sonuc");

  const epostaDeseni = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const bugunStr = bugunTarihMetni();

  if (tarihInput) {
    tarihInput.min = bugunStr;
  }

  function sayaciGuncelle() {
    if (mesajSayac && mesajInput) {
      mesajSayac.textContent = `${mesajInput.value.length} / 500`;
    }
  }

  // Kayıtlı form taslağını geri yükle (localStorage)
  const taslak = depodanOku(FORM_TASLAK_ANAHTARI, null);
  if (taslak) {
    if (konuSelect && taslak.konu) konuSelect.value = taslak.konu;
    if (adSoyadInput && taslak.adSoyad) adSoyadInput.value = taslak.adSoyad;
    if (epostaInput && taslak.eposta) epostaInput.value = taslak.eposta;
    if (tarihInput && taslak.tarih) tarihInput.value = taslak.tarih;
    if (kisiSayisiInput && taslak.kisiSayisi) kisiSayisiInput.value = taslak.kisiSayisi;
    if (mesajInput && taslak.mesaj) mesajInput.value = taslak.mesaj;
  }
  sayaciGuncelle();

  function taslagiKaydet() {
    depoyaYaz(FORM_TASLAK_ANAHTARI, {
      konu: konuSelect ? konuSelect.value : "",
      adSoyad: adSoyadInput ? adSoyadInput.value : "",
      eposta: epostaInput ? epostaInput.value : "",
      tarih: tarihInput ? tarihInput.value : "",
      kisiSayisi: kisiSayisiInput ? kisiSayisiInput.value : "",
      mesaj: mesajInput ? mesajInput.value : ""
    });
  }

  if (konuSelect) {
    konuSelect.addEventListener("change", taslagiKaydet);
  }

  const alanEslesmeleri = [
    [adSoyadInput, hataAdSoyad],
    [epostaInput, hataEposta],
    [tarihInput, hataTarih],
    [kisiSayisiInput, hataKisiSayisi],
    [mesajInput, hataMesaj]
  ];

  alanEslesmeleri.forEach(([girdi, hataAlani]) => {
    if (!girdi) return;
    girdi.addEventListener("input", () => {
      alanHataGoster(girdi, hataAlani, "");
      sayaciGuncelle();
      taslagiKaydet();
    });
  });

  // Form gönderim doğrulaması (submit + preventDefault)
  form.addEventListener("submit", (olay) => {
    olay.preventDefault();

    let gecerliMi = true;
    let ilkHataliAlan = null;

    const konu = konuSelect ? konuSelect.value : "Mesaj";
    const adSoyad = adSoyadInput.value.trim();
    const eposta = epostaInput.value.trim();
    const tarihMetin = tarihInput ? tarihInput.value.trim() : "";
    const kisiSayisiMetin = kisiSayisiInput.value.trim();
    const mesaj = mesajInput.value.trim();

    if (adSoyad.length === 0) {
      alanHataGoster(adSoyadInput, hataAdSoyad, "Lütfen adınızı ve soyadınızı girin.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || adSoyadInput;
    } else if (adSoyad.length < 3) {
      alanHataGoster(adSoyadInput, hataAdSoyad, "Ad Soyad en az 3 karakter olmalıdır.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || adSoyadInput;
    } else {
      alanHataGoster(adSoyadInput, hataAdSoyad, "");
    }

    if (eposta.length === 0) {
      alanHataGoster(epostaInput, hataEposta, "Lütfen e-posta adresinizi girin.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || epostaInput;
    } else if (!epostaDeseni.test(eposta)) {
      alanHataGoster(epostaInput, hataEposta, "Lütfen geçerli bir e-posta adresi girin (ör. ad@eposta.com).");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || epostaInput;
    } else {
      alanHataGoster(epostaInput, hataEposta, "");
    }

    if (tarihMetin.length > 0 && tarihMetin < bugunStr) {
      alanHataGoster(tarihInput, hataTarih, "Geçmiş bir tarih seçilemez.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || tarihInput;
    } else {
      alanHataGoster(tarihInput, hataTarih, "");
    }

    if (kisiSayisiInput.validity && kisiSayisiInput.validity.badInput) {
      alanHataGoster(kisiSayisiInput, hataKisiSayisi, "Kişi sayısı 1 ile 12 arasında tam sayı olmalıdır.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || kisiSayisiInput;
    } else if (kisiSayisiMetin.length > 0) {
      const kisiSayisi = Number(kisiSayisiMetin);
      if (!Number.isInteger(kisiSayisi) || kisiSayisi < 1 || kisiSayisi > 12) {
        alanHataGoster(kisiSayisiInput, hataKisiSayisi, "Kişi sayısı 1 ile 12 arasında tam sayı olmalıdır.");
        gecerliMi = false;
        ilkHataliAlan = ilkHataliAlan || kisiSayisiInput;
      } else {
        alanHataGoster(kisiSayisiInput, hataKisiSayisi, "");
      }
    } else {
      alanHataGoster(kisiSayisiInput, hataKisiSayisi, "");
    }

    if (mesaj.length === 0) {
      alanHataGoster(mesajInput, hataMesaj, "Lütfen mesajınızı veya rezervasyon notunuzu yazın.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || mesajInput;
    } else if (mesaj.length < 10) {
      alanHataGoster(mesajInput, hataMesaj, "Mesajınız en az 10 karakter olmalıdır.");
      gecerliMi = false;
      ilkHataliAlan = ilkHataliAlan || mesajInput;
    } else {
      alanHataGoster(mesajInput, hataMesaj, "");
    }

    if (!gecerliMi) {
      formSonuc.className = "form-sonuc hata";
      formSonuc.textContent = "Lütfen kırmızı ile işaretlenen alanları kontrol edin.";
      if (ilkHataliAlan) {
        ilkHataliAlan.focus();
      }
      return;
    }

    const tarihEk = tarihMetin ? ` (${tarihMetin} tarihi için)` : "";
    formSonuc.className = "form-sonuc basarili";
    formSonuc.textContent = `Teşekkürler ${adSoyad}! "${konu}" talebiniz${tarihEk} Bir Kafe Trabzon ekibine başarıyla iletildi. En kısa sürede ${eposta} adresinden dönüş yapacağız.`;

    form.reset();
    sayaciGuncelle();
    try {
      localStorage.removeItem(FORM_TASLAK_ANAHTARI);
    } catch (hata) {
      // Sessizce geç
    }
    bildirimGoster("Talebiniz başarıyla gönderildi.");
  });
}

function sssBaslat() {
  const sorular = document.querySelectorAll(".sss-soru");
  sorular.forEach((buton) => {
    buton.addEventListener("click", () => {
      const oge = buton.closest(".sss-oge");
      if (!oge) return;
      const acikMi = oge.classList.toggle("acik");
      buton.setAttribute("aria-expanded", String(acikMi));
    });
  });
}

/* =========================================================
   10. SAYFA BAŞLATMA
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
  temaBaslat();
  mobilMenuBaslat();
  calismaDurumuGoster();
  yukariCikBaslat();
  sepetModalBaslat();
  oneCikanlariYukle();
  menuSayfasiBaslat();
  iletisimFormuBaslat();
  sssBaslat();
});
