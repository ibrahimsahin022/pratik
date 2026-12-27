import { catalog, groups, gi, colors, additions, studio, sectorTools, industry } from "./src/catalog.js";
import { $, el, icon, esc, norm, body, error } from "./src/ui.js";
import { clear, session } from "./src/session.js";
import { fileTool } from "./src/files.js";
import { qr, generate } from "./src/codes.js";
import { textTool, compare, share } from "./src/text.js";
import { math } from "./src/math.js";
import { table, matchTables } from "./src/tables.js";
import { dashboard } from "./src/dashboard.js";
import { batch } from "./src/batch.js";
import { cards } from "./src/cards.js";
import { ledger } from "./src/ledger.js";

const read = (k) => {
  try {
    let a = JSON.parse(localStorage.getItem("pratik." + k));
    if (Array.isArray(a)) return a;
  } catch {}
  return [];
};
function save(k, a) {
  try {
    localStorage.setItem("pratik." + k, JSON.stringify(a));
  } catch {}
}
let fav = read("fav"),
  recent = read("recent"),
  group = 0,
  only = false,
  dark = read("dark")[0] ?? matchMedia("(prefers-color-scheme: dark)").matches;
$("siteLink").hidden = location.protocol === "file:";
let toastTimer;
$("siteLink").onclick = async () => {
  let address = location.origin + location.pathname;
  try {
    await navigator.clipboard.writeText(address);
    $("toast").textContent = "Site bağlantısı kopyalandı.";
  } catch {
    prompt("Site bağlantısını kopyala", address);
    return;
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").textContent = ""), 2400);
};
function theme() {
  document.body.classList.toggle("dark", dark);
  $("theme").innerHTML = icon(dark ? "sun" : "moon");
}
theme();
$("theme").onclick = () => {
  dark = !dark;
  theme();
  save("dark", [dark]);
};
function badge(t) {
  let [bg, c] =
    colors[
      t[1] === 7
        ? [2, 0, 5, 3, 1, 4, 7, 6][sectorTools.indexOf(t) % 8]
        : t[0] === "qr"
          ? 0
          : t[1]
    ].split(" ");
  return `<span class="badge" style="background:${bg};color:${c}">${icon(t[2])}</span>`;
}
const picker = $("sectorPick");
picker.innerHTML =
  '<option value="">Tüm sektörler</option>' +
  [...industry]
    .sort((a, b) => a[4].localeCompare(b[4], "tr"))
    .map((t) => '<option value="' + t[0] + '">' + esc(t[4]) + "</option>")
    .join("");
picker.onchange = () => {
  group = picker.value ? 7 : 0;
  only = false;
  $("q").value = "";
  render();
  $("tabs").children[7].scrollIntoView({ block: "nearest", inline: "nearest" });
};
function render() {
  if (group !== 7) picker.value = "";
  $("favorites").classList.toggle("active", only);
  $("favorites").setAttribute("aria-pressed", only);
  $("tabs").innerHTML = groups
    .map(
      (g, i) =>
        `<button data-g="${i}" aria-pressed="${i === group}" class="${i === group ? "active" : ""}">${icon(gi[i])}${g}</button>`,
    )
    .join("");
  let terms = norm($("q").value.trim()).split(/\s+/);
  let list = catalog.filter(
    ([id, g, i, n, d, k]) =>
      (!group || g === group) &&
      (!picker.value || id === picker.value) &&
      (!only || fav.includes(id)) &&
      terms.every((t) => norm([groups[g], n, d, k].join(" ")).includes(t)),
  );
  let front =
    !only && !group && !$("q").value.trim() && $("sort").selectedIndex === 0;
  $("studio").hidden = !front;
  if ($("sort").selectedIndex === 3)
    list.sort(
      (a, b) =>
        (sectorTools.includes(b)
          ? 3
          : studio.includes(b)
            ? 2
            : Number(additions.includes(b))) -
        (sectorTools.includes(a)
          ? 3
          : studio.includes(a)
            ? 2
            : Number(additions.includes(a))),
    );
  if ($("sort").selectedIndex === 1)
    list.sort((a, b) => a[3].localeCompare(b[3], "tr"));
  if ($("sort").selectedIndex === 2) {
    let rank = (t) => (recent.includes(t[0]) ? recent.indexOf(t[0]) : 999);
    list.sort((a, b) => rank(a) - rank(b));
  }
  $("heading").innerHTML =
    ($("q").value
      ? "Arama sonuçları"
      : only
        ? "Favorilerim"
        : group
          ? group === 7
            ? "Sektör araçları"
            : groups[group] + " araçları"
          : "Tüm araçlar") + ` <span class="count">${list.length}</span>`;
  $("grid").innerHTML = list
    .filter((t) => !front || !studio.includes(t))
    .map(
      (t) =>
        `<article><button class="card" data-id="${t[0]}">${badge(t)}${t[1] === 7 ? '<span class="sectorTag">' + t[6] + "</span>" : additions.includes(t) || studio.includes(t) ? '<span class="new">Yeni</span>' : ""}<strong>${t[3]}</strong><span class="desc">${t[4]}</span></button><button class="round fav ${fav.includes(t[0]) ? "saved" : ""}" aria-label="${t[3]} • ${fav.includes(t[0]) ? "Favorilerden çıkar" : "Favorilere ekle"}" aria-pressed="${fav.includes(t[0])}" data-fav="${t[0]}">${icon("star")}</button></article>`,
    )
    .join("");
  $("empty").hidden = list.length > 0;
  $("empty").innerHTML =
    (only && !fav.length
      ? "Henüz favorin yok. Araçların üzerindeki yıldızla seçim yapabilirsin."
      : "Eşleşen araç bulunamadı.") +
    ' <button class="line" id="reset">Tüm araçları göster</button>';
  $("reset").onclick = reset;
}
function reset() {
  only = false;
  group = 0;
  $("q").value = "";
  $("sort").selectedIndex = 0;
  render();
  scrollTo(0, 0);
}
$("home").onclick = reset;
$("favorites").onclick = () => {
  only = !only;
  group = 0;
  $("q").value = "";
  render();
};
$("tabs").onclick = (e) => {
  let b = e.target.closest("button");
  if (b) {
    picker.value = "";
    group = +b.dataset.g;
    render();
    $("tabs").children[group].scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }
};
$("q").oninput = $("sort").onchange = render;
document.onkeydown = (e) => {
  if (
    !el.open &&
    e.key === "/" &&
    !e.ctrlKey &&
    document.activeElement !== $("q")
  ) {
    e.preventDefault();
    $("q").focus();
  }
};
$("studio").onclick = $("grid").onclick = (e) => {
  let b = e.target.closest("button");
  if (!b) return;
  let f = b.dataset.fav;
  if (f) {
    fav = fav.includes(f) ? fav.filter((x) => x !== f) : [...fav, f];
    save("fav", fav);
    render();
    return;
  }
  location.hash = b.dataset.id;
};
$("about").onclick = $("help").onclick = () => (location.hash = "yardim");
document.addEventListener("dragover", (e) => e.preventDefault());
document.addEventListener("drop", (e) => e.preventDefault());
document.addEventListener("paste", (e) => {
  if (!el.open) return;
  let field = $("photos") || $("file");
  if (!field || !field.accept.includes("image/")) return;
  let images = [...e.clipboardData.files].filter((f) =>
    /^image\/(jpeg|png|webp)$/.test(f.type),
  );
  if (!images.length) return;
  e.preventDefault();
  let drop = new DataTransfer();
  for (let f of images) drop.items.add(f);
  field.files = drop.files;
  field.dispatchEvent(new Event("change", { bubbles: true }));
});
function route() {
  clear();
  body("");
  $("body").oninput = null;
  let id = location.hash.slice(1),
    t = catalog.find((x) => x[0] === id);
  el.classList.toggle("studio", studio.includes(t) || sectorTools.includes(t));
  if (session.transfer?.id !== id) session.transfer = null;
  if (!t && id !== "yardim") {
    el.close();
    render();
    return;
  }
  $("symbol").innerHTML = t ? badge(t) : icon("shield-check");
  $("title").textContent = t ? t[3] : "Pratik hakkında";
  $("intro").textContent = t
    ? t[4]
    : "87 ücretsiz araç, tek dosya. Hesap açmana gerek yok.";
  if (!t) {
    body(
      `<b>Dosyalar nerede işleniyor?</b><p>İşlemler bu sekmenin belleğinde yapılır. Araçlar dosya veya metin göndermez. Bir aracı kapattığında girdiler ve sonuçlar ekrandan temizlenir. İndirdiğin kopyalar cihazında kalır.</p><b>Ne saklanıyor?</b><p>Görselleri ilgili araca panodan yapıştırabilirsin. Tabloları temizledikten sonra sonuç bölümünden doğrudan veri panosuna veya yaka kartlarına geçebilirsin.</p><p>Bu tarayıcıda yalnızca tema, favoriler ve son açılan araçların adları saklanır.</p><button class="line" id="forget">Tercihleri temizle</button><b>Nasıl kullanırım?</b><p>Sektör araçlarındaki çalışmalarını proje dosyası olarak kaydedip daha sonra yeniden açabilirsin. Otomatik kayıt yapılmaz. Aramak için / tuşuna bas. Bir aracın bağlantısını paylaşmak için adres çubuğundaki adresi kopyala. Çevrimdışı kullanım için Pratik.html dosyasını tarayıcıda aç.</p><small>Dosya sınırı işlem başına toplam 100 MB. Büyük işlemler için masaüstü tarayıcı önerilir. Korumalı PDF’ler desteklenmez. Düzenlenen PDF’lerde belge imzaları ve etkileşimli formlar korunmayabilir.</small><details><summary>Açık kaynak lisansları</summary><pre id="legal"></pre></details>`,
    );
    $("legal").textContent = $("licenses").content.textContent;
    $("forget").onclick = () => {
      fav = [];
      recent = [];
      save("fav", []);
      save("recent", []);
      save("dark", []);
      dark = false;
      theme();
      reset();
      $("forget").textContent = "Temizlendi";
    };
  } else {
    recent = [id, ...recent.filter((x) => x !== id)];
    save("recent", recent);
    start(id);
  }
  $("shareLink").hidden = !t || location.protocol === "file:";
  $("shareLink").innerHTML = icon("link");
  $("shareLink").onclick = async () => {
    try {
      await navigator.clipboard.writeText(
        location.origin + location.pathname + "#" + id,
      );
      $("shareLink").textContent = "✓";
    } catch {
      error("Bağlantıyı adres çubuğundan kopyalayabilirsin.");
    }
  };
  if (!t && location.protocol !== "file:")
    $("body").insertAdjacentHTML(
      "afterbegin",
      '<a class="dl primary" href="./Pratik.html" download="Pratik.html">Çevrimdışı sürümü indir</a>',
    );
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
function close() {
  history.replaceState(null, "", location.href.split("#")[0]);
  route();
}
$("close").onclick = close;
el.oncancel = (e) => {
  e.preventDefault();
  close();
};
window.onhashchange = route;
$("body").addEventListener("input", () => clear());
render();
route();

function start(id) {
  if (sectorTools.some((t) => t[0] === id)) return ledger(id);
  if (id === "dashboard") return dashboard();
  if (id === "batch") return batch();
  if (id === "cards") return cards();
  if (["contact", "barcode", "event"].includes(id)) return generate(id);
  if (additions.some((t) => t[0] === id)) return fileTool(id);
  if (id === "share") return share();
  if (id === "compare") return compare();
  if (id === "match") return matchTables();
  if (
    [
      "redact",
      "merge",
      "split",
      "rotate",
      "imgpdf",
      "resize",
      "convert",
      "compress",
      "color",
      "read",
      "zip",
    ].includes(id)
  )
    return fileTool(id);
  if (id === "qr") return qr();
  if (["percent", "unit", "time", "dates", "sum"].includes(id)) return math(id);
  if (id === "csv" || id === "table") return table(id);
  return textTool(id);
}
