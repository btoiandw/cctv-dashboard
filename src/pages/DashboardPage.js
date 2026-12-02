// หน้า Dashboard สาธารณะ: ตัวกรองวันที่ KPI กราฟ วงกลม ตารางล่าสุด
import { useState } from "react";
import { Donut } from "../components/Donut.js";
import { Bd, KpiCard } from "../components/KpiCard.js";
import { TrendChart } from "../components/TrendChart.js";
import { RN } from "../data/rows.js";
import { CAM, CASE, COL, CT, RCOL, REQ, TYPE } from "../lib/config.js";
import { html } from "../lib/html.js";
import { ad, df, fd } from "../lib/utils.js";
export function DashboardPage({ rows }) {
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
          html`<${KpiCard} key=${t} oc=${oc}
            >${ic}
            <div>
              <div className="mu">${t}</div>
              <div className="v">${f(R)}</div>
              <${Bd} a=${f(R)} b=${f(P)} /></div
          ><//>`,
      )}
    </div>
    <${TrendChart} R=${R} from=${from} to=${to} />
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
