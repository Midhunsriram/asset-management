const router = require('express').Router();
const employeeService = require('../services/employee.service');

router.get('/', async (req, res) => {
  res.json(await employeeService.list(req.query));
});

router.post('/', async (req, res) => {
  try {
    const employee = await employeeService.create(req.body);
    res.status(201).json(employee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    res.json(await employeeService.update(req.params.id, req.body));
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

module.exports = router;
