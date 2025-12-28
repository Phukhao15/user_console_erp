# User Console สำหรับ Frappe/ERPNext

User Console คือหน้า Custom Page สำหรับ Frappe/ERPNext ที่ใช้แสดง Dashboard เพื่อดูการใช้งานล่าสุดของผู้ใช้ (Users) ช่วยให้ผู้ดูแลระบบ (Administrator) สามารถติดตามการ Login, Logout และการทำงานอื่นๆ ได้แบบ Real-time

## คุณสมบัติ (Features)

- **กรองช่วงวันที่ (Date Range Filtering)**: เลือกวันที่เริ่มต้นและสิ้นสุดเพื่อกรองดู Log การใช้งาน
- **ดูการใช้งานล่าสุด (Latest Activity View)**: แสดงกิจกรรมล่าสุดของแต่ละ User
- **ข้อมูลละเอียด (Detailed Information)**: แสดงชื่อ User, อีเมล, เวลา Login ล่าสุด, เวลาที่ Active ล่าสุด, ประเภทการทำงาน (Operation), หัวข้อ (Subject), สถานะ (Status), และเวลาที่บันทึก (Log Timestamp)
- **รีเฟรชอัตโนมัติ (Auto-Refresh)**: มีโหมด Auto-Refresh ที่จะดึงข้อมูลใหม่ทุกๆ 30 วินาที
- **แสดงสถานะด้วยสี (Visual Status Indicators)**: 
  - การ Login จะแสดงเป็นสีเขียว
  - สถานะ Failed จะแสดงเป็นสีแดง
- **ตารางข้อมูล (Data Table)**: ใช้ `frappe-datatable` ในการแสดงผลแบบ Grid ที่สวยงามและตอบสนองได้ดี

## ภาพหน้าจอ (Screenshot)

![User Console Interface](./pic.jpg)

## การติดตั้ง (Installation)

1.  Copy ไฟล์ `user_console.js` และ `user_console.html` (ถ้ามี หรือใช้ content ในไฟล์นั้น) ไปยังโฟลเดอร์ page ของ App คุณ (เช่น `[app_name]/[app_name]/page/user_console/`)
2.  Copy ไฟล์ `user_console.py` ไปยังโฟลเดอร์เดียวกัน
3.  ตรวจสอบให้แน่ใจว่าได้สร้าง Page ใน Frappe/ERPNext โดยใช้ชื่อว่า `user-console` แล้ว
4.  ในไฟล์ Python มีการกำหนดรายการผู้ใช้ที่มีสิทธิ์ (`authorized_users`) คุณอาจจะต้องแก้ไขส่วนนี้ในไฟล์ `user_console.py`:
    ```python
    authorized_users = ["Administrator", "your_email@example.com", ...]
    ```

## วิธีการใช้งาน (Usage)

1.  ไปที่หน้า **User Console** ในระบบ ERPNext/Frappe Desk ของคุณ
2.  เลือก **Start Date** และ **End Date** ที่ต้องการดูข้อมูล
3.  คลิกปุ่ม **Get Latest Activity** เพื่อโหลดข้อมูล
4.  ติ๊กเลือก **Auto-Refresh** หากต้องการให้ข้อมูลอัปเดตอัตโนมัติทุกๆ 30 วินาที
