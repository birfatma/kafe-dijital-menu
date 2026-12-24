/* =========================================================
   Bir Kafe Trabzon - Ana Sayfa Modülü (js/anasayfa.js)
   Şefin Seçtikleri ürünlerini data.json üzerinden yükler.
   ========================================================= */

"use strict";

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
      const kart = window.BirKafe.urunKartiOlustur(urun, false, { onizlemeMi: true });
      liste.appendChild(kart);
    });
  } catch (hata) {
    durum.classList.remove("gizli");
    durum.classList.add("hata");
    durum.textContent = "Öne çıkan ürünler yüklenemedi. Yerelde test ediyorsanız VS Code Live Server kullanın.";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  oneCikanlariYukle();
});
