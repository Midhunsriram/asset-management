const { Asset, Employee, AssetTransaction } = require('../shared/models');

async function issue({ assetId, employeeId, notes }) {
  const asset = await Asset.findByPk(assetId);
  const employee = await Employee.findByPk(employeeId);

  if (!asset || asset.status !== 'In Stock' || !employee || employee.status !== 'Active') {
    throw Error('Select an in-stock asset and active employee');
  }

  await asset.update({ status: 'Issued', assignedEmployeeId: employee.id });
  await AssetTransaction.create({
    AssetId: asset.id,
    employeeId: employee.id,
    action: 'Issued',
    notes,
    actionDate: new Date()
  });
  return asset;
}

async function returnAsset({ assetId, reason, notes }) {
  const asset = await Asset.findByPk(assetId);
  if (!asset || asset.status !== 'Issued') throw Error('Select an issued asset');

  const employeeId = asset.assignedEmployeeId;
  await asset.update({ status: 'In Stock', assignedEmployeeId: null });
  await AssetTransaction.create({
    AssetId: asset.id,
    employeeId,
    action: 'Returned',
    reason,
    notes,
    actionDate: new Date()
  });
  return asset;
}

async function scrap({ assetId, reason, notes }) {
  const asset = await Asset.findByPk(assetId);
  if (!asset || asset.status === 'Scrapped') throw Error('Select an active asset');

  const employeeId = asset.assignedEmployeeId;
  await asset.update({ status: 'Scrapped', assignedEmployeeId: null });
  await AssetTransaction.create({
    AssetId: asset.id,
    employeeId,
    action: 'Scrapped',
    reason,
    notes,
    actionDate: new Date()
  });
  return asset;
}

async function history(assetId) {
  return AssetTransaction.findAll({
    where: assetId ? { AssetId: assetId } : {},
    include: [{ model: Asset }, { model: Employee, as: 'employee' }],
    order: [['actionDate', 'DESC'], ['createdAt', 'DESC']]
  });
}

module.exports = { issue, returnAsset, scrap, history };
