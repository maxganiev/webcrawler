/**
 * @typedef {import('../types').Job} Job
 * @typedef {import('../types').PayloadCrawlOption} PayloadCrawlOption
 * @typedef {import('../types').CrawlDetails} CrawlDetails
 */

const { QUEUE_MAX_SIZE } = require('./config');
const DomAnalyserProvider = require('./DomAnalyserProvider');
const DriverPoolProvider = require('./DriverPoolProvider');
const fs = require('fs');
const path = require('path');

class JobProvider {
	constructor() {
		this.driverPoolProvider = new DriverPoolProvider();
		this.domAnalyserProvider = new DomAnalyserProvider();

		/**@type {Job[]} */
		this.pendingQueue = [];

		/**@type {Job[]} */
		this.processingQueue = [];

		/**@type {Job[]} */
		this.completedQueue = [];

		this.queueProcessorIsEnabled = false;

		this.screenshotsDir = path.join(process.cwd(), 'screenshots');
	}

	pendingIsEmpty() {
		return this.pendingQueue.length === 0;
	}

	hasProcessingCapacity() {
		return this.processingQueue.length < QUEUE_MAX_SIZE;
	}

	/**
	 * @desc Добавляется в pendingQueue со стороны клиента через API
	 * @param {PayloadCrawlOption} options
	 */
	addToPending(options) {
		const jobId = Date.now();

		this.pendingQueue.push({
			id: jobId,
			crawlOptions: options,
			crawlResult: null,
			status: 'pending'
		});

		return jobId;
	}

	/**
	 * @desc Добавляется в processingQueue внутри рекурсии
	 */
	async addToProcessing() {
		if (this.queueProcessorIsEnabled && !this.pendingIsEmpty() && this.hasProcessingCapacity()) {
			const job = this.pendingQueue.shift();

			if (job) {
				const driver = await this.driverPoolProvider.getDriver();
				job.driver = driver;
				this.processingQueue.push(job);
			}
		}
	}

	/**
	 * @desc Обработка джоба внутри рекурсии
	 */
	async processJob() {
		if (!this.queueProcessorIsEnabled || !this.processingQueue.length) return;

		const job = this.processingQueue.shift();

		if (!job) throw new Error('No job available');

		const { takeScreenshot = false, needTextContent = false } = job.crawlOptions;
		const { driver } = job;

		try {
			await driver.manage().setTimeouts(this.driverPoolProvider.timeoutOpts);
			await driver.get(job.crawlOptions.url);

			await driver.wait(async () => {
				return (await driver.executeScript('return document.readyState')) === 'complete';
			}, this.driverPoolProvider.timeoutOpts.pageLoad);

			const [title, currentUrl, html] = await Promise.all([
				driver.getTitle(),
				driver.getCurrentUrl(),
				driver.getPageSource()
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

			if (takeScreenshot) {
				const screenshot = await driver.takeScreenshot();
				const data = await this.saveScreenshot(screenshot, result.id.toString());

				if (data.success) result.screenshot = data.result;
				else throw new Error(data.result);
			}

			job.crawlResult = result;
			job.status = 'processed';
		} catch (error) {
			job.status = 'failed';
		} finally {
			this.addToCompleted(job);
			this.driverPoolProvider.releaseDriver(driver);
		}
	}

	/**
	 *
	 * @param {Job} job
	 */
	addToCompleted(job) {
		this.completedQueue.push(job);
	}

	/**
	 * @desc Основная рекурсивная функция, выполняющая динамический контроль очередей
	 * @returns {Promise<Boolean>}
	 */
	async processInBackground() {
		if (!this.queueProcessorIsEnabled) return false;

		if (this.processingQueue.length < QUEUE_MAX_SIZE) await this.addToProcessing();
		await this.processJob();

		if (this.pendingIsEmpty()) return true;
		return this.processInBackground();
	}

	async triggerJobsExecution() {
		while (this.queueProcessorIsEnabled) {
			this.processInBackground();

			await new Promise((resolve) => setTimeout(resolve, 10));
		}
	}

	/**
	 *
	 * @param {boolean} [isPublic=false]
	 * @returns {Job[]}
	 */
	allJobs(isPublic = false) {
		const allJobs = [...this.pendingQueue, ...this.completedQueue].sort((a, b) => (a.id < b.id ? -1 : 1));

		if (!isPublic) return allJobs;
		return allJobs.map((job) => {
			return { ...job, driver: null };
		});
	}

	/**
	 *
	 * @param {number} id
	 * @param {boolean} [isPublic=false]
	 * @returns {Job}
	 */
	getFromQueue(id, isPublic = false) {
		return this.allJobs(isPublic).find((job) => job.id === Number(id));
	}

	async clearQueue() {
		this.disableQueueProcessor();
		await this.driverPoolProvider.stopDrivers();
		this.pendingQueue = [];
		this.processingQueue = [];
		this.completedQueue = [];
	}

	enableQueueProcessor() {
		this.queueProcessorIsEnabled = true;
		this.triggerJobsExecution();
	}

	disableQueueProcessor() {
		this.queueProcessorIsEnabled = false;
	}

	/**
	 * @desc Возвращает объект с ссылкой на созданный скрин либо сообщением об ошибке
	 * @param {string} base64Image
	 * @param {string} filename
	 * @returns {Promise<{success: boolean; result: string}>}
	 */
	async saveScreenshot(base64Image, filename) {
		try {
			filename = `${filename}.png`;
			const filePath = path.join(this.screenshotsDir, filename);
			fs.writeFileSync(filePath, base64Image, 'base64');

			return { success: true, result: filePath };
		} catch (error) {
			console.log(error);
			return { success: false, result: error.message };
		}
	}
}

module.exports = JobProvider;
