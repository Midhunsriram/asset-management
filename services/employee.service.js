const { Op } = require('sequelize');
const { Employee } = require('../shared/models');
const { nextCode } = require('../shared/utils/code');

function buildFilters(query) {
  const where = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.search) {
    const fields = ['employeeCode', 'name', 'email', 'branch', 'department'];
    where[Op.or] = fields.map(field => ({
      [field]: { [Op.iLike]: `%${query.search}%` }
    }));
  }

  return where;
}

async function list(query) {
  return Employee.findAll({
    where: buildFilters(query),
    order: [['name', 'ASC']]
  });
}

async function create(data) {
  const lastEmployee = await Employee.findOne({
    order: [['employeeCode', 'DESC']]
  });

  return Employee.create({
    ...data,
    employeeCode: nextCode('EMP', lastEmployee?.employeeCode)
  });
}

async function update(id, data) {
  const employee = await Employee.findByPk(id);

  if (!employee) {
    throw Error('Employee not found');
  }

  return employee.update(data);
}

module.exports = { list, create, update };
