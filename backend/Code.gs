/** Backend: Google Apps Script ผูกกับ Google Sheet (Extensions > Apps Script) */
const DATA_SHEET = "รายงานผู้ใช้บริการ",
  USER_SHEET = "users",
  TZ = "Asia/Bangkok";
const TM = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];
const M = {
  type: {
    v: "ขอดูภาพจากกล้อง CCTV",
    c: "ขอสำเนาภาพจากกล้อง CCTV",
    b: "ขอดูและสำเนาภาพจากกล้อง CCTV",
  },
  req: {
    P: "ประชาชนในเขตพื้นที่",
    O: "ประชาชนนอกเขตพื้นที่",
    C: "เจ้าหน้าที่ตำรวจ",
    I: "บริษัทประกัน",
  },
  cs: { a: "อุบัติเหตุ", t: "ลักทรัพย์", l: "ทรัพย์สินสูญหาย", x: "อื่นๆ" },
  adm: { b: "บิว", t: "เติ้ล", o: "อื่นๆ" },
};
const SS = () => SpreadsheetApp.getActive(),
  pad = (n) => ("0" + n).slice(-2);
const dataSheet = () => SS().getSheetByName(DATA_SHEET) || SS().getSheets()[0];
const rev = (m, t, d) =>
  Object.keys(m).find((k) => m[k] === String(t).trim()) || d;

function doPost(e) {
  let r;
  try {
    const q = JSON.parse(e.postData.contents);
    r = { ok: true, data: route(q) };
  } catch (err) {
    r = { ok: false, error: String(err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(
    ContentService.MimeType.JSON,
  );
}
function route(q) {
  switch (q.action) {
    case "public":
      return readRows()
        .filter((o) => o.date)
        .map((o) => ({
          id: o.id,
          date: o.date,
          type: o.type,
          req: o.req,
          cs: o.cs,
          found: o.found,
          adm: o.adm,
          cams: o.cams,
        })); // ไม่มีข้อมูลส่วนบุคคล
    case "login":
      return login(q.u, q.p);
    case "rows":
      auth(q.token);
      return readRows();
    case "saveRow":
      auth(q.token);
      return saveRow(q.row);
    case "deleteRow":
      auth(q.token);
      return delRow(q.id);
    case "users":
      auth(q.token);
      return readUsers().map((u) => ({ u: u.u, name: u.name, on: u.on }));
    case "saveUser":
      return saveUser(q.user, auth(q.token));
    default:
      throw new Error("unknown action");
  }
}

/* ---------- วันที่: รองรับ "5 ม.ค. 26", "4/2/2026", Date ---------- */
function pDate(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, "yyyy-MM-dd");
  const s = String(v || "").trim();
  let m, d, mo, y;
  if ((m = s.match(/^(\d{1,2})\s+(\S+)\s+(\d{2,4})$/))) {
    d = +m[1];
    mo = TM.indexOf(m[2]) + 1;
    y = +m[3];
  } else if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/))) {
    d = +m[1];
    mo = +m[2];
    y = +m[3];
  } else return "";
  if (!mo) return "";
  if (y < 100) y += 2000;
  else if (y > 2400) y -= 543;
  return y + "-" + pad(mo) + "-" + pad(d);
}
const fShort = (i) => {
  const [y, m, d] = i.split("-");
  return +d + " " + TM[m - 1] + " " + y.slice(2);
};
const fDMY = (i) => {
  if (!i) return "";
  const [y, m, d] = i.split("-");
  return +d + "/" + +m + "/" + y;
};

