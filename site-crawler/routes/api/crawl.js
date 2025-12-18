const express = require('express');
const router = express.Router();
const CrawlerController = require('../../controllers/api/CrawlerController');

router.get('/', [], CrawlerController.crawl);
router.get('/getJobDetails', [], CrawlerController.getJobDetails);
router.get('/clearQueue', [], CrawlerController.clearQueue);
router.get('/listAllJobs', [], CrawlerController.listAllJobs);

module.exports = router;
