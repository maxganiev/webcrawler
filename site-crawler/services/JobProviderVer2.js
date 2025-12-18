const { WebDriver } = require('selenium-webdriver');
const { QUEUE_MAX_SIZE } = require('./config');
const DriverProvider = require('./DriverProvider');

/**
 * @typedef {import('../types').Job} Job
 * @typedef {import('../types').PayloadCrawlOption} PayloadCrawlOption
 */

class JobProviderVer2 {
	constructor() {
		/**@type {Job[]} */
		this.pendingQueue = [];

		/**@type {Job[]} */
		this.completedQueue = [];

		this.queueProcessorIsEnabled = false;

		/**@type {DriverProvider[]} */
		this.drivers = [];

		Object.preventExtensions(this);
	}

	pendingIsEmpty() {
		return this.pendingQueue.length === 0;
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

	async triggerJobsExecution() {
		while (this.queueProcessorIsEnabled) {
			this.processInBackground();

			await new Promise((resolve) => setTimeout(resolve, 10));
		}
	}

	/**
	 * @desc Основная рекурсивная функция, выполняющая динамический контроль очередей
	 * @returns {Promise<Boolean>}
	 */
	async processInBackground() {
		if (!this.queueProcessorIsEnabled) return false;

		this.drivers.forEach((driver) => this.processJob(driver));

		if (this.pendingIsEmpty()) return true;
		return this.processInBackground();
	}

	/**
	 *
	 * @param {DriverProvider} driver
	 */
	async processJob(driver) {
		let job = this.pendingQueue.shift();

		if (job) {
			job = await driver.processUrl(job);
			this.addToCompleted(job);
		}
	}

	/**
	 *
	 * @param {Job} job
	 */
	addToCompleted(job) {
		this.completedQueue.push(job);
	}

	initDrivers() {
		while (this.drivers.length < QUEUE_MAX_SIZE) {
			this.drivers.push(new DriverProvider());
		}
	}

	enableQueueProcessor() {
		this.queueProcessorIsEnabled = true;
		this.initDrivers();
		this.triggerJobsExecution();
	}

	disableQueueProcessor() {
		this.queueProcessorIsEnabled = false;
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
		await Promise.all(this.drivers.map(async (driver) => await driver.stopDriver()));
		this.pendingQueue = [];
		this.completedQueue = [];
		this.drivers = [];
	}
}

module.exports = JobProviderVer2;
