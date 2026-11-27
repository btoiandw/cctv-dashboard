import React, { useState, useMemo, useEffect, useRef } from "react";
import htm from "htm";
import { api, hasApi } from "./api.js";
const html = htm.bind(React.createElement);
const RAW =
  "0105vOa1t1 0105cOa1t1 0106vPa1b1 0107bCt0b- 0112vPa1b34 0112bCx1b4 0116vPa1o4 0120cOa1b4 0122vOa1t3 0123bPa0b- 0126bCa1b13 0121cOa1b3 0127vOl1b2 0130bIa1o1 0202vCt1t2 0205bCl0b- 0205bCx1b1234 0216vOa1b2 0217cOa1b2 0219bCl0b- 0224bCx0b- 0302vOa1t1 0305vPl0b2 0316bCx1t2 0317vPa1b1 0324vPt1b2 0324bCa1b4 0402vPx1o1 0408bCx1b1 0416bCa1b2 0422bCa1b4 0422bOx0b- 0427bCx0b- 0430cCx1t1 0505vOa1o4 0512vPt1o1 0518bCx1t13 0519cOt1o1 0521bCa1o1 0529bCx1t4 0602bCt1o14 0604bOa1b1 0616vPl1t23 0616bCt1t4 0618vPx1b1 0622vPa1o5 0625bCa1b1 0626bCt1b145 0626bCa1b4 0629bOl1t45 0630bCl0t- 0701bCl1o3 0707bPa1t15 0713bCx1o15 0720vOa1b14 0720vIa1b5 0720vOa1b5 0721bIa1t1 0721bCa1b5 0723bCl1t5 0723bCl1t5 0727bCa1t1 0727vPa1t2 0727vOa1t2 0731bOa1b4 0731vOa0t- 0803bOx1b1 0804bCt1b5 0804vCa1b3 0805bCx1b1 0805bCa1t5 0805bCt0b- 0806bCa1o2 0807bCa1b5 0807bCt1b4 0810bPa1t3 0810vOa1t5 0811vOl1b345 0814bPa1b4 0814bCa1b12 0819vOl1t1 0820vPx0b- 0820vOa1b1 0820bPx1o13 0824bCa1b5 0831bOa1o4 0831vPl1o4 0901bCt1b124 0903vIa1b4 0911bCx1b2345 0915vOl0b- 0916vPx0b- 0917bCt1t234 0917vCt0t- 0922vPa0o- 0923vCa1t2 0923vPx0t- 0923bCa1t4 0924bCx1t345 1001bCa1t4 1005bCa1t3 1005vOa1t2 1007bCx1t234 1007bOa1b2 1009bCx1t234 1009bOx1b45 1012bCx1t345 1014bCa1t1 1019vCl0t- 1019vCt1t3 1020vPa0t- 1020bCa0t- 1021bCx1b5 1030vCx0o-".split(
    " ",
  );
const BL = {
    rn: "",
    doc: "",
    oth: "",
    name: "",
    d2: "",
    d3: "",
    tm: "",
    oc: "",
    cn: "",
    rs: "",
    rm: "",
  },
  RN = (r) => r.rn || r.id + "/69";
const SEED = RAW.map((s, i) => ({
  ...BL,
  id: i + 1,
  date: "2026-" + s.slice(0, 2) + "-" + s.slice(2, 4),
  type: s[4],
  req: s[5],
  cs: s[6],
  found: +s[7],
  adm: s[8],
  cams: s.slice(9) === "-" ? "" : s.slice(9),
}));
const TYPE = { v: "ขอดูภาพ", c: "ขอสำเนาภาพ", b: "ดูและสำเนาภาพ" },
  REQ = {
    P: "ประชาชนในเขตพื้นที่",
    O: "ประชาชนนอกเขตพื้นที่",
    C: "เจ้าหน้าที่ตำรวจ",
    I: "บริษัทประกัน",
  },
  CASE = { a: "อุบัติเหตุ", t: "ลักทรัพย์", l: "ทรัพย์สินสูญหาย", x: "อื่นๆ" },
  ADM = { b: "บิว", t: "เติ้ล", o: "อื่นๆ" };
const COL = { a: "var(--b)", t: "var(--c)", l: "var(--v)", x: "var(--m)" },
  RCOL = { P: "var(--m)", O: "var(--b)", C: "var(--v)", I: "var(--c)" };
