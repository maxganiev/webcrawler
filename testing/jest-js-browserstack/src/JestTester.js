const { Builder } = require('selenium-webdriver');

class JestTester {
	static asyncTestMaxTimeout = 10000000;

	/**
	 *
	 * @param {object} capabilities
	 * @param {string?} testName
	 * @param {number?} minTestDuration
	 * @desc https://www.browserstack.com/docs/automate/capabilities
	 */
	constructor(capabilities, testName = undefined, minTestDuration = undefined) {
		this.capabilities = capabilities;
		this.testName = testName || capabilities?.['bstack:options'].buildTag || 'METRIC_LOGS_VALIDATION';
		this.minTestDuration = minTestDuration;
		this.driver = undefined;

		Object.preventExtensions(this);
	}

	/**
	 * @param {string} sessionId
	 * @return {void}
	 */
	reportSessionId(sessionId) {
		console.log({ browser_stack_session_id: sessionId });
	}

	/**
	 * @param {string} clickOccured
	 * @return {void}
	 */
	reportClickResult(clickOccured) {
		console.log({ browser_stack_click_evt_occured: clickOccured });
	}

	/**
	 *
	 * @param {() => Promise<void>} cb //Коллбак для выполнения в тесте
	 */
	init(cb) {
		describe('ADSERVING_TEST', () => {
			beforeAll(() => {
				this.driver = new Builder()
					.usingServer(
						`https://${process.env.BROWSERSTACK_USER}:${process.env.BROWSERSTACK_KEY}@hub.browserstack.com/wd/hub`
					)
					.withCapabilities(this.capabilities)
					.build();
			});

			afterAll(async () => {
				try {
					const session = await this.driver.getSession();
					const sessionId = session.getId();

					await this.driver.quit();
					this.reportSessionId(sessionId);
				} catch (error) {
					//fallback if session has already been quitted
				}
			});

			test(
				this.testName + '_' + Date.now(),
				async () => {
					const startTime = Date.now();

					await cb();

					if (!this.minTestDuration) return;

					// Keep sending dummy commands to prevent BrowserStack timeout
					while (Date.now() - startTime < this.minTestDuration) {
						await this.driver.executeScript('0'); // No-op JS command
						await new Promise((resolve) => setTimeout(resolve, 1000)); // Small delay
					}
				},
				JestTester.asyncTestMaxTimeout
			);
		});
	}
}

module.exports = JestTester;