function hdr(sh) {
  const h = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0],
    ix = {};
  h.forEach((n, i) => (ix[String(n).trim()] = i));
  return { h, ix };
}
function readRows() {
  const sh = dataSheet(),
    n = sh.getLastRow();
  if (n < 2) return [];
  const { ix } = hdr(sh);
  const v = sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues(),
    g = (r, k) => (ix[k] === undefined ? "" : r[ix[k]]),
    out = [];
  v.forEach((r, i) => {
    if (!g(r, "request_number") && !g(r, "submit_date")) return;
    const t = String(g(r, "request_type"));
    out.push({
      id: i + 1,
      rn: String(g(r, "request_number")),
      date: pDate(g(r, "submit_date")),
      type: t.includes("ดูและสำเนา") ? "b" : t.includes("สำเนา") ? "c" : "v",
      doc: String(g(r, "police_doc_number")),
      req: rev(M.req, g(r, "requester_type"), "P"),
      oth: String(g(r, "otherInput")),
      name: String(g(r, "requester_name")),
      d2: pDate(g(r, "incident_date")),
      d3: pDate(g(r, "Column 19")),
      tm: String(g(r, "incident_time")),
      cs: rev(M.cs, g(r, "case_about"), "x"),
      oc: String(g(r, "otherCase")),
      found: String(g(r, "review_result")).trim() === "พบ" ? 1 : 0,
      cams: [...new Set(String(g(r, "cam_res")).match(/[1-5]/g) || [])]
        .sort()
        .join(""),
      cn: String(g(r, "cam_no")),
      rs: String(g(r, "resInstant")),
      adm: rev(M.adm, g(r, "admin"), "o"),
      rm: String(g(r, "remarks")),
    });
  });
  return out;
}

function saveRow(o) {
  if (!o || !/^\d{4}-\d{2}-\d{2}$/.test(o.date))
    throw new Error("วันที่ยื่นคำขอไม่ถูกต้อง");
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = dataSheet(),
      { h, ix } = hdr(sh),
      last = sh.getLastRow(),
      isNew = !(o.id >= 1 && o.id + 1 <= last),
      rn = isNew ? last + 1 : o.id + 1;
    const row = isNew
      ? new Array(h.length).fill("")
      : sh.getRange(rn, 1, 1, h.length).getValues()[0];
    const set = (k, v) => {
      if (ix[k] !== undefined) row[ix[k]] = v;
    };
    const tx = (s) => {
      s = String(s == null ? "" : s).slice(0, 500);
      return /^[=+@]/.test(s) ? "'" + s : s;
    };
    if (isNew) set("ลำดับ", last);
    set(
      "request_number",
      tx(o.rn) || last + "/" + ((new Date().getFullYear() + 543) % 100),
    );
    set("submit_date", fShort(o.date));
    set("request_type", M.type[o.type] || M.type.v);
    set("police_doc_number", tx(o.doc));
    set("requester_type", M.req[o.req] || M.req.C);
    set("otherInput", tx(o.oth));
    set("requester_name", tx(o.name));
    set("incident_date", /^\d{4}-\d{2}-\d{2}$/.test(o.d2) ? fDMY(o.d2) : "");
    set("Column 19", /^\d{4}-\d{2}-\d{2}$/.test(o.d3) ? fDMY(o.d3) : "");
    set("incident_time", tx(o.tm));
    set("case_about", M.cs[o.cs] || M.cs.x);
    set("otherCase", tx(o.oc));
    set("review_result", o.found ? "พบ" : "ไม่พบ");
    set(
      "cam_res",
      [...new Set(String(o.cams).match(/[1-5]/g) || [])].sort().join(", "),
    );
    set("cam_no", tx(o.cn));
    set("resInstant", tx(o.rs));
    set("admin", M.adm[o.adm] || M.adm.o);
    set("remarks", tx(o.rm));
    ["submit_date", "incident_date", "Column 19", "incident_time"].forEach(
      (k) => {
        if (ix[k] !== undefined)
          sh.getRange(rn, ix[k] + 1).setNumberFormat("@");
      },
    );
    sh.getRange(rn, 1, 1, h.length).setValues([row]);
    return true;
  } finally {
    lock.releaseLock();
  }
}
function delRow(id) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sh = dataSheet();
    if (!(id >= 1 && id + 1 <= sh.getLastRow()))
      throw new Error("ไม่พบแถวข้อมูล");
    sh.deleteRow(id + 1);
    return true;
  } finally {
    lock.releaseLock();
  }
}

