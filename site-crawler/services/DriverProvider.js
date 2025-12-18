const { Builder, WebDriver } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');
const fs = require('fs');
const path = require('path');
const DomAnalyserProvider = require('./DomAnalyserProvider');

/**
 * @typedef {import('../types').PayloadCrawlOption}PayloadCrawlOption
 * @typedef {import('../types').CrawlDetails}CrawlDetails
 * @typedef {import('../types').Job}Job
 */

const MAX_DRIVER_CALLS_COUNT = 5;

class DriverProvider {
	constructor() {
		/**@type {WebDriver} */
		this.driver = null;

		this.callsCount = 0;

		this.timeoutOpts = {
			pageLoad: 5000
		};

		this.domAnalyserProvider = new DomAnalyserProvider();

		const uaPath = path.join(__dirname, '../static/ua.json');
		/**@type {{[ua: string]:string}[]} */
		this.userAgents = JSON.parse(fs.readFileSync(uaPath, 'utf8'));

		Object.preventExtensions(this);
	}

	createDriver() {
		const options = new chrome.Options();
		options.addArguments('--headless=new');
		options.addArguments('--no-sandbox');
		options.addArguments('--disable-dev-shm-usage');
		options.addArguments('--window-size=1920,1080');

		//добавляем в заголовок рандомного юзерагента:
		const userAgent = this.userAgents[Math.floor(Math.random() * this.userAgents.length)];
		options.addArguments(`--user-agent=${userAgent}`);
		options.addArguments('--disable-blink-features=AutomationControlled');

		options.setUserPreferences({
			'profile.default_content_setting_values.images': 2, // Block images
			'profile.default_content_setting_values.plugins': 2, // Block plugins (videos)
			'profile.managed_default_content_settings.images': 2,
			'profile.managed_default_content_settings.media_stream': 2,
			'plugins.always_open_pdf_externally': true
		});

		options.addArguments('--disable-images');
		options.addArguments('--disable-plugins');
		options.addArguments('--disable-popup-blocking');

		this.driver = new Builder().forBrowser('chrome').setChromeOptions(options).build();
		this.callsCount = 0;
	}

	refreshDriver() {
		if (!this.driver) this.createDriver();
		this.driver.manage().deleteAllCookies();
		this.driver.get('about:blank').catch(() => {});
	}
	/**
	 *
	 * @param {Job} job
	 * @returns {Promise<Job>}
	 */
	async processUrl(job) {
		if (!job) return;

		if (this.callsCount >= MAX_DRIVER_CALLS_COUNT) this.createDriver();
		else this.refreshDriver();

		const { takeScreenshot = false, needTextContent = false, url } = job?.crawlOptions || {};

		try {
			await this.driver.manage().setTimeouts(this.timeoutOpts);
			await this.driver.get(url);

			await this.driver.wait(async () => {
				return (await this.driver.executeScript('return document.readyState')) === 'complete';
			}, this.timeoutOpts.pageLoad);

			const [title, currentUrl, html] = await Promise.all([
				this.driver.getTitle(),
				this.driver.getCurrentUrl(),
				this.driver.getPageSource()
			]);

			const elementsStats = this.domAnalyserProvider.analyse(html, needTextContent);

			/** @type {CrawlDetails} */
			const result = {
				id: job.id,
				url: currentUrl,
				title,
				stats: elementsStats,
				timestamp: new Date().toISOString()
			};

			// if (takeScreenshot) {
			// 	const screenshot = await this.driver.takeScreenshot();
			// 	const data = await this.saveScreenshot(screenshot, result.id.toString());

			// 	if (data.success) result.screenshot = data.result;
			// 	else throw new Error(data.result);
			// }

			job.crawlResult = result;
			job.status = 'processed';
		} catch (error) {
			job.status = 'failed';
		} finally {
			this.callsCount++;
			return job;
		}
	}

	async stopDriver() {
		if (this.driver) await this.driver.quit();
	}
}

module.exports = DriverProvider;
