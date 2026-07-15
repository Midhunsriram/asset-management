require('dotenv').config();

const express = require('express');
const path = require('path');
const { sequelize } = require('./shared/models');
const employeeRoutes = require('./routes/employees.routes');
const assetRoutes = require('./routes/assets.routes');
const categoryRoutes = require('./routes/categories.routes');
const lifecycleRoutes = require('./routes/lifecycle.routes');
const assetService = require('./services/asset.service');
const employeeService = require('./services/employee.service');
const lifecycleService = require('./services/lifecycle.service');

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'pug');
app.set('views', path.join(__dirname, 'gateway', 'views'));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'gateway', 'public')));

app.get('/', (req, res) => res.render('index'));
app.use('/api/employees', employeeRoutes);
app.use('/api/assets', assetRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api', lifecycleRoutes);

app.get('/api/stock', async (req, res) => {
  res.json(await assetService.stock());
});

app.get('/api/dashboard', async (req, res) => {
  try {
    const [employees, assets, recent] = await Promise.all([
      employeeService.list({}),
      assetService.listAssets({}),
      lifecycleService.history()
    ]);
    const activeAssets = assets.filter(asset => asset.status !== 'Scrapped');
    res.json({
      employees: employees.filter(employee => employee.status === 'Active').length,
      assets: activeAssets.length,
      stock: activeAssets.filter(asset => asset.status === 'In Stock').length,
      issued: activeAssets.filter(asset => asset.status === 'Issued').length,
      value: activeAssets.reduce((total, asset) => total + Number(asset.value), 0),
      recent: recent.slice(0, 6)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

sequelize.sync()
  .then(() => app.listen(port, () => console.log(`AssetFlow running on port ${port}`)))
  .catch(error => console.error(error.message));