const CAM = [72, 82, 79, 80, 80],
  CT = CAM.reduce((a, b) => a + b);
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
const fd = (d) => {
  const [y, m, x] = d.split("-");
  return +x + " " + TM[m - 1] + " " + (+y + 543);
};
const ad = (d, n) => {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
const df = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const mon = (d) => ad(d, -((new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7));
const store = (k, d) => {
  try {
    const v = localStorage.getItem(k);
    return v ? JSON.parse(v) : d;
  } catch (e) {
    return d;
  }
};
const put = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) {}
};
const gr = (a, b) => (b ? ((a - b) / b) * 100 : null);

function Tilt({ children, oc }) {
  const r = useRef();
  const mv = (e) => {
    const b = r.current.getBoundingClientRect(),
      x = (e.clientX - b.left) / b.width - 0.5,
      y = (e.clientY - b.top) / b.height - 0.5;
    r.current.style.transform = `perspective(700px) rotateX(${-y * 3}deg) rotateY(${x * 4}deg) translateY(-2px)`;
  };
  return html`<div
    ref=${r}
    className="clay kpi"
    onMouseMove=${mv}
    onMouseLeave=${() => (r.current.style.transform = "")}
  >
    <div className="orb" style=${{ "--oc": oc }}>${children[0]}</div>
    ${children[1]}
  </div>`;
}

function Bd({ a, b }) {
  const g = gr(a, b);
  return g === null
    ? html`<span className="bd nu">ไม่มีช่วงเทียบ</span>`
    : html`<span className=${"bd " + (g >= 0 ? "up" : "dn")}
        >${(g >= 0 ? "+" : "") + g.toFixed(1)}%</span
      >`;
}

