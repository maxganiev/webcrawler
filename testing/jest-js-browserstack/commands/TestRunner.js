const { exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const Logger = require('../src/Logger');
const MetricsValidator = require('../src/MetricsValidator');
const MetricsTestResultsController = require('../src/db/MetricsTestResultsController');
const LogController = require('../src/LogController');
const ClickValidator = require('../src/ClickValidator');

/**
 * @typedef {import('../src/types').Test} Test
 * @typedef {import('../src/types').LogRaw} LogRaw
 * @typedef {import('../src/types').TestOutput} TestOutput
 * */

const TestRunner = (function () {
	//!Global state
	//Share state memory for ALL INCOMING requests
	/**
	 * @private
	 * @type {{batch_id: number; testsCount: number; currentTest: string; pendingTests: string[]; executingTests: Test[]; completedTests: Test[]; isRunning: boolean; testStartTime: number?; resetState: Function }}
	 * */
	const testState = {
		batch_id: Date.now(),
		testsCount: 0,
		currentTest: null,
		pendingTests: [],
		executingTests: [],
		completedTests: [],
		isRunning: false,
		testStartTime: null,

		resetState() {
			this.batch_id = null;
			this.testsCount = 0;
			this.currentTest = null;
			this.pendingTests = [];
			this.executingTests = [];
			this.completedTests = [];
			this.isRunning = false;
			this.testStartTime = null;
		}
	};

	/**
	 * @private
	 */
	const logger = new Logger();

	//#region Constants
	/**@private */
	const LOG_FILE_PATH = '../test-results/';

	/**@private */
	const RESPONSE_MESSAGES = {
		NO_TESTS: 'No active tests running',
		TEST_FAIL: (testName) => `Testing ${_testFileName(testName)} failed`,
		TEST_STARTED: (testName) => `Test ${_testFileName(testName)} has been started`,
		TEST_IN_PROGRESS: (testName) => `Test ${_testFileName(testName)} is in progress`,
		TEST_COMPLETED: (testName) => `${testName} completed`,
		LOG_LOAD_IN_PROGRESS: 'File load is in progress...',
		ALL_TESTS_COMPLETED: 'All tests completed.',
		TESTS_COMPLETED_TIMEOUT: 'All tests completed because max timeout has been exceeded.',
		LOG_HAS_BEEN_LOADED: 'Log file has been saved',
		MALLFORMED_CONFIG:
			'At least single param checking required! [config.validateMetrics | config.validateClick]',
		NO_PLACEMENT_TYPE: 'Placement type not set'
	};
	//#endregion

	//#region Helpers
	/**
	 * @private
	 * @param {string} testName
	 * @returns {string}
	 */
	function _testFileName(testName) {
		return testName;
	}

	/**
	 * @private
	 * @param {string} sessionId
	 * @returns {string}
	 */

	function _logPath(sessionId) {
		return `https://api.browserstack.com/automate/sessions/${sessionId}/networklogs`;
	}

	/**
	 * @private
	 * @param {string} testName
	 * @returns {boolean}
	 */
	function _isIphone(testName) {
		return testName.toLowerCase().includes('iphone');
	}

	/**
	 *
	 * @private
	 * @param {Test} testExecuting
	 * @desc testExecuting.name ДОЛЖЕН соответствовать паттерну: /[file-folder]/[filename].test.js
	 * @returns {string}
	 */
	function _outputPath(testExecuting) {
		try {
			return path.join(
				__dirname,
				LOG_FILE_PATH +
					testExecuting.batch_id +
					'_' +
					testExecuting.name.split('/')[2].split('.')[0] +
					'.json'
			);
		} catch (error) {
			//fallback
			console.log(error);
		}
	}

	/**
	 *
	 * @returns {string} //Сколько времени заняло тестирование в мин.
	 */
	function _testTimeElapsed() {
		const now = Date.now();
		return ((now - testState.testStartTime) / 1000 / 60).toFixed(2);
	}
	//#endregion

	/**
	 *
	 * @param {string[]} testsPaths Ссылки на файлы с тестами
	 * @param {{ validateMetrics: boolean; validateClick: boolean; typeOfPlacement: 'VPAID' | 'INBANNER' | 'INBANNERVIDEO'}} config Конфиг тестера
	 * @returns {void}
	 */
	function runTests(
		testsPaths = [],
		config = { validateMetrics: false, validateClick: false, typeOfPlacement: undefined }
	) {
		if (!config.validateMetrics && !config.validateClick) {
			console.log(RESPONSE_MESSAGES.MALLFORMED_CONFIG);
			return;
		}

		if (!config.typeOfPlacement) {
			console.log(RESPONSE_MESSAGES.NO_PLACEMENT_TYPE);
			return;
		}

		try {
			if (!testsPaths) {
				console.log(RESPONSE_MESSAGES.NO_TESTS);
				return;
			}

			if (!testState.pendingTests.length && !testState.isRunning) {
				testState.testStartTime = Date.now();
				testState.pendingTests = [...testsPaths];
				testState.testsCount = testsPaths.length;
			}

			if (testState.isRunning) {
				console.log(RESPONSE_MESSAGES.TEST_IN_PROGRESS(testState.currentTest));
				return;
			}

			if (testState.pendingTests.length) {
				testState.isRunning = true;
				testState.currentTest = testState.pendingTests[0];
				testState.executingTests.push({
					batch_id: testState.batch_id,
					name: testState.currentTest,
					sessionId: undefined,
					logPath: undefined,
					output: {}
				});

				console.log(RESPONSE_MESSAGES.TEST_STARTED(testState.currentTest));
			}

			const command = `browserstack-node-sdk jest ${testState.currentTest}`;
			const childProcess = exec(command, {
				cwd: path.join(__dirname, '..'),
				env: { ...process.env }
			});

			//On browserstack processing
			childProcess.stdout.on('data', (data) => {
				//Выводим логи с тестера креативов
				if (data?.toLowerCase()?.includes('creative')) console.log(logger.decodeLog(data));
				//console.log(data);

				const sessionId = data.match(/browser_stack_session_id:\s*'([^']+)'/)?.[1];
				if (sessionId) {
					const testExecuting = testState.executingTests[0];
					testExecuting.sessionId = sessionId;
				}

				const ebClickReceived = data.match(/browser_stack_click_evt_occured:\s*(\w+)/)?.[1];
				if (ebClickReceived != undefined && ebClickReceived != null) {
					const testExecuting = testState.executingTests[0];

					const clickValidator = new ClickValidator();
					testExecuting.output.testResult = clickValidator.evaluateClickResult(ebClickReceived);
				}
			});

			//On browserstack process end
			childProcess.on('close', (code) => {
				const processedTest = testState.pendingTests.shift();
				const testExecuting = testState.executingTests[0];
				testExecuting.logPath = _logPath(testExecuting.sessionId);

				testState.isRunning = false;
				testState.currentTest = null;

				if (config.validateMetrics) _getTestLogFile(config.typeOfPlacement);
				if (config.validateClick) _validateClick();

				console.log(
					`Test ${processedTest} processed with code ${code}, tests left: ${testState.pendingTests.length}`
				);

				if (testState.pendingTests.length > 0) setImmediate(() => runTests(testsPaths, config));
			});
		} catch (error) {
			console.dir(error, { colors: true, depth: true });
		}
	}

	/**
	 * @private
	 * @param {string} typeOfPlacement
	 * @desc Create paralell context to resolve file of logs
	 * and perform logs checking accordingly. No need to be awaited as
	 * executed in the background.
	 * */
	function _getTestLogFile(typeOfPlacement) {
		let attemps = 0;
		const AV_TESTING_COUNT_MS = 150000;
		const LOG_FETCH_TIMEOUT_MS = 2500;
		const MAX_ATTEMPT_COUNT = AV_TESTING_COUNT_MS / LOG_FETCH_TIMEOUT_MS;

		if (!testState.executingTests.length) return;
		let testExecuting = testState.executingTests.shift();

		const int = setInterval(async () => {
			if (attemps >= MAX_ATTEMPT_COUNT) {
				clearInterval(int);
				console.log(RESPONSE_MESSAGES.TEST_FAIL(testExecuting.name));
				testState.completedTests.push(testExecuting);
				await _completeTests(false);
				return;
			}

			if (!testExecuting) clearInterval(int);

			attemps++;

			try {
				const response = await fetch(testExecuting.logPath, {
					headers: {
						Authorization: `Basic ${Buffer.from(
							`${process.env.BROWSERSTACK_USERNAME}:${process.env.BROWSERSTACK_ACCESS_KEY}`
						).toString('base64')}`
					}
				});

				//throws exception if page of logs has not yet been created
				const json = await response.json();

				//Clear interval and perform logs validation only if json was
				//resolved successfully
				clearInterval(int);
				await _validateMetrics(json.log.entries, testExecuting, typeOfPlacement);
			} catch (error) {
				const errorMsg = error?.message.includes('is not valid JSON')
					? RESPONSE_MESSAGES.LOG_LOAD_IN_PROGRESS
					: error;

				console.log(errorMsg);
				//fallback
			}
		}, LOG_FETCH_TIMEOUT_MS);
	}

	/**
	 *
	 * @param {LogRaw[]} logs
	 * @param {Test} testExecuting
	 * @param {string} typeOfPlacement
	 */
	async function _validateMetrics(logs, testExecuting, typeOfPlacement) {
		const GENERAL_LOG_FILTER_PATTERN = 'https://bs.serving-sys.ru/Serving';

		const logController = new LogController();

		//ВСЕ параметры должны присутствовать во ВСЕХ логах
		const allLogsMustHaveParams = [];

		//ОДИН ИЗ параметров КАЖДОГО подмассива должен присутствовать во ВСЕХ логах
		const anyOfMustHaveParams = [
			['interactionsStr=', 'int=', 'PluID', 'pli', 'gdprpurposes'],
			['usercookie', 'pli']
		];

		//Уникальный параметр, ожидается только в ОДНОМ логе из пачки, но может и дублироваться
		let uniqueMustHaveParams = [];
		if (typeOfPlacement == 'VPAID')
			uniqueMustHaveParams = [
				'plparams',
				'ActualSize',
				'ebVideoStarted',
				'verURL',
				'isTopWindowAvailable',
				'ebVideoStreamRecordable',
				'VsIAB',
				'eb25Per_Played',
				'eb50Per_Played',
				'eb75Per_Played',
				'ebVideoFullPlay'
			];

		if (typeOfPlacement == 'INBANNERVIDEO')
			uniqueMustHaveParams = [
				'plparams',
				'ActualSize',
				'ebVideoStarted',
				'VsIAB',
				'eb25Per_Played',
				'eb50Per_Played',
				'eb75Per_Played',
				'ebVideoFullPlay'
			];

		if (typeOfPlacement == 'INBANNER') uniqueMustHaveParams = ['AdStart', 'AdParams', 'ActualSize', 'VsIAB'];

		const metricValidator = new MetricsValidator(
			allLogsMustHaveParams,
			anyOfMustHaveParams,
			uniqueMustHaveParams
		);

		const processedLogs = logController.removeDuplicatedLogs(
			logController
				.filterLogsByPatters(logs, GENERAL_LOG_FILTER_PATTERN)
				.map((log) => logController.decodeLogRecursively(log.request.url))
		);
		const metricsValidationResult = metricValidator.validateMetrics(processedLogs);
		const testResult = metricValidator.evaluateMetricsResult(metricsValidationResult);

		//Prevent logs duplication
		//if (testExecuting.output.count) return;

		testExecuting.output = {
			testName: testExecuting.name,
			testSessionId: testExecuting.sessionId,
			metricsValidationResult,
			count: processedLogs.length,
			testResult: testResult
		};

		await _writeResults(testExecuting);
	}

	async function _validateClick() {
		if (!testState.executingTests.length) return;
		let testExecuting = testState.executingTests.shift();

		testExecuting.output.testName = testExecuting.name;
		testExecuting.output.testSessionId = testExecuting.sessionId;

		if (testExecuting.output.testResult == undefined || typeof testExecuting.output.testResult == 'undefined') {
			const clickValidator = new ClickValidator();
			testExecuting.output.testResult = clickValidator.evaluateClickResult(false);
		}

		//Сохраняем результат в БД
		await MetricsTestResultsController.insertValuesToMetricsTestResultsTable(
			testExecuting.batch_id,
			testExecuting.name,
			testExecuting.logPath,
			testExecuting.output.testResult
		);

		testState.completedTests.push(testExecuting);
		await _completeTests();
	}

	/**
	 * @private
	 * @param {Test} testExecuting
	 * @desc Write test results to local machine
	 * */
	async function _writeResults(testExecuting) {
		try {
			const resultsPath = _outputPath(testExecuting);

			fs.writeFileSync(
				resultsPath,
				JSON.stringify(
					{
						metadata: {
							logPath: testExecuting.logPath,
							timestamp: new Date().toISOString(),
							source: 'BrowserStack'
						},
						data: testExecuting.output
					},
					null,
					2
				)
			);

			//Сохраняем результат в БД
			await MetricsTestResultsController.insertValuesToMetricsTestResultsTable(
				testExecuting.batch_id,
				testExecuting.name,
				testExecuting.logPath,
				testExecuting.output.testResult
			);

			console.log(RESPONSE_MESSAGES.LOG_HAS_BEEN_LOADED);
		} catch (error) {
			console.log(error);
		}
		testState.completedTests.push(testExecuting);
		await _completeTests();
	}

	/**
	 * @private
	 * @param {boolean?} completedSuccessfully
	 * */
	async function _completeTests(completedSuccessfully = true) {
		if (testState.completedTests.length !== testState.testsCount) return;

		const logMessage = completedSuccessfully
			? RESPONSE_MESSAGES.ALL_TESTS_COMPLETED
			: RESPONSE_MESSAGES.TESTS_COMPLETED_TIMEOUT;

		console.log(`${logMessage}, time consumed - ${_testTimeElapsed()} minutes.`);

		testState.resetState();

		//Закрываем соединение
		await MetricsTestResultsController.closeConnection();
	}

	return Object.freeze({
		runTests
	});
})();

module.exports = TestRunner;
