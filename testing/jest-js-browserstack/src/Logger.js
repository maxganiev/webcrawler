class Logger {
	/**
	 *
	 * @param {string} logMessage
	 * @returns {string}
	 */
	encodeLog(logMessage) {
		return '#' + logMessage + '#';
	}

	/**
	 *
	 * @param {string} logMessage
	 * @returns {string}
	 */
	decodeLog(logMessage) {
		if (typeof logMessage != 'string' || !logMessage || !logMessage.includes('#'))
			return 'Log message was not supplied or not a string';

		const sliceStartIdx = logMessage.indexOf('#') + 1;
		const sliceEndIdx = logMessage.indexOf('#', sliceStartIdx + 1);

		return logMessage.slice(sliceStartIdx, sliceEndIdx);
	}
}

module.exports = Logger;
