const metricsTestResultsController = require('./MetricsTestResultsController');

async function migrate() {
	await metricsTestResultsController.alterTable();
	await metricsTestResultsController.closeConnection();
}

migrate();
