'use strict';

// เก็บค่าตัวนับสะสมของสินค้า ณ ตอนบันทึก snapshot — ใช้เป็นฐานลบหายอดผลิต "วันถัดไป"
// เดิมเอายอด "รายวัน" ของเมื่อวานไปลบตัวนับ "สะสม" → ยอดเกินจริงตั้งแต่วันที่ 3 (KNOWN_ISSUES C3)
// null = แถวเก่าก่อนมีคอลัมน์นี้ (service คำนวณย้อนจากยอดรายวันแทน)
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('oee_daily_snapshots', 'counter_output', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
    await queryInterface.addColumn('oee_daily_snapshots', 'counter_reject', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('oee_daily_snapshots', 'counter_reject');
    await queryInterface.removeColumn('oee_daily_snapshots', 'counter_output');
  }
};
