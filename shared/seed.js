const { sequelize, Employee, Category, Asset, AssetTransaction } = require('./models');

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync();

  if (await Employee.count()) {
    console.log('Database already contains data');
    return;
  }

  const employees = await Employee.bulkCreate([
    { employeeCode: 'EMP-01', name: 'Arun', email: 'arun@xyz.com', branch: 'Coimbatore', department: 'Engineering', status: 'Active' },
    { employeeCode: 'EMP-02', name: 'Meera', email: 'meera@xyz.com', branch: 'Chennai', department: 'Finance', status: 'Active' },
    { employeeCode: 'EMP-03', name: 'Mathi', email: 'mathi@company.com', branch: 'Bengaluru', department: 'Operations', status: 'Inactive' }
  ]);

  const categories = await Category.bulkCreate([
    { name: 'Laptop', description: 'Portable computers' },
    { name: 'Mobile Phone', description: 'Company mobile' },
    { name: 'Monitor', description: 'External displays' }
  ]);

  const assets = await Asset.bulkCreate([
    { assetCode: 'AST-01', name: 'MacBook Pro 14', make: 'Apple', model: 'MacBook Pro M3', serialNumber: 'C02ZX01ABC', branch: 'Coimbatore', purchaseDate: '2025-01-12', value: 185000, status: 'Issued', CategoryId: categories[0].id, assignedEmployeeId: employees[0].id },
    { assetCode: 'AST-02', name: 'Dell Latitude 5440', make: 'Dell', model: 'Latitude 5440', serialNumber: 'DL5440-9082', branch: 'Mumbai', purchaseDate: '2025-02-03', value: 89000, status: 'In Stock', CategoryId: categories[0].id },
    { assetCode: 'AST-03', name: 'Dell P2422H', make: 'Dell', model: 'P2422H', serialNumber: 'MN-2422-773', branch: 'Bengaluru', purchaseDate: '2026-04-20', value: 19500, status: 'In Stock', CategoryId: categories[2].id }
  ]);

  await AssetTransaction.bulkCreate([
    { AssetId: assets[0].id, employeeId: employees[0].id, action: 'Issued', actionDate: '2025-01-15', notes: 'Initial allocation' },
    { AssetId: assets[1].id, action: 'Added', actionDate: '2025-02-03', notes: 'Added to inventory' },
    { AssetId: assets[2].id, action: 'Added', actionDate: '2024-11-20', notes: 'Added to inventory' }
  ]);

  console.log('Sample data created');
}

seed()
  .catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
