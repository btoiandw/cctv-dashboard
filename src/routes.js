// เส้นทาง/เมนูของแอป
import { DashboardPage } from "./pages/DashboardPage.js";
import { DataPage } from "./pages/DataPage.js";
import { UsersPage } from "./pages/UsersPage.js";
// เพิ่มหน้าใหม่: สร้างไฟล์ใน pages/ แล้วเพิ่มหนึ่งบรรทัดที่นี่ (staff:true = เฉพาะเจ้าหน้าที่)
// ทุกหน้าได้รับ props: rows, setRows, users, setUsers, me
export const ROUTES = [
  { id: "dashboard", label: "ภาพรวม", staff: false, Page: DashboardPage },
  { id: "data", label: "จัดการข้อมูล", staff: true, Page: DataPage },
  { id: "users", label: "จัดการผู้ใช้", staff: true, Page: UsersPage },
];