function Chart({ R, from, to }) {
  const [mode, setMode] = useState("bar"),
    [gp, setGp] = useState("m"),
    [hv, setHv] = useState(null);
  const G = useMemo(() => {
    const ks = [];
    if (gp === "m") {
      let y = +from.slice(0, 4),
        m = +from.slice(5, 7),
        k;
      while (
        (k = y + "-" + String(m).padStart(2, "0")) <= to.slice(0, 7) &&
        ks.length < 60
      ) {
        ks.push(k);
        if (++m > 12) {
          m = 1;
          y++;
        }
      }
    } else {
      for (let d = mon(from); d <= to && ks.length < 60; d = ad(d, 7))
        ks.push(d);
    }
    const o = ks.map((k) => ({
      k,
      l:
        gp === "m"
          ? TM[+k.slice(5) - 1]
          : +k.slice(8) + " " + TM[+k.slice(5, 7) - 1],
      t: 0,
      f: 0,
    }));
    R.forEach((r) => {
      const x = o.find(
        (z) => z.k === (gp === "m" ? r.date.slice(0, 7) : mon(r.date)),
      );
      if (x) {
        x.t++;
        x.f += r.found;
      }
    });
    return o;
  }, [R, from, to, gp]);
  const H = 300,
    pl = 36,
    pb = 30,
    pt = 26,
    n = G.length || 1,
    W = Math.max(760, pl + 10 + n * 38),
    st = (W - pl - 10) / n,
    mx = Math.max(4, Math.ceil(Math.max(0, ...G.map((g) => g.t)) / 4) * 4),
    Y = (v) => H - pb - (v / mx) * (H - pb - pt),
    cx = (i) => pl + st * i + st / 2;
  const bw = Math.min(st * 0.32, 30),
    d = 7;
  const Bar = (x, v, c, hd) => {
    const y = Y(v),
      h = H - pb - y;
    if (!v) return null;
    return html`<g
      ><polygon
        points=${`${x + bw},${y} ${x + bw + d},${y - d * 0.6} ${x + bw + d},${y + h - d * 0.6} ${x + bw},${y + h}`}
        fill=${c}
      /><polygon
        points=${`${x + bw},${y} ${x + bw + d},${y - d * 0.6} ${x + bw + d},${y + h - d * 0.6} ${x + bw},${y + h}`}
        fill="#000"
        opacity=".12"
      /><polygon
        points=${`${x},${y} ${x + d},${y - d * 0.6} ${x + bw + d},${y - d * 0.6} ${x + bw},${y}`}
        fill="#fff"
        opacity=".3"
      /><rect x=${x} y=${y} width=${bw} height=${h} rx="3" fill=${c} /><rect
        x=${x}
        y=${y}
        width=${bw * 0.35}
        height=${h}
        rx="3"
        fill="#fff"
        opacity=".1"
      /><text
        x=${x + bw / 2 + d / 2}
        y=${y - d * 0.6 - 5}
        textAnchor="middle"
        fontSize="11"
        fontWeight="600"
        fill="var(--tx)"
        >${v}</text
      ></g
    >`;
  };
  const path = (k) =>
    G.map((g, i) => `${i ? "L" : "M"}${cx(i)},${Y(g[k])}`).join(" ");
  const h = hv !== null && G[hv];
  return html`<div className="clay card" style=${{ marginBottom: 20 }}>
    <div
      className="row"
      style=${{ justifyContent: "space-between", marginBottom: 8 }}
    >
      <div>
        <h3 style=${{ margin: 0 }}>คำขอใช้บริการตามช่วงเวลา</h3>
        <span className="mu">แท่งสีน้ำเงิน = ทั้งหมด, สีเขียว = พบภาพ</span>
      </div>
      <div className="row">
        <button
          className=${"btn " + (mode === "bar" ? "on" : "")}
          onClick=${() => setMode("bar")}
        >
          แท่ง 3D</button
        ><button
          className=${"btn " + (mode === "line" ? "on" : "")}
          onClick=${() => setMode("line")}
        >
          เส้น</button
        ><button
          className=${"btn " + (gp === "m" ? "on" : "")}
          onClick=${() => setGp("m")}
        >
          รายเดือน</button
        ><button
          className=${"btn " + (gp === "w" ? "on" : "")}
          onClick=${() => setGp("w")}
        >
          รายสัปดาห์
        </button>
      </div>
    </div>
    <div className="tw">
      <div className="chart" style=${{ minWidth: W > 760 ? W : null }}>
        ${h
          ? html`<div
              className="tip clay"
              style=${{
                left: Math.min(88, Math.max(12, (cx(hv) / W) * 100)) + "%",
              }}
            >
              <b>${gp === "m" ? "เดือน" : "สัปดาห์เริ่ม"} ${h.l}</b
              ><br />ทั้งหมด ${h.t} · พบภาพ ${h.f}
            </div>`
          : null}
        <svg viewBox=${`0 0 ${W} ${H}`} role="img" aria-label="กราฟคำขอ">
          ${[0, 1, 2, 3, 4].map(
            (i) =>
              html`<g key=${i}
                ><line
                  x1=${pl}
                  x2=${W - 6}
                  y1=${Y((mx / 4) * i)}
                  y2=${Y((mx / 4) * i)}
                  stroke="var(--ln)"
                /><text
                  x=${pl - 8}
                  y=${Y((mx / 4) * i) + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--mu)"
                  >${(mx / 4) * i}</text
                ></g
              >`,
          )}
          ${mode === "bar"
            ? G.map(
                (g, i) =>
                  html`<g
                    key=${g.k}
                    opacity=${hv === null || hv === i ? 1 : 0.55}
                    >${Bar(cx(i) - bw - 3, g.t, "var(--b)", hv === i)}${Bar(
                      cx(i) + 3,
                      g.f,
                      "var(--m)",
                      hv === i,
                    )}</g
                  >`,
              )
            : html`<g
                ><path
                  d=${path("t")}
                  transform="translate(5,6)"
                  fill="none"
                  stroke="var(--b)"
                  strokeWidth="5"
                  opacity=".12"
                  strokeLinejoin="round"
                /><path
                  d=${path("f")}
                  transform="translate(5,6)"
                  fill="none"
                  stroke="var(--m)"
                  strokeWidth="5"
                  opacity=".12"
                  strokeLinejoin="round"
                /><path
                  d=${path("t")}
                  fill="none"
                  stroke="var(--b)"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                /><path
                  d=${path("f")}
                  fill="none"
                  stroke="var(--m)"
                  strokeWidth="4"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />${G.map(
                  (g, i) =>
                    html`<g key=${g.k}
                      ><circle
                        cx=${cx(i)}
                        cy=${Y(g.t)}
                        r=${hv === i ? 7 : 4.5}
                        fill="var(--b)"
                        stroke="#fff"
                        strokeWidth="2" /><circle
                        cx=${cx(i)}
                        cy=${Y(g.f)}
                        r=${hv === i ? 7 : 4.5}
                        fill="var(--m)"
                        stroke="#fff"
                        strokeWidth="2"
                    /></g>`,
                )}</g
              >`}
          ${G.map(
            (g, i) =>
              html`<g key=${"x" + g.k}
                >${i % (st < 50 ? 2 : 1) === 0
                  ? html`<text
                      x=${cx(i)}
                      y=${H - 8}
                      textAnchor="middle"
                      fontSize="11"
                      fill="var(--mu)"
                      >${g.l}</text
                    >`
                  : null}<rect
                  x=${pl + st * i}
                  y="0"
                  width=${st}
                  height=${H - pb}
                  fill="transparent"
                  onMouseEnter=${() => setHv(i)}
                  onMouseLeave=${() => setHv(null)}
                  onTouchStart=${() => setHv(i)}
              /></g>`,
          )}
        </svg>
      </div>
    </div>
  </div>`;
}

