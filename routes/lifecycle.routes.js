const router = require('express').Router();
const lifecycleService = require('../services/lifecycle.service');

function handleOperation(operation) {
  return async (req, res) => {
    try {
      res.json(await operation(req.body));
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };
}

router.post('/issue', handleOperation(lifecycleService.issue));
router.post('/return', handleOperation(lifecycleService.returnAsset));
router.post('/scrap', handleOperation(lifecycleService.scrap));

router.get('/history', async (req, res) => {
  res.json(await lifecycleService.history(req.query.assetId));
});

module.exports = router;
