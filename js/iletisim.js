/* =========================================================
   Bir Kafe Trabzon - İletişim Sayfası Modülü (js/iletisim.js)
   Doğrulamalı rezervasyon/mesaj formu, taslak saklama ve SSS.
   ========================================================= */

"use strict";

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
  const taslak = window.BirKafe.depodanOku(window.BirKafe.FORM_TASLAK_ANAHTARI, null);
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
    window.BirKafe.depoyaYaz(window.BirKafe.FORM_TASLAK_ANAHTARI, {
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
      localStorage.removeItem(window.BirKafe.FORM_TASLAK_ANAHTARI);
    } catch (hata) {
      // Sessizce geç
    }
    window.BirKafe.bildirimGoster("Talebiniz başarıyla gönderildi.");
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

document.addEventListener("DOMContentLoaded", () => {
  iletisimFormuBaslat();
  sssBaslat();
});
