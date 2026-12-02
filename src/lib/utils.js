// ฟังก์ชันช่วย: วันที่ (พ.ศ./บวกวัน/ต้นสัปดาห์) และการคำนวณ % เติบโต
import { TM } from "./config.js";
export const fd = (d) => {
  const [y, m, x] = d.split("-");
  return +x + " " + TM[m - 1] + " " + (+y + 543);
};
export const ad = (d, n) => {
  const t = new Date(d + "T00:00:00Z");
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
};
export const df = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
export const mon = (d) =>
  ad(d, -((new Date(d + "T00:00:00Z").getUTCDay() + 6) % 7));
export const gr = (a, b) => (b ? ((a - b) / b) * 100 : null);
