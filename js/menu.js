/* =========================================================
   Bir Kafe Trabzon - Dijital Menü Modülü (js/menu.js)
   Kategori sekmeleri, canlı arama, sıralama, vegan filtresi,
   favoriler ve ürün detay modalı yönetimi.
   ========================================================= */

"use strict";

let tumUrunler = [];
let aktifKategori = "Sıcak İçecekler";
let aramaMetni = "";
let aktifSiralama = "varsayilan";
let sadeceVegan = false;
let seciliModalUrun = null;

/* =========================================================
   1. FAVORİLER VE ÜRÜN DETAY MODALI
   ========================================================= */
function favorileriGetir() {
  const liste = window.BirKafe.depodanOku(window.BirKafe.FAVORI_ANAHTARI, []);
  return Array.isArray(liste) ? liste : [];
}

function favoriSayisiniGuncelle() {
  const sayac = document.getElementById("favori-sayisi");
  if (sayac) {
    sayac.textContent = String(favorileriGetir().length);
  }
}

function modalFavoriDurumunuGuncelle(favoriMi) {
  const modalFavBtn = document.getElementById("modal-favori-buton");
  if (!modalFavBtn) return;
  modalFavBtn.textContent = favoriMi ? "★ Favoride" : "☆ Favorile";
  modalFavBtn.setAttribute("aria-pressed", String(favoriMi));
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

  window.BirKafe.depoyaYaz(window.BirKafe.FAVORI_ANAHTARI, favoriler);
  favoriSayisiniGuncelle();
  menuyuFiltreleVeCiz();

  if (seciliModalUrun && seciliModalUrun.id === urun.id) {
    modalFavoriDurumunuGuncelle(eklendiMi);
  }

  window.BirKafe.bildirimGoster(
    eklendiMi ? `${urun.ad} favorilere eklendi.` : `${urun.ad} favorilerden çıkarıldı.`
  );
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
  window.BirKafe.modalAc(modal);
}

function urunDetayModalBaslat() {
  const modal = document.getElementById("urun-modal");
  const kapatBtn = document.getElementById("urun-modal-kapat");
  const sepeteBtn = document.getElementById("modal-sepete-ekle");
  const favBtn = document.getElementById("modal-favori-buton");

  if (!modal) return;

  if (kapatBtn) {
    kapatBtn.addEventListener("click", () => window.BirKafe.modalKapat(modal));
  }

  modal.addEventListener("click", (olay) => {
    if (olay.target === modal) {
      window.BirKafe.modalKapat(modal);
    }
  });

  if (sepeteBtn) {
    sepeteBtn.addEventListener("click", () => {
      if (seciliModalUrun) {
        window.BirKafe.sepeteEkle(seciliModalUrun);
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
}

/* =========================================================
   2. SEKME, ARAMA, SIRALAMA VE VEGAN FİLTRELEME
   ========================================================= */
function kategoriSayaclariniGuncelle() {
  const sayaclar = document.querySelectorAll("[data-sayac]");
  sayaclar.forEach((sayacEl) => {
    const kategoriAdi = sayacEl.dataset.sayac;
    const adet = tumUrunler.filter((urun) => urun.kategori === kategoriAdi).length;
    sayacEl.textContent = String(adet);
  });
}

function sekmeDurumunuGuncelle(aramaAktifMi) {
  const kategoriCubugu = document.getElementById("kategori-cubugu");
  if (!kategoriCubugu) {
    return;
  }

  const butonlar = kategoriCubugu.querySelectorAll(".kategori-buton");
  butonlar.forEach((buton) => {
    const seciliMi = !aramaAktifMi && buton.dataset.kategori === aktifKategori;
    buton.classList.toggle("aktif", seciliMi);
    buton.setAttribute("aria-selected", String(seciliMi));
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
  const aramaAktifMi = aranan.length > 0;

  // Arama yapılırken hiçbir kategori sekmesini seçili göstermeme
  sekmeDurumunuGuncelle(aramaAktifMi);

  const filtrelenmis = tumUrunler.filter((urun) => {
    const veganUygun =
      !sadeceVegan ||
      (urun.etiket && urun.etiket.toLocaleLowerCase("tr-TR").includes("vegan")) ||
      (urun.alerjen && urun.alerjen.toLocaleLowerCase("tr-TR").includes("vegan"));

    if (!veganUygun) {
      return false;
    }

    if (aramaAktifMi) {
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
    if (aramaAktifMi) {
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
      aktifKategori === "favoriler" && !aramaAktifMi
        ? "Henüz favori ürün eklemediniz. Beğendiğiniz ürünlerde yıldız butonuna tıklayabilirsiniz."
        : "Seçili filtrelere veya aramanıza uygun ürün bulunamadı.";
    return;
  }

  durumKutusu.classList.add("gizli");
  durumKutusu.classList.remove("hata");

  siraliListe.forEach((urun) => {
    const favoriMi = favoriler.includes(urun.id);
    const kart = window.BirKafe.urunKartiOlustur(urun, favoriMi, {
      onizlemeMi: false,
      detayAc: urunDetayAc,
      favoriDegistir
    });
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
      aktifKategori = urlParam;
      sekmeDurumunuGuncelle(false);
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

document.addEventListener("DOMContentLoaded", () => {
  menuSayfasiBaslat();
});
