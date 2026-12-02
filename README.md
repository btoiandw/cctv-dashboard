# ระบบสถิติผู้ใช้บริการห้อง CCTV

React (Vite) + Google Sheet เป็นฐานข้อมูล ผ่าน Google Apps Script

| หน้า | ใคร | ทำอะไรได้ |
|---|---|---|
| ภาพรวม (Dashboard) | ทุกคน ไม่ต้อง login | ดูสถิติ เลือกช่วงวันที่ — ได้เฉพาะข้อมูลที่ไม่ระบุตัวบุคคล |
| จัดการข้อมูล | เจ้าหน้าที่ | ดู ค้นหา เพิ่ม แก้ไข ลบ ครบทุกคอลัมน์ของชีต |
| จัดการผู้ใช้ | เจ้าหน้าที่ | เพิ่ม แก้ไข เปิด/ปิดสถานะ |

## โครงสร้าง
```
backend/Code.gs            Apps Script (API + ล็อกอิน + อ่าน/เขียนชีต)
src/
  main.js                  จุดเริ่มต้น
  App.js                   แกนหลัก: state, ล็อกอิน, ซิงก์ข้อมูล, เมนู
  routes.js                รายการหน้า/เมนู (เพิ่มหน้าใหม่ที่นี่)
  api.js                   เรียก Apps Script
  pages/                   DashboardPage · DataPage · UsersPage
  components/              KpiCard · TrendChart · Donut · LoginModal · ui (Modal, F)
  lib/                     config (ป้ายชื่อ/สี/จำนวนกล้อง) · utils (วันที่) · html
  data/                    rows (โครงสร้างแถว) · seed (ข้อมูลตัวอย่างโหมดสาธิต)
  styles/                  theme (สี) · base · ui · dashboard
```

## วิธีแก้ไข / เพิ่มเติม
| ต้องการ | แก้ที่ |
|---|---|
| เพิ่มหน้าใหม่ | สร้าง `src/pages/XxxPage.js` (รับ props `rows, setRows, users, setUsers, me`) แล้วเพิ่ม 1 บรรทัดใน `src/routes.js` (`staff:true` = เฉพาะเจ้าหน้าที่) |
| เพิ่มคอลัมน์ในชีต | `data/rows.js` (เพิ่มค่าเริ่มต้นใน `BL`) → ฟอร์ม/ตารางใน `pages/DataPage.js` → `readRows` และ `saveRow` ใน `backend/Code.gs` |
| แก้ป้ายชื่อ/ตัวเลือก (ประเภทคำขอ เหตุ ผู้รับผิดชอบ) | `lib/config.js` และตัวแปร `M` ใน `Code.gs` ให้ตรงกัน |
| เพิ่มกราฟ/การ์ดใน Dashboard | สร้างไฟล์ใน `components/` แล้ว import ใช้ใน `pages/DashboardPage.js` |
| เปลี่ยนสี/ธีม | `styles/theme.css` |

## ติดตั้ง
1. **ชีต**: ใช้ Google Sheet เดิม แถวแรกต้องเป็นหัวคอลัมน์เหล่านี้ (ลำดับสลับได้)
   `ลำดับ, request_number, submit_date, request_type, police_doc_number, requester_type, otherInput, requester_name, incident_date, Column 19, incident_time, case_about, otherCase, review_result, cam_res, cam_no, resInstant, admin, remarks`
   ถ้าแท็บข้อมูลไม่ชื่อ `รายงานผู้ใช้บริการ` และไม่ใช่แท็บแรก ให้แก้ค่า `DATA_SHEET` ใน Code.gs
2. **Backend**: ในชีตเลือก *Extensions → Apps Script* วางโค้ด `backend/Code.gs` →
   *Deploy → New deployment → Web app* → Execute as: **Me** · Who has access: **Anyone** → คัดลอก URL (ลงท้าย `/exec`)
   - ชีต `users` (ซ่อนไว้) และผู้ใช้ `admin` / `admin1234` จะถูกสร้างเมื่อมีการล็อกอินครั้งแรก หรือสร้างทันทีโดยเลือกฟังก์ชัน `setup` ในตัวแก้ไข Apps Script แล้วกด Run (อนุญาตสิทธิ์ครั้งแรก)
   - ดูชีตที่ซ่อน: เมนู *ดู (View) → ชีตที่ซ่อนอยู่ (Hidden sheets) → users* (หน้าเว็บสาธารณะไม่ทำให้ชีตนี้ถูกสร้าง)
3. **Frontend**
   ```bash
   cp .env.example .env      # ใส่ URL จากข้อ 2 ใน VITE_API_URL
   npm install
   npm run dev               # ทดสอบ
   npm run build             # ได้โฟลเดอร์ dist นำไปโฮสต์ (Netlify / Vercel / GitHub Pages)
   ```
   ไม่ตั้ง `VITE_API_URL` จะเปิดในโหมดสาธิต (ข้อมูลตัวอย่าง อ่านอย่างเดียว)
4. **เปลี่ยนรหัสผ่าน admin ทันที** ที่หน้า “จัดการผู้ใช้” (อย่างน้อย 8 ตัวอักษร)

## ความปลอดภัย
- Dashboard สาธารณะได้รับเฉพาะ: วันที่ยื่น ประเภทคำขอ ผู้ขอ(ประเภท) ประเภทเหตุ ผล ผู้รับผิดชอบ ระยะกล้อง — ไม่มีชื่อ เลขหนังสือ หรือรายละเอียดคดี
- ข้อมูลเต็มและการแก้ไขต้องมี token จากการ login (หมดอายุ 6 ชม.) ตรวจที่ฝั่ง Apps Script ทุกครั้ง
- รหัสผ่านเก็บเป็น SHA-256 + salt ล็อกชั่วคราว 10 นาทีเมื่อใส่ผิด 5 ครั้ง
- ข้อจำกัด: Apps Script เหมาะกับงานขนาดเล็ก/กลาง หน่วยงานที่ต้องการความปลอดภัยสูงควรย้ายไป backend ที่มี HTTPS + audit log
- ค่าที่ขึ้นต้นด้วย `= + @` จะถูกบังคับเป็นข้อความ กันสูตรแฝงในชีต
- วันที่ในชีตรองรับทั้ง `5 ม.ค. 26`, `4/2/2026` และปี พ.ศ.; เขียนกลับตามรูปแบบเดิมของชีต

## เผยแพร่บน GitHub Pages
1. สร้าง repository แบบ **Public** บน GitHub (Pages ฟรีใช้ได้กับ repo สาธารณะ) แล้ว push โค้ดขึ้น branch `main`
2. *Settings → Pages → Source* เลือก **GitHub Actions**
3. *Settings → Secrets and variables → Actions → Variables → New repository variable* ชื่อ `VITE_API_URL` ค่า = URL ของ Apps Script (ลงท้าย `/exec`)
4. ทุกครั้งที่ push เข้า `main` ระบบ build และเผยแพร่ให้อัตโนมัติ ดูสถานะที่แท็บ *Actions* ลิงก์เว็บ: `https://<ชื่อผู้ใช้>.github.io/<ชื่อ repo>/`
- อย่า commit ไฟล์ `.env` (อยู่ใน .gitignore แล้ว) และ **เปลี่ยนรหัสผ่าน admin ก่อนเผยแพร่** เพราะ repo สาธารณะเห็นรหัสเริ่มต้นใน README/Code.gs
- เมื่อแก้ Code.gs ให้ใช้ *Deploy → Manage deployments → Edit → New version* เพื่อให้ URL เดิมไม่เปลี่ยน
