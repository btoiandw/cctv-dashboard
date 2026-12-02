// กราฟวงกลมสัดส่วน
import { html } from "../lib/html.js";
export function Donut({ d, title, sub }) {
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
