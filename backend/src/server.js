process.env.NODE_ENV = process.env.NODE_ENV || 'development';

// โหลด .env.<NODE_ENV> ก่อน require module อื่น — ไม่งั้น module ที่อ่าน env ตอนโหลด (เช่น auth.middleware) จะได้ค่า undefined
require('dotenv').config({
  path: require('path').resolve(__dirname, '..', `.env.${process.env.NODE_ENV}`)
});

// เวลาทั้ง backend (cron, สรุป OEE, ช่วงเวลาที่หน้าเว็บส่งมา) ใช้เวลาไทยเสมอ ไม่ว่าเครื่อง server ตั้งโซนไหน
// เดิม production ลบ 7 ชม. แบบตายตัว ซึ่งถูกเฉพาะเมื่อ server อยู่โซน UTC และ cron รันตามเวลาเครื่อง
// ใช้ APP_TIMEZONE ไม่ใช่ TZ ของเครื่อง (image Docker มักตั้ง TZ=UTC ไว้ ซึ่งจะทำให้เวลาเพี้ยน 7 ชม.)
process.env.TZ = process.env.APP_TIMEZONE || 'Asia/Bangkok';

const app = require('./app');

const { startPollWorker } = require('../plcPoller');
const { startDailyOEEJob } = require('../jobs/dailyOEEJob');
const { startHourlyOEEJob } = require('../jobs/hourlyOEEJob');
const { startDataRetentionJob } = require('../jobs/dataRetentionJob');

const PORT = process.env.PORT || 3001;

app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);

   await startPollWorker();
   startDailyOEEJob();
   startHourlyOEEJob();
   startDataRetentionJob();
});
