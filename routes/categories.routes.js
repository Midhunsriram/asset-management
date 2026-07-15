const router = require('express').Router();
const { Category } = require('../services/asset.service');

router.get('/', async (req, res) => {
  res.json(await Category.findAll({ order: [['name', 'ASC']] }));
});

router.post('/', async (req, res) => {
  try {
    res.status(201).json(await Category.create(req.body));
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  const category = await Category.findByPk(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json(await category.update(req.body));
});

module.exports = router;
