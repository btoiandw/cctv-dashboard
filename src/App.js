// แกนหลักของแอป: state, เส้นทาง (hash), การล็อกอิน, ซิงก์ข้อมูลกับ Apps Script
import { useState, useEffect } from "react";
import { api, hasApi } from "./api.js";
import { LoginModal } from "./components/LoginModal.js";
import { SEED } from "./data/seed.js";
import { CAM, CT } from "./lib/config.js";
import { html } from "./lib/html.js";
import { ROUTES } from "./routes.js";
export default function App() {
  const [rows, setRows] = useState(SEED),
    [users, setUsers] = useState([]),
    [me, setMe] = useState(null),
    [tk, setTk] = useState(null),
    [lg, setLg] = useState(false),
    [st, setSt] = useState(hasApi ? "loading" : "demo"),
    [busy, setBusy] = useState(false),
    [err, setErr] = useState("");
  const hp = () =>
    (ROUTES.find((r) => r.id === location.hash.slice(1)) || ROUTES[0]).id;
  const [pg, setPg] = useState(hp),
    go = (p) => {
      location.hash = p;
    };
  const loadPub = async () => {
    try {
      setRows(await api("public"));
      setSt("live");
    } catch (e) {
      setSt("error");
    }
  };
  const loadAll = async (t) => {
    const [r, u] = await Promise.all([
      api("rows", { token: t }),
      api("users", { token: t }),
    ]);
    setRows(r);
    setUsers(u);
  };
  useEffect(() => {
    const f = () => setPg(hp());
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  useEffect(() => {
    if (hasApi) loadPub();
  }, []);
  const logout = () => {
    setMe(null);
    setTk(null);
    setUsers([]);
    go("dashboard");
    if (hasApi) loadPub();
  };
  const login = async (x) => {
    setLg(false);
    setTk(x.token);
    setMe({ u: x.u, name: x.name });
    setBusy(true);
    try {
      await loadAll(x.token);
      go("data");
    } catch (e) {
      setErr(e.message);
    }
    setBusy(false);
  };
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const run = async (f) => {
    setBusy(true);
    setErr("");
    try {
      await f();
      await loadAll(tk);
    } catch (e) {
      if (/หมดเวลา/.test(e.message)) logout();
      setErr(e.message);
    }
    setBusy(false);
  };
  const saveRows = (next) =>
    run(async () => {
      for (const r of next) {
        const o = rows.find((x) => x.id === r.id);
        if (!o || !same(o, r)) await api("saveRow", { token: tk, row: r });
      }
      for (const o of rows)
        if (!next.some((r) => r.id === o.id))
          await api("deleteRow", { token: tk, id: o.id });
    });
  const saveUsers = (next) =>
    run(async () => {
      for (const u of next) {
        const o = users.find((x) => x.u === u.u);
        if (!o || !same(o, u)) await api("saveUser", { token: tk, user: u });
      }
    });
  const th = () => {
    const e = document.documentElement,
      d = e.dataset.theme
        ? e.dataset.theme === "dark"
        : matchMedia("(prefers-color-scheme:dark)").matches;
    e.dataset.theme = d ? "light" : "dark";
  };
  const nb = (p, l) =>
    html`<button
      key=${p}
      className=${"btn " + (pg === p ? "on" : "")}
      onClick=${() => go(p)}
    >
      ${l}
    </button>`;
  const fo = rows.filter((r) => r.found).length,
    route = ROUTES.find((r) => r.id === pg) || ROUTES[0],
    ctx = { rows, setRows: saveRows, users, setUsers: saveUsers, me };
  return html`<div className="wrap">
    <div className="top">
      <div>
        <h1>สถิติห้อง CCTV</h1>
        <p className="mu" style=${{ margin: "14px 0 0" }}>
          รายงานผู้ใช้บริการขอดูและขอสำเนาภาพจากกล้องวงจรปิด ปี 2569
        </p>
      </div>
      <nav>
        ${ROUTES.filter((r) => !r.staff || me).map((r) =>
          nb(r.id, r.label),
        )}${me
          ? html`<button className="btn" onClick=${logout}>
              ออกจากระบบ (${me.u})
            </button>`
          : html`<button className="btn p" onClick=${() => setLg(true)}>
              เจ้าหน้าที่เข้าสู่ระบบ
            </button>`}<button
          className="btn"
          onClick=${th}
          aria-label="สลับธีม"
        >
          🌓
        </button>
      </nav>
    </div>
    <div className="pills" style=${{ marginBottom: 18 }}>
      <span className="glass pill">คำขอสะสม <b>${rows.length}</b></span
      ><span className="glass pill"
        >พบภาพ
        <b>${rows.length ? Math.round((fo / rows.length) * 100) : 0}%</b></span
      ><span className="glass pill">กล้องทั้งระบบ <b>${CT}</b> ตัว</span
      ><span className="glass pill">5 ระยะ: ${CAM.join(" / ")}</span>
    </div>
    ${st === "demo"
      ? html`<p className="mu">
          โหมดสาธิต: ยังไม่ได้ตั้งค่า VITE_API_URL
          จึงแสดงข้อมูลตัวอย่างที่มากับโปรเจค (ดู README)
        </p>`
      : st === "error"
        ? html`<p className="err">
            เชื่อมต่อ Google Sheet ไม่ได้ กำลังแสดงข้อมูลตัวอย่าง
          </p>`
        : null}
    ${err ? html`<p className="err">${err}</p>` : null}${busy
      ? html`<p className="mu">กำลังดำเนินการ…</p>`
      : null}
    ${route.staff && !me
      ? html`<div className="clay card">
          <h3>หน้านี้สำหรับเจ้าหน้าที่</h3>
          <p className="mu">เข้าสู่ระบบเพื่อจัดการข้อมูล</p>
          <button className="btn p" onClick=${() => setLg(true)}>
            เข้าสู่ระบบ
          </button>
        </div>`
      : html`<${route.Page} ...${ctx} />`}
    ${lg
      ? html`<${LoginModal} onOk=${login} onClose=${() => setLg(false)} />`
      : null}
    <p className="mu" style=${{ marginTop: 28 }}>
      ข้อมูลจาก Google Sheet ผ่าน Apps Script ·
      ข้อมูลส่วนบุคคลและรายละเอียดคดีเปิดดูได้เฉพาะเจ้าหน้าที่ที่เข้าสู่ระบบ
    </p>
  </div>`;
}
