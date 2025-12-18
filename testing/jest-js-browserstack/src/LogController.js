/**
 * @typedef {(import('./types').LogRaw)} LogRaw
 */

class LogController {
	/**
	 *
	 * @param {LogRaw[]} logs
	 * @param {string} pattern
	 */
	filterLogsByPatters(logs, pattern) {
		return logs.filter((log) => log.request.url.startsWith(pattern));
	}

	/**
	 *
	 * @param {string[]} logs
	 * @returns {string[]}
	 */
	removeDuplicatedLogs(logs) {
		return Array.from(new Set(logs).values());
	}

	/**
	 *
	 * @param {string} url
	 * @returns {string}
	 */
	decodeLogRecursively(url) {
		if (!url.includes('%')) return url;

		try {
			const decoded = decodeURIComponent(url);
			return decoded === url ? url : this.decodeLogRecursively(decoded);
		} catch (e) {
			return url;
		}
	}
}

module.exports = LogController;
