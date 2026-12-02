// หน้าต่างเข้าสู่ระบบเจ้าหน้าที่
import { useState } from "react";
import { api } from "../api.js";
import { F, Modal } from "./ui.js";
import { html } from "../lib/html.js";
export function LoginModal({ onOk, onClose }) {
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
