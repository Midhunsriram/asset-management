const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Employee = sequelize.define('Employee', {
  employeeCode: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  branch: { type: DataTypes.STRING, allowNull: false },
  department: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.ENUM('Active', 'Inactive'), defaultValue: 'Active' }
});

const Category = sequelize.define('Category', { name: { type: DataTypes.STRING, unique: true, allowNull: false }, description: DataTypes.STRING });

const Asset = sequelize.define('Asset', {
  assetCode: { type: DataTypes.STRING, unique: true, allowNull: false },
  name: { type: DataTypes.STRING, allowNull: false }, make: { type: DataTypes.STRING, allowNull: false }, model: { type: DataTypes.STRING, allowNull: false },
  serialNumber: { type: DataTypes.STRING, unique: true, allowNull: false }, branch: { type: DataTypes.STRING, allowNull: false }, purchaseDate: { type: DataTypes.DATEONLY, allowNull: false },
  value: { type: DataTypes.DECIMAL(12, 2), allowNull: false }, status: { type: DataTypes.ENUM('In Stock', 'Issued', 'Scrapped'), defaultValue: 'In Stock' }
});

const AssetTransaction = sequelize.define('AssetTransaction', {
  action: { type: DataTypes.ENUM('Added', 'Issued', 'Returned', 'Scrapped'), allowNull: false }, reason: DataTypes.STRING, notes: DataTypes.STRING, actionDate: { type: DataTypes.DATEONLY, allowNull: false }
});

Category.hasMany(Asset, { foreignKey: { allowNull: false }, onDelete: 'RESTRICT' }); Asset.belongsTo(Category);
Employee.hasMany(Asset, { foreignKey: 'assignedEmployeeId' }); Asset.belongsTo(Employee, { as: 'assignedEmployee', foreignKey: 'assignedEmployeeId' });
Asset.hasMany(AssetTransaction, { foreignKey: { allowNull: false }, onDelete: 'CASCADE' }); AssetTransaction.belongsTo(Asset);
Employee.hasMany(AssetTransaction, { foreignKey: 'employeeId' }); AssetTransaction.belongsTo(Employee, { as: 'employee', foreignKey: 'employeeId' });

module.exports = { sequelize, Employee, Category, Asset, AssetTransaction };
