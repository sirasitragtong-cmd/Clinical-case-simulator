---
lang: th-TH
---

# สิทธิ์ส่วนกลางของ MCS ในโครงการ web-soap-a7b43

ฐานข้อมูลที่ตั้งค่าไว้คือ Cloud Firestore `(default)` ผู้ดูแลที่ได้รับสิทธิ์ MCS สามารถเขียนประกาศที่ผู้เรียนซึ่งเข้าสู่ระบบอ่านได้จากคนละอุปกรณ์ ผู้เรียนที่เข้าสู่ระบบด้วยบัญชีถาวรสามารถบันทึกการอ่านของตนเองได้ 8 บท โดยเก็บเฉพาะเวลาที่อ่านจบ

| ตำแหน่ง | สิทธิ์ที่ให้ |
| --- | --- |
| `mcs_roles/{uid}` | ผู้ใช้ที่เข้าสู่ระบบอ่านเอกสารของตัวเองได้ การให้หรือถอนสิทธิ์ทำผ่าน IAM |
| `mcs_announcements/current` | บัญชีที่เข้าสู่ระบบอ่านประกาศปัจจุบันได้ ผู้ดูแล MCS ที่ยืนยันอีเมลและลงชื่อเข้าด้วยอีเมลและรหัสผ่านในเซสชันปัจจุบันสร้าง แก้ไข หรือลบได้ |
| `mcs_profiles/{uid}/reading/{exerciseId}` | บัญชีถาวรอ่านรายการของตัวเองและบันทึกการอ่านบทนั้นเป็นครั้งแรกได้ |
| `mcs_profiles/{uid}/clinical_v2/{exerciseId}` | บัญชีถาวรดูผลจบเคสผู้ป่วยรุ่นใหม่นี้ของตนเองได้ เมื่อจบครั้งแรกในแต่ละเคส ระบบรับเฉพาะฟิลด์ `completedAt` ที่ใช้เวลาฝั่งเซิร์ฟเวอร์ |
| `user_attempts/{attemptId}` | คงกฎเดิมของ Clinical Case Simulator ตามไฟล์ต้นทางทุกบรรทัด |

เคสผู้ป่วยใช้รหัสแบบฝึก 8 รหัสชุดเดียวกับบทอ่านเดิม โดยบันทึกผลใน `clinical_v2` แยกจาก `reading` ผู้ที่เคยอ่านจบเริ่มฝึกเคสรุ่นใหม่ได้ตั้งแต่ต้น บัญชีอื่นรวมถึงผู้ดูแล MCS เปิดผลของผู้อื่นจากหน้าเว็บไม่ได้ เจ้าของผลทำเคสซ้ำเพื่อฝึกได้ เวลาจบที่บันทึกครั้งแรกจะแก้ไขหรือลบผ่านเว็บไม่ได้

### ตรวจและเปิดกฎ

1. เปิด Firebase Console ของ `web-soap-a7b43` เลือก Firestore Database → `(default)` → Rules แล้วเปรียบเทียบกฎที่เผยแพร่ล่าสุดกับ `firestore.rules` ในโฟลเดอร์นี้ เก็บสำเนาเวอร์ชันที่ใช้งานอยู่ หากมีการแก้กฎของส่วนอื่นหลังสำเนาใน Git ให้รวมเฉพาะบล็อก `mcs_` และฟังก์ชันที่บล็อกเหล่านั้นใช้ลงในกฎเวอร์ชันล่าสุดก่อนเผยแพร่
2. ในโฟลเดอร์นี้ ติดตั้ง Node.js 22 ขึ้นไปและ Java 21 ขึ้นไปสำหรับการทดสอบด้วยอีมูเลเตอร์ รัน `npm install`, `npm test` และ `npm run test:rules` ชุดทดสอบกฎใช้โครงการจำลอง `demo-mcs-rules` ที่ localhost แยกจากข้อมูลจริง ทดสอบสิทธิ์อ่าน เขียน และการปฏิเสธการข้ามบัญชี
3. ผู้มีสิทธิ์ปล่อยกฎของโครงการเลือกวิธีเดียวระหว่างการเผยแพร่ในหน้า Rules ของฐานข้อมูลที่ระบุ กับการรันคำสั่งด้านล่างจากโฟลเดอร์นี้ คำสั่งจำกัดการเปลี่ยนแปลงไว้ที่กฎของฐานข้อมูลที่ระบุใน `firebase.json`

```sh
npx firebase deploy --only firestore:rules --project web-soap-a7b43 --config firebase.json
```

เมื่อต้องย้อนกลับ ให้ผู้มีสิทธิ์คืนกฎที่เก็บไว้โดยคงการเปลี่ยนแปลงอื่นที่เกิดขึ้นภายหลัง การเผยแพร่กฎใหม่ไม่ได้ย้ายหรือทำสำเนาข้อมูลผู้ใช้

### ให้สิทธิ์ผู้ดูแล

