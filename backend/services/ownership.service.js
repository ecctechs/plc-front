'use strict';

// ตรวจว่าข้อมูลเป็นของบริษัทที่ login อยู่ก่อนอ่าน / แก้ / ลบ (multi-tenant)
// ไม่ใช่ของบริษัทนี้ → ตอบเหมือน "ไม่พบ" เพื่อไม่บอกว่ามีข้อมูลนี้อยู่ในบริษัทอื่น
const { Device, InteractionLayout } = require('../models');
const addressRepo = require('../repositories/deviceAddress.repo');

const notFound = (message) => {
  const err = new Error(message);
  err.status = 404;
  return err;
};

exports.verifyAddressOwnership = async (addressId, companyId) => {
  const address = await addressRepo.findById(addressId);
  if (!address || !address.device || address.device.company_id !== companyId) {
    throw notFound('ไม่พบ Address');
  }
  return address;
};

exports.verifyDeviceOwnership = async (deviceId, companyId) => {
  const device = await Device.findOne({ where: { id: deviceId, company_id: companyId } });
  if (!device) throw notFound('ไม่พบอุปกรณ์');
  return device;
};

exports.verifyLayoutOwnership = async (layoutId, companyId) => {
  const layout = await InteractionLayout.findOne({ where: { id: layoutId, company_id: companyId } });
  if (!layout) throw notFound('ไม่พบ Layout');
  return layout;
};
