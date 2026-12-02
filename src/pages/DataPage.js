// หน้าจัดการข้อมูลคำขอ (เจ้าหน้าที่): ตาราง ค้นหา เพิ่ม/แก้ไข/ลบ — ฟอร์มตรงคอลัมน์ชีต
import { useState } from "react";
import { F, Modal } from "../components/ui.js";
import { BL, RN } from "../data/rows.js";
import { ADM, CASE, REQ, TYPE } from "../lib/config.js";
import { html } from "../lib/html.js";
import { fd } from "../lib/utils.js";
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

export function DataPage({ rows, setRows }) {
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
