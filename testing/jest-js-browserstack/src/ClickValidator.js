class ClickValidator {
	/**
	 *
	 * @param {boolean | string} ebClickReceived
	 * @returns {'Test passed' | 'Test failed'}
	 */
	evaluateClickResult(ebClickReceived) {
		if (typeof ebClickReceived == 'string') ebClickReceived = ebClickReceived.trim();

		return ebClickReceived && (ebClickReceived == true || ebClickReceived == 'true')
			? 'Test passed'
			: 'Test failed';
	}
}

module.exports = ClickValidator;
