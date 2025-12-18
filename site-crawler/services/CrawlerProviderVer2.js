/**
 * @typedef {import('../types').PayloadCrawlOption} PayloadCrawlOption
 * @typedef {import('../types').CrawlStartStatus} CrawlStartStatus
 * @typedef {import('../types').CrawlDetails} CrawlDetails
 * @typedef {import('../types').Job} Job
 */

const JobProvider = require('./JobProviderVer2');

class CrawlerProvider2 {
	constructor() {
		this.ERROR_MSGS = {
			CRAWLING_FAILED: (/** @type {string} */ error) => `Ошибка краулера, причина: ${error}`,
			SCREENSHOT_ERROR: (/** @type {string} */ error) => `Ошибка при создании скриншота, причина: ${error}`
		};

		this.jobProvider = new JobProvider();

		Object.preventExtensions(this);
	}

	/**
	 * @param {PayloadCrawlOption} options
	 * @returns {CrawlStartStatus}
	 */
	startCrawl(options) {
		try {
			const jobId = this.jobProvider.addToPending(options);
			this.triggerProcessing();

			return { success: true, statusMessage: `Job #${jobId} started` };
		} catch (error) {
			return { success: false, statusMessage: error?.message };
		}
	}

	triggerProcessing() {
		if (!this.jobProvider.queueProcessorIsEnabled) {
			this.jobProvider.enableQueueProcessor();
		}
	}

	/**
	 *
	 * @param {number} id
	 * @returns {Job}
	 */
	getJob(id) {
		return this.jobProvider.getFromQueue(id, true);
	}

	clearQueue() {
		this.jobProvider.clearQueue();
	}

	listAllJobs() {
		return this.jobProvider.allJobs(true);
	}
}

module.exports = CrawlerProvider2;
