# ระบบสถิติผู้ใช้บริการห้อง CCTV

React (Vite) + Google Sheet เป็นฐานข้อมูล ผ่าน Google Apps Script

| หน้า | ใคร | ทำอะไรได้ |
|---|---|---|
| ภาพรวม (Dashboard) | ทุกคน ไม่ต้อง login | ดูสถิติ เลือกช่วงวันที่ — ได้เฉพาะข้อมูลที่ไม่ระบุตัวบุคคล |
| จัดการข้อมูล | เจ้าหน้าที่ | ดู ค้นหา เพิ่ม แก้ไข ลบ ครบทุกคอลัมน์ของชีต |
| จัดการผู้ใช้ | เจ้าหน้าที่ | เพิ่ม แก้ไข เปิด/ปิดสถานะ |

## โครงสร้าง
```
backend/Code.gs   Apps Script (API + ล็อกอิน + อ่าน/เขียนชีต)
src/App.js        หน้าจอและ component ทั้งหมด (React + htm ไม่ต้องใช้ JSX)
src/api.js        เรียก Apps Script
src/styles.css    ธีม Claymorphism (สว่าง/มืด)
```

## ติดตั้ง
1. **ชีต**: ใช้ Google Sheet เดิม แถวแรกต้องเป็นหัวคอลัมน์เหล่านี้ (ลำดับสลับได้)
   `ลำดับ, request_number, submit_date, request_type, police_doc_number, requester_type, otherInput, requester_name, incident_date, Column 19, incident_time, case_about, otherCase, review_result, cam_res, cam_no, resInstant, admin, remarks`
   ถ้าแท็บข้อมูลไม่ชื่อ `รายงานผู้ใช้บริการ` และไม่ใช่แท็บแรก ให้แก้ค่า `DATA_SHEET` ใน Code.gs
2. **Backend**: ในชีตเลือก *Extensions → Apps Script* วางโค้ด `backend/Code.gs` →
   *Deploy → New deployment → Web app* → Execute as: **Me** · Who has access: **Anyone** → คัดลอก URL (ลงท้าย `/exec`)
   - ครั้งแรกที่มีคนเรียก ระบบสร้างชีต `users` (ซ่อนไว้) และผู้ใช้ `admin` / `admin1234` ให้อัตโนมัติ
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
