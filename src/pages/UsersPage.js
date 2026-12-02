// หน้าจัดการผู้ใช้เจ้าหน้าที่: เพิ่ม แก้ไข เปิด/ปิดสถานะ
import { useState } from "react";
import { F, Modal } from "../components/ui.js";
import { html } from "../lib/html.js";
export function UsersPage({ users, setUsers, me }) {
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
