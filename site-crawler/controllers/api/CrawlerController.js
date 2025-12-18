const CrawlerProvider = require('../../services/CrawlerProviderVer2');

/**
 * @typedef  {import('express').Request} ExpressRequest
 * @typedef  {import('express').Response} ExpressResponse
 * @typedef {import('../../types').PayloadCrawlOption} PayloadCrawlOption
 * @typedef {import('../../types').CrawlDetails} CrawlDetails
 * @typedef {import('../../types').Job} Job
 * @typedef {import('../../services/CrawlerProvider').CrawlStartStatus} CrawlStartStatus
 */

const CrawlerController = (function () {
	/**@private */
	const RESPONSE_MESSAGE = {
		MANADATORY_FIELDS_EMPTY: (/**@type {string[]} */ fields) =>
			`Пропущены обязательные поля: ${fields.map((field) => field).join(',')}`,

		JOB_NOT_EXISTS: (id) => `No job with id#${id} exists`,
		QUEUE_CLEARED: 'Очередь очищена'
	};

	/**@private */
	const crawlerProvider = new CrawlerProvider();

	/**
	 * @method GET
	 * @param {ExpressRequest & {query: PayloadCrawlOption}} request
	 * @param {ExpressResponse} response
	 */
	function crawl(request, response) {
		try {
			if (!request.query?.url) throw new Error(RESPONSE_MESSAGE.MANADATORY_FIELDS_EMPTY(['url']));

			const { url, needTextContent } = request.query;

			/**@type {CrawlStartStatus} */
			const result = crawlerProvider.startCrawl({
				url,
				needTextContent: needTextContent != undefined && !!needTextContent
			});

			if (!result.success) throw new Error(result.statusMessage);
			response.status(200).send(result.statusMessage);
		} catch (error) {
			response.status(400).send(error.message);
		}
	}

	/**
	 * @method GET
	 * @param {ExpressRequest & {query: {id: number}}} request
	 * @param {ExpressResponse} response
	 */
	async function getJobDetails(request, response) {
		try {
			const { id } = request.query;

			if (!id) throw new Error(RESPONSE_MESSAGE.MANADATORY_FIELDS_EMPTY(['id']));

			/**@type {Job} */
			const job = crawlerProvider.getJob(id);
			if (job) response.status(200).send(job);
			else throw new Error(RESPONSE_MESSAGE.JOB_NOT_EXISTS(id));
		} catch (error) {
			response.status(400).send(error.message);
		}
	}

	/**
	 * @method GET
	 * @param {ExpressRequest} request
	 * @param {ExpressResponse} response
	 */
	function clearQueue(request, response) {
		crawlerProvider.clearQueue();
		response.status(200).send(RESPONSE_MESSAGE.QUEUE_CLEARED);
	}

	/**
	 * @method GET
	 * @param {ExpressRequest} request
	 * @param {ExpressResponse} response
	 */
	function listAllJobs(request, response) {
		const alljobs = crawlerProvider.listAllJobs();
		response.status(200).json(alljobs);
	}

	return Object.freeze({
		crawl,
		getJobDetails,
		clearQueue,
		listAllJobs
	});
})();

module.exports = CrawlerController;
