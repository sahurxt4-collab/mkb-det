# CIRCLE LAB — เครื่องคำนวณวงกลม 3 มิติ (ม.3)

เว็บแอปคำนวณเรื่องวงกลมที่มีภาพสามมิติแบบโต้ตอบได้: ปรับรัศมีและมุม แล้วเห็นทั้งรูปและผลคำนวณเปลี่ยนไปพร้อมกัน

| หน้า | สิ่งที่ทำได้ |
|---|---|
| 01 สนามทดลอง 3 มิติ | หมุน/ซูมวงกลม 3 มิติ, ปรับรัศมี (0.5–10) และมุมที่จุดศูนย์กลาง (1–360°), เปิด/ปิดองค์ประกอบ, “คลี่เส้นรอบวงออก” ให้เห็นว่า C ≈ 3.14 × d, ตารางพิกัด 1 ช่อง = 1 หน่วยตามสเกลจริง |
| 02 เครื่องคำนวณ | 13 โหมด (C, A จาก r/d; r, d จาก C/A; ส่วนโค้ง; เซกเตอร์; มุมที่จุดศูนย์กลางจาก L หรือ S; มุมในส่วนโค้ง) พร้อมสูตร ตัวแปร การแทนค่าทีละขั้น และคำตอบ |
| 03 สำรวจสูตร | สูตร 9 เรื่อง พร้อมคำอธิบายตัวแปร ตัวอย่างที่ปรับค่าได้ และไฮไลต์ส่วนที่เกี่ยวข้องในฉาก 3 มิติ |
| 04 แบบฝึกหัด | สุ่มโจทย์ 10 ข้อจากคลัง 17 แบบ (ตัวเลขสุ่มใหม่ทุกครั้ง) ตรวจทันที มีเฉลยและคะแนน |

ค่า π เลือกได้ 3 แบบ: ติดค่า π (ค่าตรง เช่น 10π พร้อมค่าประมาณ), π ≈ 3.14, หรือ π ละเอียด (Math.PI)
และกรอกค่าเป็นพหุคูณของ π ได้ (เช่น C = 10π ให้กรอก 10)

## การใช้งาน

```bash
npm install
npm run dev        # เปิดที่ http://localhost:5173
npm run build      # ตรวจชนิด (TypeScript) + สร้างไฟล์ใน dist/
npm test           # ทดสอบสูตรคำนวณ ตัวแก้โจทย์ คลังโจทย์ และเรขาคณิตของฉาก
```

**เปิดได้ทันทีไม่ต้องติดตั้ง:** ดาวน์โหลดไฟล์ `standalone/circle-lab.html` (ไฟล์เดียว รวมทุกอย่างไว้แล้ว) แล้วดับเบิลคลิกเปิดในเบราว์เซอร์ สร้างใหม่ได้ด้วย `npm run build:standalone`

ไฟล์ใน `dist/` เป็นเว็บแบบ static เปิดผ่านเว็บเซิร์ฟเวอร์ใดก็ได้ (ตั้ง `base: './'` ไว้แล้ว)

## โครงสร้าง (for developers)

- `src/utils/circleMath.ts` — every formula, with validation (throws `CircleMathError`, never returns NaN)
- `src/utils/circleSolver.ts` — calculator modes → formula, variables, LaTeX steps, answer (exact / 3.14 / Math.PI)
- `src/utils/liveFormulas.ts`, `formatNumber.ts` — live formula chains, rounding, fractions, π multiples
- `src/components/geometry/` — React Three Fiber scene (`CircleScene`), pure geometry (`sceneMath`),
  DOM labels projected each frame (`SceneLabels`; replaces drei `<Html>`, which breaks on unmount under React 19)
- `src/features/{playground,calculator,formulas,practice}` — the four pages
- `src/data/formulas.ts`, `src/data/questions.ts` — formula reference and randomised question generators

Stack: React 19 · TypeScript · Vite · Three.js · React Three Fiber · Drei · Tailwind CSS 4 · Framer Motion · Lucide · KaTeX.
