const $ = (id) => document.getElementById(id),
  el = document.querySelector("dialog"),
  icon = (i) => $("icons").content.getElementById(i).innerHTML,
  esc = (v) =>
    String(v)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  fmt = (n) => n.toLocaleString("tr-TR", { maximumFractionDigits: 6 }),
  size = (n) =>
    n < 1024
      ? n + " B"
      : n < 1048576
        ? fmt(Math.round(n / 1024)) + " KB"
        : fmt(Math.round(n / 10485.76) / 100) + " MB";
const norm = (s) =>
  s
    .toLocaleLowerCase("tr")
    .replaceAll("ı", "i")
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
const val = (id) => $(id).value,
  checked = (id) => $(id).checked,
  body = (html) => ($("body").innerHTML = html),
  output = (html) => {
    $("out").innerHTML = html;
    $("out").style.marginTop = html ? "18px" : "0";
  },
  error = (s) => {
    $("error").textContent = s;
    $("error").style.marginTop = s ? "14px" : "0";
  };
const input = (id, label, v = "", type = "text", attr = "") =>
    `<label>${label}<input id="${id}" type="${type}" value="${esc(v)}" ${attr}></label>`,
  sel = (id, label, opts) =>
    `<label>${label}<select id="${id}">${opts.map((o) => `<option>${esc(o)}</option>`).join("")}</select></label>`,
  area = (id, label, ph = "") =>
    `<label>${label}<textarea id="${id}" placeholder="${esc(ph)}" spellcheck="false"></textarea></label>`,
  check = (id, label, on = true) =>
    `<label class="check"><input type="checkbox" id="${id}" ${on ? "checked" : ""}>${label}</label>`,
  fields = (...a) => '<div class="fields">' + a.join("") + "</div>",
  panel = (s) => '<div class="panel">' + esc(s) + "</div>",
  action = (s) => `<button class="primary" id="go">${s}</button>`,
  idx = (id) => $(id).selectedIndex,
  fail = (s) => {
    throw new Error(s, { cause: "user" });
  },
  num = (id, min = -Infinity, max = Infinity, int = false) => {
    let s = val(id).trim().replace(",", "."),
      v = Number(s);
    if (
      !s ||
      !Number.isFinite(v) ||
      v < min ||
      v > max ||
      (int && !Number.isInteger(v))
    )
      fail(
        "Geçerli bir sayı gir. " +
          (min !== -Infinity ? "En az " + min + ". " : "") +
          (max !== Infinity ? "En fazla " + max + "." : ""),
      );
    return v;
  };

export { $, icon, esc, size, output, error, area, val, checked, body, input, sel, check, fields, panel, action, idx, fail, num, fmt, norm, el };
