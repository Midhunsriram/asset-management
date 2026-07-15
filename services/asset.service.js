const { Op } = require('sequelize');
const { Asset, Category, Employee, AssetTransaction } = require('../shared/models');
const { nextCode } = require('../shared/utils/code');

const assetIncludes = [
  { model: Category },
  { model: Employee, as: 'assignedEmployee', attributes: ['id', 'employeeCode', 'name'] }
];

function buildFilters(query) {
  const where = {};

  if (query.status) where.status = query.status;
  if (query.categoryId) where.CategoryId = query.categoryId;

  if (query.search) {
    const fields = ['assetCode', 'name', 'make', 'model', 'serialNumber', 'branch'];
    where[Op.or] = fields.map(field => ({
      [field]: { [Op.iLike]: `%${query.search}%` }
    }));
  }

  return where;
}

async function listAssets(query) {
  return Asset.findAll({
    where: buildFilters(query),
    include: assetIncludes,
    order: [['createdAt', 'DESC']]
  });
}

async function createAsset(data) {
  const lastAsset = await Asset.findOne({ order: [['assetCode', 'DESC']] });
  const asset = await Asset.create({
    ...data,
    assetCode: nextCode('AST', lastAsset?.assetCode)
  });

  await AssetTransaction.create({
    AssetId: asset.id,
    action: 'Added',
    actionDate: new Date(),
    notes: 'Added to inventory'
  });

  return asset;
}

async function updateAsset(id, data) {
  const asset = await Asset.findByPk(id);
  if (!asset) throw Error('Asset not found');
  return asset.update(data);
}

async function stock() {
  const assets = await Asset.findAll({
    where: { status: 'In Stock' },
    include: [Category],
    order: [['branch', 'ASC']]
  });
  const branches = {};

  assets.forEach(asset => {
    if (!branches[asset.branch]) branches[asset.branch] = { count: 0, value: 0 };
    branches[asset.branch].count += 1;
    branches[asset.branch].value += Number(asset.value);
  });

  return {
    assets,
    branches,
    totalValue: assets.reduce((total, asset) => total + Number(asset.value), 0)
  };
}

module.exports = { listAssets, createAsset, updateAsset, stock, Category };