1. ให้เจ้าของบัญชีเข้าสู่ระบบ Firebase Authentication ด้วยตัวเอง บุคคลนั้นใช้การกู้บัญชีหรือรีเซ็ตรหัสผ่านผ่านอีเมลของตนหากจำเป็น และยืนยันอีเมลผ่านช่องทางของ Firebase ผู้ดำเนินการเปิดหน้า Authentication ของโครงการ ตรวจ UID และอีเมลของบัญชีเทียบกับผู้ที่จะได้รับสิทธิ์จริง
2. ใช้บัญชีผู้ปฏิบัติงานที่ได้รับสิทธิ์ชั่วคราวและกำหนดขอบเขตโครงการชัดเจน บัญชีที่ใช้รันโปรแกรมต้องอ่านข้อมูลผู้ใช้ Firebase Authentication และอ่านหรือสร้างและอัปเดตเอกสารใน Firestore ได้ ใช้บทบาทกำหนดเองที่มี `firebaseauth.users.get`, `datastore.entities.get`, `datastore.entities.create`, `datastore.entities.update` และ `datastore.databases.get` สำหรับธุรกรรม แยกสิทธิ์เผยแพร่กฎออกจากสิทธิ์ให้บทบาท IAM ของเซิร์ฟเวอร์สามารถข้าม Firestore Security Rules ได้ จึงควรจำกัดอายุสิทธิ์และสภาพแวดล้อมที่ใช้
3. ใช้ Application Default Credentials ของสภาพแวดล้อมที่ผูก managed identity ไว้ หรือใช้การสวมสิทธิ์ service account แบบชั่วคราวบนเครื่องของผู้ปฏิบัติงาน สำหรับวิธีหลัง ให้สิทธิ์ผู้ปฏิบัติงานสวมสิทธิ์เฉพาะ service account ที่ได้รับมอบหมาย ใช้ค่าจริงแทนตัวอย่างในคำสั่ง

```sh
gcloud auth application-default login --impersonate-service-account=MCS_OPERATOR_SERVICE_ACCOUNT
node provision.mjs grant FIREBASE_UID VERIFIED_EMAIL
```

โปรแกรมตรวจ UID กับอีเมลที่ระบุ ตรวจว่าบัญชียืนยันอีเมลแล้ว และเขียนเพียง `mcs_roles/{uid}` ในโครงการที่กำหนดไว้ หากต้องตั้งผ่าน Firebase Console ให้ตรวจบัญชีชุดเดียวกัน แล้วสร้างเอกสารด้วย UID ตรงตัวและฟิลด์ `role` ชนิด string ค่า `admin` เมื่อใช้ ADC แบบชั่วคราวในเครื่องสำหรับงานนี้โดยเฉพาะ ให้ถอนด้วย `gcloud auth application-default revoke` หลังงานเสร็จ

4. ให้ผู้ดูแลลงชื่อเข้าใช้ใหม่ด้วยอีเมลและรหัสผ่าน เปิดหน้า MCS เขียนประกาศ และตรวจจากบัญชีผู้เรียนคนละบัญชีว่าข้อความตรงกัน Firestore ตรวจว่า token ของเซสชันระบุ `firebase.sign_in_provider` เป็น `password` ควบคู่กับสถานะยืนยันอีเมลและสิทธิ์ผู้ดูแล ผู้เรียนที่ลงชื่อเข้าด้วย Google ยังอ่านประกาศและบันทึกหรือดูสถานะอ่านจบของตนเองได้จากคนละอุปกรณ์ การทำบทเรียนหนึ่งครั้งเก็บเพียง `completedAt` ที่เซิร์ฟเวอร์สร้าง

### ถอนสิทธิ์

```sh
node provision.mjs revoke FIREBASE_UID VERIFIED_EMAIL
```

การถอนผ่านโปรแกรมเปลี่ยนค่าในเอกสารเป็น `revoked` และเก็บข้อมูลฟิลด์อื่นไว้ ผู้ที่ถูกปิดบัญชีหรือยังไม่ได้ยืนยันอีเมลก็ถอนได้เมื่อ UID และอีเมลตรงกัน หากบัญชีถูกลบไปแล้ว ให้ผู้มีสิทธิ์ IAM ลบเอกสารบทบาทของ UID นั้นใน Console เพื่อกันการนำ UID กลับมาใช้ซ้ำ

หากระบบเดิมเคยออก custom claim `mcsAdmin` เป็น boolean `true` ให้ UID นั้น กฎยอมรับสิทธิ์จาก claim นี้เมื่ออีเมลยืนยันแล้วเช่นกัน โปรแกรมรายงานสิทธิ์ที่ยังค้างอยู่ ผู้ดูแลระบบผู้ออก claim ต้องลบเฉพาะ claim นี้โดยคง claim ของแอปอื่นไว้ และคำนึงว่า ID token ที่ออกไปแล้วยังใช้ได้จนหมดอายุ การให้สิทธิ์ใหม่ผ่านโปรแกรมใช้เอกสาร UID เป็นค่าเริ่มต้น

เว็บใช้ค่าตั้งค่า Firebase ของโครงการเพื่อระบุบริการ การอนุญาตให้เขียนข้อมูลตัดสินจาก Firebase ID token และ Firestore Rules ทุกครั้ง คีย์ service account รหัสผ่านผู้ใช้ และโทเคนผู้ดูแลเก็บแยกจากซอร์สกับเว็บไซต์

### เอกสารอ้างอิง

- [Firebase · Security Rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions)
- [Firebase · Manage and deploy Firebase Security Rules](https://firebase.google.com/docs/rules/manage-deploy)
- [Firebase · Test rules locally](https://firebase.google.com/docs/firestore/security/test-rules-emulator)
- [Firebase · Set up the Admin SDK](https://firebase.google.com/docs/admin/setup)
- [Google Cloud · Use service account impersonation](https://cloud.google.com/docs/authentication/use-service-account-impersonation)
- [Firebase · Firestore IAM permissions](https://firebase.google.com/docs/firestore/security/iam)
- [Firebase · Control access with custom claims](https://firebase.google.com/docs/auth/admin/custom-claims)