/* ---------- ผู้ใช้ + การเข้าสู่ระบบ (เก็บ hash+salt ในชีต users ที่ซ่อนไว้) ---------- */
const hash = (p, s) =>
  Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s + p)
    .map((b) => ("0" + (b & 255).toString(16)).slice(-2))
    .join("");
function uSheet() {
  let s = SS().getSheetByName(USER_SHEET);
  if (!s) {
    s = SS().insertSheet(USER_SHEET);
    s.appendRow(["u", "name", "hash", "salt", "on"]);
    const salt = Utilities.getUuid();
    s.appendRow(["admin", "ผู้ดูแลระบบ", hash("admin1234", salt), salt, true]);
    s.hideSheet();
  }
  return s;
}
const readUsers = () =>
  uSheet()
    .getDataRange()
    .getValues()
    .slice(1)
    .filter((r) => r[0])
    .map((r) => ({
      u: String(r[0]),
      name: String(r[1]),
      hash: r[2],
      salt: String(r[3]),
      on: r[4] === true || String(r[4]).toLowerCase() === "true",
    }));
function login(u, p) {
  u = String(u || "").trim();
  const c = CacheService.getScriptCache(),
    k = "f:" + u.slice(0, 50);
  if (+c.get(k) >= 5)
    throw new Error("เข้าสู่ระบบผิดหลายครั้ง กรุณารอ 10 นาที");
  const x = readUsers().find((z) => z.u === u);
  if (!x || hash(String(p), x.salt) !== x.hash) {
    c.put(k, String((+c.get(k) || 0) + 1), 600);
    throw new Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  }
  if (!x.on) throw new Error("บัญชีนี้ถูกปิดใช้งาน ติดต่อผู้ดูแลระบบ");
  c.remove(k);
  const t = Utilities.getUuid() + Utilities.getUuid();
  c.put("t:" + t, x.u, 21600);
  return { token: t, u: x.u, name: x.name };
}
function auth(t) {
  const u = CacheService.getScriptCache().get("t:" + t);
  if (!u) throw new Error("หมดเวลาเข้าสู่ระบบ กรุณาเข้าสู่ระบบใหม่");
  const x = readUsers().find((z) => z.u === u);
  if (!x || !x.on) throw new Error("หมดเวลาเข้าสู่ระบบ (บัญชีถูกปิด)");
  return u;
}
function saveUser(x, me) {
  const u = String(x.u || "").trim(),
    name = String(x.name || "").trim(),
    p = String(x.p || "");
  if (!/^[A-Za-z0-9_.-]{3,30}$/.test(u))
    throw new Error("ชื่อผู้ใช้ใช้ได้เฉพาะ a-z 0-9 _ . - (3-30 ตัว)");
  if (!name) throw new Error("กรุณากรอกชื่อ-สกุล");
  if (p && p.length < 8) throw new Error("รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร");
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const s = uSheet(),
      v = s.getDataRange().getValues(),
      i = v.findIndex((r, j) => j > 0 && String(r[0]) === u),
      salt = Utilities.getUuid();
    if (i < 0) {
      if (!p) throw new Error("ผู้ใช้ใหม่ต้องกำหนดรหัสผ่าน");
      s.appendRow([u, name, hash(p, salt), salt, x.on !== false]);
      return true;
    }
    if (u === me && !x.on) throw new Error("ปิดใช้งานบัญชีของตัวเองไม่ได้");
    const r = v[i];
    r[1] = name;
    r[4] = !!x.on;
    if (p) {
      r[2] = hash(p, salt);
      r[3] = salt;
    }
    s.getRange(i + 1, 1, 1, 5).setValues([r.slice(0, 5)]);
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** รันครั้งเดียวจากตัวแก้ไข Apps Script (เลือกฟังก์ชัน setup แล้วกด Run) เพื่อสร้างชีต users + ผู้ใช้ admin ทันที */
function setup() {
  uSheet();
  Logger.log("สร้างชีต users แล้ว (ซ่อนอยู่: เมนู ดู > ชีตที่ซ่อนอยู่)");
}
