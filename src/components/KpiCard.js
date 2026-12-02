// การ์ด KPI (เอียงตามเมาส์) และป้าย % เติบโต
import { useRef } from "react";
import { html } from "../lib/html.js";
import { gr } from "../lib/utils.js";
export function KpiCard({ children, oc }) {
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

export function Bd({ a, b }) {
  const g = gr(a, b);
  return g === null
    ? html`<span className="bd nu">ไม่มีช่วงเทียบ</span>`
    : html`<span className=${"bd " + (g >= 0 ? "up" : "dn")}
        >${(g >= 0 ? "+" : "") + g.toFixed(1)}%</span
      >`;
}
