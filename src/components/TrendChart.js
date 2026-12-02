// กราฟแท่ง 3D / กราฟเส้น ตามช่วงเวลา (รายเดือน/รายสัปดาห์) พร้อมตัวเลขและ tooltip
import { useState, useMemo } from "react";
import { TM } from "../lib/config.js";
import { html } from "../lib/html.js";
import { ad, mon } from "../lib/utils.js";
export function TrendChart({ R, from, to }) {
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
