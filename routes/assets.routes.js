const router = require('express').Router();
const assetService = require('../services/asset.service');

router.get('/', async (req, res) => {
  res.json(await assetService.listAssets(req.query));
});

router.post('/', async (req, res) => {
  try {
    const asset = await assetService.createAsset(req.body);
    res.status(201).json(asset);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    res.json(await assetService.updateAsset(req.params.id, req.body));
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
});

module.exports = router;
