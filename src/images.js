import { PDFDocument } from "pdf-lib";
import { createWorker } from "tesseract.js";
import { $, output, error, sel, fields, idx, fail } from "./ui.js";
import { generation, url, link, result, report, session, revokeUrls } from "./session.js";
import { canvasFor, encode } from "./media.js";

async function redact(file, g) {
  let source = await canvasFor(file);
  if (g !== generation) return;
  output(
    '<small>Gizlemek istediğin alanların üzerinde sürükle. Kutular indirilen PNG’ye kalıcı olarak işlenir. İndirmeden önce kenarları kontrol et.</small><canvas id="redact" aria-label="Görsel üzerinde sürükleyerek alan seç"></canvas><div class="row"><button class="line" id="undo">Geri al</button><button class="line" id="resetBoxes">Tümünü kaldır</button><button class="primary" id="finish">PNG hazırla</button></div><div id="ready"></div>',
  );
  let c = $("redact"),
    ctx = c.getContext("2d"),
    W = (c.width = source.width),
    H = (c.height = source.height),
    boxes = [],
    origin = null,
    point = null,
    pointer = null,
    version = 0;
  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(source, 0, 0);
    ctx.fillStyle = "#000";
    for (let box of boxes) ctx.fillRect(...box);
    if (origin && point) ctx.fillRect(...rect(origin, point));
  }
  function pos(e) {
    let b = c.getBoundingClientRect();
    return [
      Math.max(0, Math.min(W, ((e.clientX - b.left) * W) / b.width)),
      Math.max(0, Math.min(H, ((e.clientY - b.top) * H) / b.height)),
    ];
  }
  function rect(a, b) {
    let x = Math.floor(Math.min(a[0], b[0])),
      y = Math.floor(Math.min(a[1], b[1]));
    return [
      x,
      y,
      Math.ceil(Math.max(a[0], b[0])) - x,
      Math.ceil(Math.max(a[1], b[1])) - y,
    ];
  }
  function invalidate() {
    version++;
    error("");
    $("ready").innerHTML = "";
    revokeUrls();
  }
  c.onpointerdown = (e) => {
    if (pointer !== null) return;
    invalidate();
    pointer = e.pointerId;
    c.setPointerCapture(pointer);
    origin = pos(e);
  };
  c.onpointermove = (e) => {
    if (e.pointerId !== pointer) return;
    point = pos(e);
    draw();
  };
  c.onpointerup = (e) => {
    if (e.pointerId !== pointer) return;
    let box = rect(origin, pos(e));
    if (box[2] > 1 && box[3] > 1) boxes.push(box);
    origin = point = pointer = null;
    draw();
  };
  c.onpointercancel = () => {
    origin = point = pointer = null;
    draw();
  };
  $("undo").onclick = () => {
    invalidate();
    boxes.pop();
    draw();
  };
  $("resetBoxes").onclick = () => {
    invalidate();
    boxes = [];
    draw();
  };
  $("finish").onclick = async () => {
    invalidate();
    if (!boxes.length) return error("En az bir alanı kapat.");
    let id = version;
    try {
      let png = await encode(c, "png", 1);
      if (g === generation && id === version)
        $("ready").innerHTML = link(png, "karartilmis.png");
    } catch (e) {
      if (g === generation) report(e);
    }
  };
  draw();
}
async function recognize(f, g) {
  let c = await canvasFor(f, 2600, 2600, true);
  if (g !== generation) return;
  let worker,
    canceled = false;
  let cancel;
  const stopped = new Promise((resolve) => (cancel = () => resolve(null)));
  session.stopOCR = () => {
    canceled = true;
    worker?.terminate();
    cancel();
  };
  // Tesseract.js 7 uses the data bytes as a name on initialization. Keep the bytes only for the preceding language load.
  let workerPath = url(
    new Blob(
      [
        "self.addEventListener('message',({data})=>{if(data.action==='initialize')data.payload.langs=['tur']});",
        $("engine").textContent,
      ],
      { type: "text/javascript" },
    ),
  );
  let data = Uint8Array.from(atob($("language").textContent), (x) =>
    x.charCodeAt(0),
  );
  let go = $("go");
  go.textContent = "Türkçe dil modeli açılıyor…";
  try {
    worker = await createWorker([{ code: "tur", data }], 1, {
      workerPath,
      workerBlobURL: false,
      cacheMethod: "none",
      logger: (m) => {
        if (!canceled && m.status === "recognizing text")
          go.textContent = "Okunuyor · %" + Math.round(100 * m.progress);
      },
    });
    if (canceled) return;
    let response = await Promise.race([worker.recognize(c), stopped]);
    if (!response) return;
    let {
      data: { text },
    } = response;
    if (g !== generation) return;
    if (!text.trim()) fail("Yazı algılanamadı. Daha net bir fotoğraf seç.");
    result(text.trim(), "metin.txt");
    let t = $("answer");
    t.readOnly = false;
    t.style.minHeight = "190px";
    t.oninput = () => {
      let a = $("out").querySelector("a");
      URL.revokeObjectURL(a.href);
      a.outerHTML = link(new Blob([t.value]), "metin.txt");
      $("copy").textContent = "Kopyala";
    };
    $("copy").onclick = async (e) => {
      let b = e.currentTarget;
      try {
        await navigator.clipboard.writeText(t.value);
        b.textContent = "Kopyalandı";
      } catch {
        t.select();
        document.execCommand("copy");
      }
    };
    $("out").insertAdjacentHTML(
      "afterbegin",
      "<small>Okunan metni buradan düzenleyebilirsin.</small>",
    );
  } finally {
    worker?.terminate();
    if (g === generation) session.stopOCR = null;
    c.width = 0;
  }
}
async function scanner(f, g) {
  let src = await canvasFor(f, 2600, 2600, true);
  if (g !== generation) return;
  output(
    '<small>Mor noktaları belgenin köşelerine sürükle. Sol üstten başlayarak saat yönünde ilerle.</small><canvas id="persp" aria-label="Belge köşeleri"></canvas>' +
      fields(
        sel("filter", "Görünüm", ["Renkli", "Gri", "Siyah beyaz"]),
        sel("turn", "Döndür", ["0°", "90°", "180°", "270°"]),
      ) +
      '<div class="row"><button id="full" class="line">Tam kare</button><button id="make" class="primary">Belgeyi hazırla</button></div><div id="scanout" class="stack"></div>',
  );
  let canvas = $("persp"),
    ctx = canvas.getContext("2d"),
    w = (canvas.width = src.width),
    h = (canvas.height = src.height),
    points = [],
    drag = -1,
    seq = 0;
  canvas.style.width = "min(100%, " + (42 * w) / h + "vh)";
  canvas.style.height = "auto";
  function reset(m = 0) {
    points = [
      [m * w, m * h],
      [(1 - m) * w, m * h],
      [(1 - m) * w, (1 - m) * h],
      [m * w, (1 - m) * h],
    ];
    draw();
  }
  function invalidate() {
    seq++;
    error("");
    $("scanout").innerHTML = "";
    revokeUrls();
  }
  function draw() {
    invalidate();
    ctx.drawImage(src, 0, 0);
    let r = w / (canvas.clientWidth || 300);
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.lineWidth = 2 * r;
    ctx.strokeStyle = "#7449ee";
    ctx.stroke();
    ctx.rect(0, 0, w, h);
    ctx.fillStyle = "#1b124280";
    ctx.fill("evenodd");
    for (let [x, y] of points) {
      ctx.beginPath();
      ctx.arc(x, y, 8 * r, 0, Math.PI * 2);
      ctx.fillStyle = "#7044e8";
      ctx.fill();
      ctx.strokeStyle = "white";
      ctx.stroke();
    }
  }
  let pos = (e) => {
    let b = canvas.getBoundingClientRect();
    return [
      Math.min(w, Math.max(0, ((e.clientX - b.left) * w) / b.width)),
      Math.min(h, Math.max(0, ((e.clientY - b.top) * h) / b.height)),
    ];
  };
  let dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  canvas.onpointerdown = (e) => {
    let a = pos(e),
      ds = points.map((p) => dist(a, p));
    drag = ds.indexOf(Math.min(...ds));
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = (e) => {
    if (drag < 0) return;
    points[drag] = pos(e);
    draw();
  };
  canvas.onpointerup = canvas.onpointercancel = () => (drag = -1);
  $("filter").onchange = $("turn").onchange = invalidate;
  $("full").onclick = () => reset();
  reset(0.04);
  $("make").onclick = async () => {
    invalidate();
    let v = seq;
    try {
      for (let i = 0; i < 4; i++) {
        let [x, y] = points[i],
          [u, t] = points[(i + 1) % 4],
          [a, b] = points[(i + 2) % 4];
        if ((u - x) * (b - y) - (t - y) * (a - x) <= 1)
          fail("Köşelerin sırasını kontrol et.");
      }
      let [A, B, C, D] = points,
        W = Math.round(Math.max(dist(A, B), dist(D, C))),
        H = Math.round(Math.max(dist(A, D), dist(B, C)));
      if (Math.min(W, H) < 10) fail("Daha geniş bir alan seç.");
      let [a, b] = A,
        [c, d] = B,
        [e, f] = C,
        [k, l] = D,
        dx = c - e,
        dy = d - f,
        ex = k - e,
        ey = l - f,
        tx = a - c + e - k,
        ty = b - d + f - l,
        det = dx * ey - ex * dy,
        p = (tx * ey - ex * ty) / det,
        q = (dx * ty - tx * dy) / det;
      let data = src.getContext("2d").getImageData(0, 0, w, h).data,
        rect = document.createElement("canvas");
      rect.width = W;
      rect.height = H;
      let cr = rect.getContext("2d"),
        o = cr.createImageData(W, H),
        pix = o.data,
        mode = idx("filter"),
        turn = idx("turn");
      for (let j = 0, i = 0; j < H; j++)
        for (let x = 0; x < W; x++, i += 4) {
          let u = (x + 0.5) / W,
            t = (j + 0.5) / H,
            z = 1 + p * u + q * t,
            X = (a + (c - a + p * c) * u + (k - a + q * k) * t) / z,
            Y = (b + (d - b + p * d) * u + (l - b + q * l) * t) / z;
          let m =
            4 *
            (Math.min(h - 1, Math.max(0, Math.floor(Y))) * w +
              Math.min(w - 1, Math.max(0, Math.floor(X))));
          if (mode) {
            let gray =
              data[m] * 0.299 + data[m + 1] * 0.587 + data[m + 2] * 0.114;
            pix[i] =
              pix[i + 1] =
              pix[i + 2] =
                mode === 1 ? gray : gray > 155 ? 255 : 0;
          } else {
            pix[i] = data[m];
            pix[i + 1] = data[m + 1];
            pix[i + 2] = data[m + 2];
          }
          pix[i + 3] = 255;
        }
      cr.putImageData(o, 0, 0);
      let out = document.createElement("canvas");
      out.width = turn % 2 ? H : W;
      out.height = turn % 2 ? W : H;
      let r = out.getContext("2d");
      r.translate(out.width / 2, out.height / 2);
      r.rotate((turn * Math.PI) / 2);
      r.drawImage(rect, -W / 2, -H / 2);
      let jpg = await encode(out, "jpeg", 0.95),
        pdf = await PDFDocument.create(),
        img = await pdf.embedJpg(await jpg.arrayBuffer()),
        scale = 842 / Math.max(out.width, out.height),
        width = out.width * scale,
        height = out.height * scale;
      pdf.addPage([width, height]).drawImage(img, { width, height });
      let bytes = await pdf.save();
      if (g !== generation || seq !== v) return;
      $("scanout").innerHTML =
        '<img id="previewDoc" alt="Düzeltilmiş belge" src="' +
        url(jpg) +
        '">' +
        fields(
          link(new Blob([bytes], { type: "application/pdf" }), "belge.pdf"),
          link(jpg, "belge.jpg"),
        );
      $("scanout").scrollIntoView({ block: "end" });
    } catch (e) {
      if (g === generation) report(e);
    }
  };
}

export { redact, recognize, scanner };
