const dbController = require('./DBController');

const MetricsTestResultsController = (function () {
	async function createTable() {
		const query = `
        CREATE TABLE IF NOT EXISTS \`metrics_test_results\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`test_name\` VARCHAR(250) NOT NULL,
        \`log_path\` TEXT,
        \`test_result\` VARCHAR(50),
        \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `;

		await dbController.createTable(query);
	}

	async function alterTable() {
		const query = `
			ALTER TABLE metrics_test_results ADD COLUMN batch_id BIGINT(255) NOT NULL DEFAULT 0
		`;

		await dbController.alterTable(query);
	}

	/**
	 *
	 * @param {number} batchId
	 * @param {string} testName
	 * @param {string} logPath
	 * @param {string} testResult
	 */
	async function insertValuesToMetricsTestResultsTable(batchId, testName, logPath, testResult) {
		const query = `
      INSERT INTO \`metrics_test_results\`
      (\`batch_id\`, \`test_name\`, \`log_path\`, \`test_result\`)
      VALUES(${batchId}, '${testName}', '${logPath}', '${testResult}');
    `;

		await dbController.insertTableValues(query);
	}

	async function closeConnection() {
		await dbController.closeConnection();
	}

	return Object.freeze({ createTable, insertValuesToMetricsTestResultsTable, closeConnection, alterTable });
})();

module.exports = MetricsTestResultsController;