function Donut({ d, title, sub }) {
  const T = d.reduce((a, b) => a + b.v, 0),
    r = 42,
    C = 2 * Math.PI * r;
  let acc = 0;
  return html`<div className="clay card dnut">
    <h3 style=${{ alignSelf: "flex-start" }}>${title}</h3>
    <svg viewBox="0 0 120 120" role="img" aria-label=${title}>
      <circle
        cx="60"
        cy="60"
        r=${r}
        fill="none"
        stroke="var(--ln)"
        strokeWidth="12"
      />
      ${d.map((s) => {
        const l = T ? (s.v / T) * C : 0,
          o = acc;
        acc += l;
        return l
          ? html`<circle
              key=${s.l}
              cx="60"
              cy="60"
              r=${r}
              fill="none"
              stroke=${s.c}
              strokeWidth="12"
              strokeDasharray=${Math.max(l - 1.5, 0.5) + " " + C}
              strokeDashoffset=${-o}
              transform="rotate(-90 60 60)"
            />`
          : null;
      })}
      <text
        x="60"
        y="58"
        textAnchor="middle"
        fontSize="22"
        fontWeight="700"
        fill="var(--tx)"
      >
        ${T}
      </text>
      <text x="60" y="74" textAnchor="middle" fontSize="9" fill="var(--mu)">
        ${sub}
      </text>
    </svg>
    <ul className="lg" style=${{ width: "100%" }}>
      ${d.map(
        (s) =>
          html`<li key=${s.l}>
            <i style=${{ background: s.c }}></i>${s.l}<b>${s.v}</b>
          </li>`,
      )}
    </ul>
  </div>`;
}

