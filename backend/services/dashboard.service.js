const dashboardRepo = require('../repositories/dashboard.repository');
const { verifyAddressOwnership, verifyDeviceOwnership } = require('./ownership.service');

// การ์ดต้องเป็นของบริษัทที่ login อยู่ (เดิมส่ง id การ์ดของบริษัทอื่นมาก็แก้ / ลบได้)
const verifyCardOwnership = async (cardId, companyId) => {
  const card = await dashboardRepo.findById(cardId);
  if (!card || card.company_id !== companyId) throw { status: 404, message: 'ไม่พบการ์ด' };
  return card;
};

exports.getCards = async (companyId) => {
  const cards = await dashboardRepo.findAll(companyId);

  return cards.map(card => {
    const addr = card.address;

    return {
      card_id: card.id,
      position: card.position,
      is_active: card.is_active,
      display_type: card.display_type,

      address_id: addr.id,
      device: {
        id: addr.device.id,
        name: addr.device.name,
        type: addr.device.deviceType?.name || null,
        device_type_id: addr.device.device_type_id,
        room_name: addr.device.room?.name || null,
        room_id: addr.device.room_id
      },
      label: addr.label,
      plc_address: addr.plc_address,
      data_type: addr.data_type,
      is_connected: addr.is_connected,
      last_value: addr.last_value,
      refresh_rate_ms: addr.refresh_rate_ms,
      updated_at: addr.updated_at,

      numberConfig: addr.numberConfig || null,
      levelConfigs: addr.levels || [],

      alarm_count: addr.alarms?.length || 0,
      alarms: addr.alarms.map(a => ({
        type: a.condition_type,
        min: a.min_value,
        max: a.max_value,
        severity: a.severity
      })),

      expand: false
    };
  });
};

exports.createCard = async (userId, payload, companyId) => {
  const { address_id, display_type } = payload;

  if (!address_id || !display_type) {
    throw { status: 400, message: 'กรุณาเลือก Address และรูปแบบการแสดงผล' };
  }

  await verifyAddressOwnership(address_id, companyId);

  const exists = await dashboardRepo.findByUserAndAddress(userId, address_id);
  if (exists) throw { status: 409, message: 'การ์ดนี้มีอยู่แล้ว' };

  const nextPos = await dashboardRepo.getNextPosition(userId);

  return await dashboardRepo.create({
    user_id: userId,
    address_id,
    display_type,
    position: nextPos,
    is_active: true,
    company_id: companyId
  });
};

exports.deleteCard = async (cardId, companyId) => {
  await verifyCardOwnership(cardId, companyId);

  await dashboardRepo.softDelete(cardId);
};

exports.reindexAll = async (userId) => {
  return await dashboardRepo.reindexAll(userId);
};

exports.updateCard = async (cardId, userId, payload, companyId) => {
  const { device_id, address_id, display_type, position } = payload;

  await verifyCardOwnership(cardId, companyId);

  // เปลี่ยน device / address ได้เฉพาะของบริษัทตัวเอง
  if (device_id) await verifyDeviceOwnership(device_id, companyId);
  if (address_id) await verifyAddressOwnership(address_id, companyId);

  const updateData = {};
  if (device_id !== undefined) updateData.device_id = device_id;
  if (address_id !== undefined) updateData.address_id = address_id;
  if (display_type !== undefined) updateData.display_type = display_type;
  if (position !== undefined) updateData.position = position;

  await dashboardRepo.update(cardId, updateData);

  return await dashboardRepo.findById(cardId);
};
