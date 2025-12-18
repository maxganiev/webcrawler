const { Builder, WebDriver } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
require('chromedriver');
const fs = require('fs');
const path = require('path');

class DriverPoolProvider {
	constructor() {
		/**@type {WebDriver[]} */
		this.availableDrivers = [];

		this.timeoutOpts = {
			pageLoad: 5000
		};

		const uaPath = path.join(__dirname, '../static/ua.json');
		/**@type {{[ua: string]:string}[]} */
		this.userAgents = JSON.parse(fs.readFileSync(uaPath, 'utf8'));

		Object.preventExtensions(this);
	}

	/**
	 *
	 * @returns {Promise<WebDriver>}
	 */
	async createDriver() {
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

		const driver = new Builder().forBrowser('chrome').setChromeOptions(options).build();

		return driver;
	}

	/**
	 * @returns {Promise<WebDriver>}
	 */
	async getDriver() {
		/**@type {WebDriver} */
		let driver = this.availableDrivers.shift();

		if (driver) {
			driver.manage().deleteAllCookies();
			driver.get('about:blank').catch(() => {});
		} else driver = await this.createDriver();

		return driver;
	}

	/**
	 *
	 * @param {WebDriver} driver
	 */
	releaseDriver(driver) {
		this.availableDrivers.push(driver);
	}

	async stopDrivers() {
		await Promise.all(this.availableDrivers.map(async (driver) => await driver.quit()));
		this.availableDrivers = [];
	}
}

module.exports = DriverPoolProvider;
