/* =========================================================
   Bir Kafe Trabzon - Ortak JavaScript Modülü (js/ortak.js)
   Tema, mobil menü, çalışma durumu, yukarı çık butonu,
   erişilebilir modal yönetimi, sepet ve ortak ürün kartı.
   ========================================================= */

"use strict";

// localStorage anahtarları
const TEMA_ANAHTARI = "birKafeTema";
const FAVORI_ANAHTARI = "birKafeFavoriler";
const SEPET_ANAHTARI = "birKafeSepet";
const FORM_TASLAK_ANAHTARI = "birKafeFormTaslak";

let bildirimZamanlayici = null;
let aktifModal = null;
let oncekiOdak = null;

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
    if (olay.key === "Escape" && !aktifModal && anaNav.classList.contains("acik")) {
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
   5. ERİŞİLEBİLİR MODAL YÖNETİMİ (Focus Trap & Geri Dönüş)
   ========================================================= */
function odaklanabilirOgeleriGetir(kapsayici) {
  const secici = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(", ");

  return Array.from(kapsayici.querySelectorAll(secici)).filter((oge) => {
    return oge.offsetParent !== null && !oge.hasAttribute("hidden");
  });
}

function modalAc(modalEl) {
  if (!modalEl) return;

  if (document.activeElement instanceof HTMLElement) {
    oncekiOdak = document.activeElement;
  }

  modalEl.hidden = false;
  document.body.classList.add("modal-acik");
  aktifModal = modalEl;

  const odaklanabilirler = odaklanabilirOgeleriGetir(modalEl);
  if (odaklanabilirler.length > 0) {
    odaklanabilirler[0].focus();
  } else {
    const kutu = modalEl.querySelector(".modal-kutu");
    if (kutu) {
      kutu.tabIndex = -1;
      kutu.focus();
    }
  }
}

function modalKapat(modalEl) {
  if (!modalEl || modalEl.hidden) return;

  modalEl.hidden = true;
  if (aktifModal === modalEl) {
    aktifModal = null;
  }

  const acikBaskaModal = document.querySelector(".modal-katman:not([hidden])");
  if (!acikBaskaModal) {
    document.body.classList.remove("modal-acik");
  } else {
    aktifModal = acikBaskaModal;
  }

  if (oncekiOdak && oncekiOdak.isConnected) {
    oncekiOdak.focus();
  }
  oncekiOdak = null;
}

function modalKlavyeYonetimiBaslat() {
  document.addEventListener("keydown", (olay) => {
    if (!aktifModal || aktifModal.hidden) {
      return;
    }

    if (olay.key === "Escape") {
      olay.preventDefault();
      modalKapat(aktifModal);
      return;
    }

    if (olay.key !== "Tab") {
      return;
    }

    const odaklanabilirler = odaklanabilirOgeleriGetir(aktifModal);
    if (odaklanabilirler.length === 0) {
      olay.preventDefault();
      return;
    }

    const ilkOge = odaklanabilirler[0];
    const sonOge = odaklanabilirler[odaklanabilirler.length - 1];
    const suAnki = document.activeElement;

    if (olay.shiftKey) {
      if (suAnki === ilkOge || !aktifModal.contains(suAnki)) {
        olay.preventDefault();
        sonOge.focus();
      }
    } else if (suAnki === sonOge || !aktifModal.contains(suAnki)) {
      olay.preventDefault();
      ilkOge.focus();
    }
  });
}

/* =========================================================
   6. MASA SİPARİŞ LİSTESİ / SEPET (localStorage + Modal)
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

  const islemTipi = fark > 0 ? "artir" : "azalt";
  sepetiKaydet(sepet);

  const sepetModal = document.getElementById("sepet-modal");
  if (sepetModal && !sepetModal.hidden) {
    const hedefButon = sepetModal.querySelector(
      `.adet-buton[data-urun-id="${urunId}"][data-islem="${islemTipi}"]`
    );
    if (hedefButon) {
      hedefButon.focus();
    } else if (!sepetModal.contains(document.activeElement)) {
      const kapatButonu = document.getElementById("sepet-kapat");
      if (kapatButonu) {
        kapatButonu.focus();
      }
    }
  }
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
    azaltBtn.dataset.urunId = String(oge.id);
    azaltBtn.dataset.islem = "azalt";
    azaltBtn.textContent = "−";
    azaltBtn.setAttribute("aria-label", `${oge.ad} adedini azalt`);
    azaltBtn.addEventListener("click", () => sepetAdetDegistir(oge.id, -1));

    const adetEl = document.createElement("span");
    adetEl.className = "adet-sayi";
    adetEl.textContent = String(oge.adet);

    const artirBtn = document.createElement("button");
    artirBtn.type = "button";
    artirBtn.className = "adet-buton";
    artirBtn.dataset.urunId = String(oge.id);
    artirBtn.dataset.islem = "artir";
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
}

/* =========================================================
   7. ORTAK ÜRÜN KARTI OLUŞTURUCU (createElement + textContent)
   ========================================================= */
function urunKartiOlustur(urun, favoriMi, secenekler = {}) {
  const { onizlemeMi = false, detayAc = null, favoriDegistir = null } = secenekler;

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

  if (!onizlemeMi && typeof detayAc === "function") {
    gorselSarici.addEventListener("click", () => detayAc(urun));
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
    if (typeof detayAc === "function") {
      detayBtn.addEventListener("click", () => detayAc(urun));
    }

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
    if (typeof favoriDegistir === "function") {
      favoriButonu.addEventListener("click", () => favoriDegistir(urun));
    }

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

// Sayfa modüllerinin ortak yardımcılara erişimi
window.BirKafe = {
  TEMA_ANAHTARI,
  FAVORI_ANAHTARI,
  SEPET_ANAHTARI,
  FORM_TASLAK_ANAHTARI,
  depodanOku,
  depoyaYaz,
  bildirimGoster,
  modalAc,
  modalKapat,
  sepeteEkle,
  urunKartiOlustur
};

document.addEventListener("DOMContentLoaded", () => {
  temaBaslat();
  mobilMenuBaslat();
  calismaDurumuGoster();
  yukariCikBaslat();
  modalKlavyeYonetimiBaslat();
  sepetModalBaslat();
});
