const { db, closePool } = require('../../db');

const DBController = (function () {
	/**
	 * @private
	 */
	const LOG_MSGS = {
		TABLE_CREATE_SUCCESS: 'Table created successfully',
		TABLE_CREATE_ERROR: (error) => `Table create error: ${error}`,
		TABLE_INSERT_SUCCESS: 'Values inserted successfully',
		TABLE_INSERT_ERROR: (error) => `Error while inserting values: ${error}`,
		TABLE_ALTER_SUCCESS: 'Table altered successfully',
		TABLE_ALTER_ERROR: (error) => `Table alter: ${error}`
	};

	/**
	 * @private
	 * @param {string} query
	 * @returns {Promise<undefined | string>}
	 */
	async function performQuery(query) {
		let errorLog;

		try {
			await db.query(query);
		} catch (error) {
			errorLog = error;
		}

		return errorLog;
	}

	/**
	 *
	 * @param {string} query
	 */
	async function createTable(query) {
		const errorLog = await performQuery(query);

		if (!errorLog) console.log(LOG_MSGS.TABLE_CREATE_SUCCESS);
		else console.log(LOG_MSGS.TABLE_CREATE_ERROR(errorLog));
	}

	/**
	 *
	 * @param {string} query
	 */
	async function alterTable(query) {
		const errorLog = await performQuery(query);

		if (!errorLog) console.log(LOG_MSGS.TABLE_ALTER_SUCCESS);
		else console.log(LOG_MSGS.TABLE_ALTER_ERROR(errorLog));
	}

	/**
	 *
	 * @param {string} query
	 */
	async function insertTableValues(query) {
		const errorLog = await performQuery(query);

		if (!errorLog) console.log(LOG_MSGS.TABLE_INSERT_SUCCESS);
		else console.log(LOG_MSGS.TABLE_INSERT_ERROR(errorLog));
	}

	async function updateTable() {}

	async function closeConnection() {
		await closePool();
	}

	return Object.freeze({ createTable, alterTable, updateTable, insertTableValues, closeConnection });
})();

module.exports = DBController;