function Dash({ rows }) {
  const ds = rows.map((r) => r.date).sort(),
    mn = ds[0] || "2026-01-01",
    mx = ds[ds.length - 1] || "2026-12-31";
  const [from, setFrom] = useState(mn),
    [to, setTo] = useState(mx);
  const R = rows.filter((r) => r.date >= from && r.date <= to),
    len = df(from, to) + 1,
    P = rows.filter((r) => r.date >= ad(from, -len) && r.date <= ad(from, -1));
  const cnt = (a, f) => a.filter(f).length,
    fo = cnt(R, (r) => r.found),
    rate = R.length ? Math.round((fo / R.length) * 100) : 0;
  const K = [
    ["📋", "คำขอทั้งหมด", (r) => r.length, "rgba(91,141,239,.16)"],
    ["🔍", "ตรวจพบภาพ", (r) => cnt(r, (x) => x.found), "rgba(63,182,139,.16)"],
    [
      "👮",
      "คำขอจากตำรวจ",
      (r) => cnt(r, (x) => x.req === "C"),
      "rgba(139,123,216,.16)",
    ],
    [
      "💾",
      "ขอสำเนาภาพ",
      (r) => cnt(r, (x) => x.type !== "v"),
      "rgba(238,130,119,.16)",
    ],
  ];
  const pre = (l, a, b) =>
    html`<button
      className="btn"
      onClick=${() => {
        setFrom(a);
        setTo(b);
      }}
    >
      ${l}
    </button>`;
  const bc = (M, k) =>
    Object.entries(M).map(([x, l]) => ({
      l,
      v: cnt(R, (r) => r[k] === x),
      c: (k === "cs" ? COL : RCOL)[x],
    }));
  const rc = 2 * Math.PI * 46,
    recent = [...R]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .slice(0, 8);
  return html`<div>
    <div className="clay row filters">
      <b>ช่วงวันที่</b
      ><input
        type="date"
        value=${from}
        max=${to}
        onChange=${(e) => setFrom(e.target.value || mn)}
        aria-label="จากวันที่"
      /><span className="mu">ถึง</span
      ><input
        type="date"
        value=${to}
        min=${from}
        onChange=${(e) => setTo(e.target.value || mx)}
        aria-label="ถึงวันที่"
      />${pre("ทั้งหมด", mn, mx)}${pre("30 วันล่าสุด", ad(mx, -29), mx)}${pre(
        "90 วันล่าสุด",
        ad(mx, -89),
        mx,
      )}<span className="mu">เทียบกับช่วงก่อนหน้า ${len} วัน</span>
    </div>
    <div className="grid g4">
      ${K.map(
        ([ic, t, f, oc]) =>
          html`<${Tilt} key=${t} oc=${oc}
            >${ic}
            <div>
              <div className="mu">${t}</div>
              <div className="v">${f(R)}</div>
              <${Bd} a=${f(R)} b=${f(P)} /></div
          ><//>`,
      )}
    </div>
    <${Chart} R=${R} from=${from} to=${to} />
    <div className="grid g4">
      <${Donut} title="ประเภทเหตุ" sub="คำขอ" d=${bc(CASE, "cs")} /><${Donut}
        title="ผู้ยื่นคำขอ"
        sub="คำขอ"
        d=${bc(REQ, "req")}
      />
      <div className="clay card dnut">
        <h3 style=${{ alignSelf: "flex-start" }}>อัตราการตรวจพบภาพ</h3>
        <svg viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="var(--ln)"
            strokeWidth="14"
          />
          <circle
            cx="60"
            cy="60"
            r="46"
            fill="none"
            stroke="var(--m)"
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray=${(rc * rate) / 100 + " " + rc}
            transform="rotate(-90 60 60)"
          />
          <text
            x="60"
            y="68"
            textAnchor="middle"
            fontSize="26"
            fontWeight="700"
            fill="var(--tx)"
          >
            ${rate}%
          </text>
        </svg>
        <ul className="lg" style=${{ width: "100%" }}>
          <li><i style=${{ background: "var(--m)" }}></i>พบภาพ<b>${fo}</b></li>
          <li>
            <i style=${{ background: "var(--ln)" }}></i>ไม่พบภาพ<b
              >${R.length - fo}</b
            >
          </li>
        </ul>
      </div>
      <div className="clay card">
        <h3>การใช้กล้องแต่ละระยะ</h3>
        <p className="mu" style=${{ marginTop: -6 }}>กล้องทั้งหมด ${CT} ตัว</p>
        ${CAM.map((c, i) => {
          const u = cnt(R, (r) => r.cams.includes(i + 1));
          return html`<div key=${i} style=${{ marginBottom: 12 }}>
            <div
              className="row"
              style=${{ justifyContent: "space-between", fontSize: 13 }}
            >
              <span>ระยะ ${i + 1} · ${c} ตัว</span><b>${u} คำขอ</b>
            </div>
            <div className="bar">
              <i
                style=${{ width: (R.length ? (u / R.length) * 100 : 0) + "%" }}
              ></i>
            </div>
          </div>`;
        })}
      </div>
    </div>
    <div className="clay card">
      <h3>คำขอล่าสุด</h3>
      <div className="tw">
        <table>
          <thead>
            <tr>
              <th>เลขที่</th>
              <th>วันที่ยื่น</th>
              <th>ประเภท</th>
              <th>ผู้ขอ</th>
              <th>เหตุ</th>
              <th>ผล</th>
              <th>กล้องระยะ</th>
            </tr>
          </thead>
          <tbody>
            ${recent.map(
              (r) =>
                html`<tr key=${r.id}>
                  <td>${RN(r)}</td>
                  <td>${fd(r.date)}</td>
                  <td>${TYPE[r.type]}</td>
                  <td>${REQ[r.req]}</td>
                  <td>
                    <span className="tag" style=${{ background: COL[r.cs] }}
                      >${CASE[r.cs]}</span
                    >
                  </td>
                  <td>
                    <span className=${"bd " + (r.found ? "up" : "dn")}
                      >${r.found ? "พบภาพ" : "ไม่พบ"}</span
                    >
                  </td>
                  <td>${r.cams ? r.cams.split("").join(", ") : "-"}</td>
                </tr>`,
            )}
          </tbody>
        </table>
      </div>
      ${recent.length
        ? null
        : html`<p className="mu">
            ไม่มีคำขอในช่วงวันที่ที่เลือก ลองกดปุ่ม “ทั้งหมด”
          </p>`}
    </div>
  </div>`;
}

const Modal = ({ title, onClose, children, w }) =>
  html`<div
    className="ov"
    onMouseDown=${(e) => e.target === e.currentTarget && onClose()}
  >
    <div
      className="clay md"
      style=${w ? { width: w } : null}
      role="dialog"
      aria-label=${title}
    >
      <h3 style=${{ fontSize: 20 }}>${title}</h3>
      ${children}
    </div>
  </div>`;
const F = (l, c) => html`<label className="fld"><span>${l}</span>${c}</label>`;

function Login({ users, onOk, onClose }) {
  const [u, setU] = useState(""),
    [p, setP] = useState(""),
    [e, setE] = useState("");
  const go = async () => {
    try {
      onOk(await api("login", { u: u.trim(), p }));
    } catch (e) {
      setE(e.message);
    }
  };
  return html`<${Modal} title="เข้าสู่ระบบเจ้าหน้าที่" onClose=${onClose}
    >${e ? html`<p className="err">${e}</p>` : null}${F(
      "ชื่อผู้ใช้",
      html`<input
        value=${u}
        onChange=${(x) => setU(x.target.value)}
        autofocus
      />`,
    )}${F(
      "รหัสผ่าน",
      html`<input
        type="password"
        value=${p}
        onChange=${(x) => setP(x.target.value)}
        onKeyDown=${(x) => x.key === "Enter" && go()}
      />`,
    )}
    <div className="row">
      <button className="btn p" onClick=${go}>เข้าสู่ระบบ</button
      ><button className="btn" onClick=${onClose}>ยกเลิก</button>
    </div><//
  >`;
}

function RowForm({ r, onSave, onClose, nx }) {
  const [f, setF] = useState(
    r || {
      ...BL,
      rn: nx + "/69",
      date: "2026-11-26",
      type: "v",
      req: "C",
      cs: "a",
      found: 1,
      adm: "b",
      cams: "",
    },
  );
  const T = (l, k, t) =>
    F(
      l,
      html`<input
        type=${t || "text"}
        value=${f[k] || ""}
        onChange=${set(k)}
      />`,
    );
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const sel = (k, o) =>
    html`<select value=${f[k]} onChange=${set(k)}>
      ${Object.entries(o).map(
        ([v, l]) => html`<option key=${v} value=${v}>${l}</option>`,
      )}
    </select>`;
  const ok = () =>
    f.date &&
    onSave({
      ...f,
      found: +f.found,
      cams: [...new Set(String(f.cams).match(/[1-5]/g) || [])].sort().join(""),
    });
  return html`<${Modal}
    title=${r ? "แก้ไขคำขอ " + RN(r) : "เพิ่มคำขอใหม่"}
    onClose=${onClose}
    w="min(780px,100%)"
    ><div className="fg">
      ${T("request_number · เลขที่คำขอ", "rn")}${T(
        "submit_date · วันที่ยื่นคำขอ",
        "date",
        "date",
      )}${F("request_type · ประเภทคำขอ", sel("type", TYPE))}${T(
        "police_doc_number · เลขหนังสือตำรวจ",
        "doc",
      )}${F("requester_type · ผู้ยื่นคำขอ", sel("req", REQ))}${T(
        "otherInput · ผู้ยื่นเพิ่มเติม (ถ้ามี)",
        "oth",
      )}${T("requester_name · ชื่อผู้ขอ", "name")}${T(
        "incident_date · วันที่เกิดเหตุ",
        "d2",
        "date",
      )}${T("Column 19 · วันที่เกิดเหตุสิ้นสุด", "d3", "date")}${T(
        "incident_time · เวลาเกิดเหตุ (เช่น 13.00-15.00)",
        "tm",
      )}${F("case_about · เรื่อง/ประเภทเหตุ", sel("cs", CASE))}${T(
        "otherCase · รายละเอียดเหตุ",
        "oc",
      )}${F(
        "review_result · ผลการตรวจสอบ",
        sel("found", { 1: "พบ", 0: "ไม่พบ" }),
      )}${T("cam_res · กล้องระยะที่พบ (เช่น 1,3)", "cams")}${T(
        "cam_no · หมายเลขกล้อง (เช่น 2-3,74-76)",
        "cn",
      )}${T("resInstant · ผลโดยย่อ", "rs")}${F(
        "admin · ผู้รับผิดชอบ",
        sel("adm", ADM),
      )}${T("remarks · หมายเหตุ", "rm")}
    </div>
    <div className="row">
      <button className="btn p" onClick=${ok}>บันทึก</button
      ><button className="btn" onClick=${onClose}>ยกเลิก</button>
    </div><//
  >`;
}

function Data({ rows, setRows }) {
  const [q, setQ] = useState(""),
    [pg, setPg] = useState(0),
    [ed, setEd] = useState(null),
    [dl, setDl] = useState(null);
  const L = [...rows]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .filter(
        (r) =>
          !q ||
          [
            RN(r),
            fd(r.date),
            TYPE[r.type],
            REQ[r.req],
            CASE[r.cs],
            r.name,
            r.doc,
            r.oc,
            r.rm,
          ]
            .join(" ")
            .includes(q),
      ),
    N = 15,
    pages = Math.max(1, Math.ceil(L.length / N)),
    p = Math.min(pg, pages - 1);
  const save = (f) => {
    setRows(
      f.id
        ? rows.map((r) => (r.id === f.id ? f : r))
        : [...rows, { ...f, id: Math.max(0, ...rows.map((r) => r.id)) + 1 }],
    );
    setEd(null);
  };
  return html`<div className="clay card">
    <div
      className="row"
      style=${{ justifyContent: "space-between", marginBottom: 14 }}
    >
      <h3 style=${{ margin: 0 }}>จัดการข้อมูลคำขอ (${rows.length} รายการ)</h3>
      <div className="row">
        <input
          placeholder="ค้นหา เช่น อุบัติเหตุ, ตำรวจ"
          value=${q}
          onChange=${(e) => {
            setQ(e.target.value);
            setPg(0);
          }}
        /><button className="btn p" onClick=${() => setEd({})}>
          + เพิ่มคำขอ
        </button>
      </div>
    </div>
    <div className="tw">
      <table style=${{ minWidth: 1500 }}>
        <thead>
          <tr>
            <th>เลขที่คำขอ</th>
            <th>วันที่ยื่น</th>
            <th>ประเภทคำขอ</th>
            <th>เลขหนังสือตำรวจ</th>
            <th>ผู้ขอ</th>
            <th>ชื่อผู้ขอ</th>
            <th>วันที่เกิดเหตุ</th>
            <th>เวลา</th>
            <th>เรื่อง</th>
            <th>ผล</th>
            <th>ระยะ</th>
            <th>กล้อง</th>
            <th>ผลโดยย่อ</th>
            <th>ผู้รับผิดชอบ</th>
            <th>หมายเหตุ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${L.slice(p * N, p * N + N).map(
            (r) =>
              html`<tr key=${r.id}>
                <td>${RN(r)}</td>
                <td>${fd(r.date)}</td>
                <td>${TYPE[r.type]}</td>
                <td>${r.doc || "-"}</td>
                <td>${REQ[r.req]}${r.oth ? " " + r.oth : ""}</td>
                <td>${r.name || "-"}</td>
                <td>${r.d2 ? fd(r.d2) : "-"}${r.d3 ? " – " + fd(r.d3) : ""}</td>
                <td>${r.tm || "-"}</td>
                <td>${CASE[r.cs]}${r.oc ? ": " + r.oc : ""}</td>
                <td>${r.found ? "พบ" : "ไม่พบ"}</td>
                <td>${r.cams || "-"}</td>
                <td>${r.cn || "-"}</td>
                <td>${r.rs || "-"}</td>
                <td>${ADM[r.adm]}</td>
                <td>${r.rm || "-"}</td>
                <td>
                  <div className="row" style=${{ flexWrap: "nowrap" }}>
                    <button className="btn" onClick=${() => setEd(r)}>
                      แก้ไข</button
                    >${dl === r.id
                      ? html`<button
                          className="btn d"
                          onClick=${() => {
                            setRows(rows.filter((x) => x.id !== r.id));
                            setDl(null);
                          }}
                        >
                          ยืนยันลบ
                        </button>`
                      : html`<button
                          className="btn d"
                          onClick=${() => setDl(r.id)}
                        >
                          ลบ
                        </button>`}
                  </div>
                </td>
              </tr>`,
          )}
        </tbody>
      </table>
    </div>
    <div
      className="row"
      style=${{ justifyContent: "space-between", marginTop: 14 }}
    >
      <span className="mu">หน้า ${p + 1} จาก ${pages}</span>
      <div className="row">
        <button
          className="btn"
          disabled=${p === 0}
          onClick=${() => setPg(p - 1)}
        >
          ก่อนหน้า</button
        ><button
          className="btn"
          disabled=${p >= pages - 1}
          onClick=${() => setPg(p + 1)}
        >
          ถัดไป
        </button>
      </div>
    </div>
    ${ed
      ? html`<${RowForm}
          r=${ed.id ? ed : null}
          nx=${Math.max(0, ...rows.map((r) => r.id)) + 1}
          onSave=${save}
          onClose=${() => setEd(null)}
        />`
      : null}
  </div>`;
}

function Users({ users, setUsers, me }) {
  const [ed, setEd] = useState(null),
    [er, setEr] = useState("");
  const save = () => {
    const f = ed;
    if (!f.u.trim() || !f.name.trim() || (!f.old && !f.p))
      return setEr("กรอกชื่อผู้ใช้ ชื่อ และรหัสผ่านให้ครบ");
    if (!f.old && users.some((x) => x.u === f.u.trim()))
      return setEr("ชื่อผู้ใช้นี้มีอยู่แล้ว");
    const v = { u: f.u.trim(), p: f.p, name: f.name.trim(), on: f.on };
    setUsers(f.old ? users.map((x) => (x.u === f.old ? v : x)) : [...users, v]);
    setEd(null);
    setEr("");
  };
  const tg = (u) =>
    setUsers(users.map((x) => (x.u === u.u ? { ...x, on: !x.on } : x)));
  return html`<div className="clay card">
    <div
      className="row"
      style=${{ justifyContent: "space-between", marginBottom: 14 }}
    >
      <h3 style=${{ margin: 0 }}>จัดการผู้ใช้เจ้าหน้าที่</h3>
      <button
        className="btn p"
        onClick=${() => {
          setEr("");
          setEd({ u: "", name: "", p: "", on: true });
        }}
      >
        + เพิ่มผู้ใช้
      </button>
    </div>
    <div className="tw">
      <table>
        <thead>
          <tr>
            <th>ชื่อผู้ใช้</th>
            <th>ชื่อ-สกุล</th>
            <th>สถานะ</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${users.map(
            (u) =>
              html`<tr key=${u.u}>
                <td>${u.u}</td>
                <td>${u.name}</td>
                <td>
                  <span className=${"bd " + (u.on ? "up" : "dn")}
                    >${u.on ? "ใช้งาน" : "ปิดใช้งาน"}</span
                  >
                </td>
                <td>
                  <div className="row">
                    <button
                      className="btn"
                      onClick=${() => {
                        setEr("");
                        setEd({ ...u, p: "", old: u.u });
                      }}
                    >
                      แก้ไข</button
                    ><button
                      className="btn"
                      disabled=${u.u === me.u}
                      onClick=${() => tg(u)}
                    >
                      ${u.on ? "ปิดใช้งาน" : "เปิดใช้งาน"}
                    </button>
                  </div>
                </td>
              </tr>`,
          )}
        </tbody>
      </table>
    </div>
    ${ed
      ? html`<${Modal}
          title=${ed.old ? "แก้ไขผู้ใช้" : "เพิ่มผู้ใช้ใหม่"}
          onClose=${() => setEd(null)}
          >${er ? html`<p className="err">${er}</p>` : null}${F(
            "ชื่อผู้ใช้",
            html`<input
              value=${ed.u}
              disabled=${!!ed.old}
              onChange=${(e) => setEd({ ...ed, u: e.target.value })}
            />`,
          )}${F(
            "ชื่อ-สกุล",
            html`<input
              value=${ed.name}
              onChange=${(e) => setEd({ ...ed, name: e.target.value })}
            />`,
          )}${F(
            "รหัสผ่าน",
            html`<input
              type="password"
              placeholder=${ed.old ? "เว้นว่างหากไม่เปลี่ยน" : ""}
              value=${ed.p}
              onChange=${(e) => setEd({ ...ed, p: e.target.value })}
            />`,
          )}
          <div className="row">
            <button className="btn p" onClick=${save}>บันทึก</button
            ><button className="btn" onClick=${() => setEd(null)}>
              ยกเลิก
            </button>
          </div><//
        >`
      : null}
  </div>`;
}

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
    ["data", "users"].includes(location.hash.slice(1))
      ? location.hash.slice(1)
      : "dashboard";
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
      className=${"btn " + (pg === p ? "on" : "")}
      onClick=${() => go(p)}
    >
      ${l}
    </button>`;
  const fo = rows.filter((r) => r.found).length;
  return html`<div className="wrap">
    <div className="top">
      <div>
        <h1>สถิติห้อง CCTV</h1>
        <p className="mu" style=${{ margin: "14px 0 0" }}>
          รายงานผู้ใช้บริการขอดูและขอสำเนาภาพจากกล้องวงจรปิด ปี 2569
        </p>
      </div>
      <nav>
        ${nb("dashboard", "ภาพรวม")}${me
          ? html`${nb("data", "จัดการข้อมูล")}${nb(
                "users",
                "จัดการผู้ใช้",
              )}<button className="btn" onClick=${logout}>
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
    ${pg === "dashboard"
      ? html`<${Dash} rows=${rows} />`
      : !me
        ? html`<div className="clay card">
            <h3>หน้านี้สำหรับเจ้าหน้าที่</h3>
            <p className="mu">เข้าสู่ระบบเพื่อจัดการข้อมูล</p>
            <button className="btn p" onClick=${() => setLg(true)}>
              เข้าสู่ระบบ
            </button>
          </div>`
        : pg === "data"
          ? html`<${Data} rows=${rows} setRows=${saveRows} />`
          : html`<${Users} users=${users} setUsers=${saveUsers} me=${me} />`}
    ${lg
      ? html`<${Login}
          users=${users}
          onOk=${login}
          onClose=${() => setLg(false)}
        />`
      : null}
    <p className="mu" style=${{ marginTop: 28 }}>
      ข้อมูลจาก Google Sheet ผ่าน Apps Script ·
      ข้อมูลส่วนบุคคลและรายละเอียดคดีเปิดดูได้เฉพาะเจ้าหน้าที่ที่เข้าสู่ระบบ
    </p>
  </div>`;
}
