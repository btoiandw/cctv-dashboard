// ส่วนประกอบ UI พื้นฐาน: Modal และ F (label + ช่องกรอก)
import { html } from "../lib/html.js";
export const Modal = ({ title, onClose, children, w }) =>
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
export const F = (l, c) =>
  html`<label className="fld"><span>${l}</span>${c}</label>`;
