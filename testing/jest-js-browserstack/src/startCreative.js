const { By, until, Key } = require('selenium-webdriver');
const Logger = require('./Logger');
const testConfig = require('./test.config');

/**
 *
 * @param {string} windowRef
 * @param {string} logTextColor
 * @param {{top: string; left: string;}} posConfig
 * @returns {Promise}
 */
function windowErrorInterceptor(windowRef = 'window', logTextColor, posConfig) {
	return this.driver.executeScript(`
	window.BSSTACKDBG = [];

	function captureErrorAtCreation(err, message) {
		window.BSSTACKDBG.push({
			stack: err.stack,
			message
		});
	}

	const OriginalError = window.Error;
		window.Error = function (message) {
		const error = new OriginalError(message);

		captureErrorAtCreation(error, message);

		return error;
	};

	window.Error.prototype = OriginalError.prototype;

	function reportRawError(error) {
		const errorInfo = error.stack
			? {
					stack: error.stack,
					message: typeof error !== 'object' ? String(error) : error.reason ? error.reason : JSON.stringify(error),
			  }
			: {
					stack: new Error().stack,
					message: typeof error !== 'object' ? String(error) : error.reason ? error.reason : JSON.stringify(error),
			  };

		window.BSSTACKDBG.push(errorInfo);
	}

	const originals = {
		Promise: window.Promise
	};

	window.Promise = class extends originals.Promise {
		constructor(executor) {
			super((resolve, reject) => {
				executor(resolve, (reason) => {
					// Capture rejection reason immediately
					reportRawError(reason);
					reject(reason);
				});
			});
		}
	};

	window.addEventListener('unhandledrejection', (event) => {
		reportRawError(event.reason || event);
	});
	`);

	return this.driver.executeScript(`
				if(!${windowRef}) return;

				${windowRef}._SZMK_LOGS = [];

				const topDocument = document;
				const htmlLogger = topDocument.createElement('div');
				htmlLogger.style.position = 'fixed';
				htmlLogger.style.top = '${posConfig.top}';
				htmlLogger.style.left = '${posConfig.left}';
				htmlLogger.style.border = '1px solid #000';
				htmlLogger.style.fontSize = '16px';
				htmlLogger.style.color = '${logTextColor}';
				htmlLogger.style.width = '50vw';
				htmlLogger.style.height = '300px';
				htmlLogger.style.padding = '10px';
				htmlLogger.style.zIndex = 1000;
				htmlLogger.style.opacity = 0.7;
				topDocument.body.appendChild(htmlLogger);

				function printLogs(){
					htmlLogger.innerHTML = ${windowRef}._SZMK_LOGS.map(log => '<p>' + log + '</p>').join('');
				}


				function addLog(log) {
				${windowRef}._SZMK_LOGS.push({message: log.message, type: log.type, stack: log.stack});
					//const errorMessage = log?.reason?.stack || log?.stack || log?.message || JSON.stringify(log);
					//${windowRef}._SZMK_LOGS.push(errorMessage);
					//printLogs();
				}	
				
				${windowRef}.addEventListener('error',  (err) => addLog(err));
				${windowRef}.addEventListener('unhandledrejection', (err) => addLog(err));

				${windowRef}.console = (function(winConsole){
				const logger = winConsole.log;

				return {
				log: function (text) {
				addLog(text);
				logger(text);
			},
				info: function (text) {
				addLog(text);
				logger(text);
			},
				warn: function (text) {
				addLog(text);
				logger(text);
			},
				error: function (text) {
				addLog(text);
				logger(text);
			}
		};
		})(${windowRef}.console);
	`);
}

/**
 *
 * @param {boolean?} manuallyStartVideo Флаг для принудительного запуска видео (если отсутствует автозапуск) - только для VPAID!
 * @param {boolean?} reportClick Флаг необходимости проверки на клик
 * @param {boolean?} interceptLogs Флаг необходимости перехвата логов из креатива
 * @returns {Promise<void>}
 */
async function startCreative(
	manuallyStartVideo = testConfig.PLACEMENT_TYPE === 'VPAID',
	reportClick = testConfig.IS_CLICK_TEST,
	interceptLogs = testConfig.INTERCEPT_LOGS
) {
	const POLL_INTERVAL_MS = 500;
	const MAX_WAIT_MS = 60000 * 1.5; //1.5 min

	//Логи обязательно должны содержать слово "Creative", регистр не имеет значения
	const LOG_MESSAGES = {
		CREATIVE_LOADED: 'Creative loaded',
		CREATIVE_START_ATTEMPT: 'Creative attempting to start...',
		CREATIVE_PLAYING: 'Creative is playing...',
		CREATIVE_ENDED: 'Creative ended',
		CREATIVE_BANNER_SHOWN: 'Creative banner shown',
		CREATIVE_BANNER_SHOW_ERROR: 'Failed to show creative banner',
		CREATIVE_FAILED: 'Creative failed',
		VIDEO_START_FAILED: 'Creative video failed to start',
		POST_MESSAGE_FAILED: 'Failed to establish postmessage channel for creative',
		BANNER_POST_MESSAGE_FAILED: 'Failed to establish postmessage channel for banner inside creative',
		BANNER_CONTEXT_OBTAIN_FAILURE: 'Failed to get banner ctx inside creative'
	};
	const logger = new Logger();

	let urlToTest = testConfig.VPAID_CONFIG.TEST_URL;
	if (testConfig.PLACEMENT_TYPE === 'INBANNER') urlToTest = testConfig.INBANNER_CONFIG.TEST_URL;
	if (testConfig.PLACEMENT_TYPE === 'INBANNERVIDEO') urlToTest = testConfig.INBANNERVIDEO_CONFIG.TEST_URL;

	let attempts = 0;
	const maxAttempts = MAX_WAIT_MS / POLL_INTERVAL_MS;

	return (async () => {
		await this.driver.get(urlToTest);

		const ELEMENT_TIMEOUT = 5000;

		//Если тест инбаннера
		if (testConfig.PLACEMENT_TYPE == 'INBANNER') {
			console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_LOADED));
			try {
				//ждем 7 сек
				await this.driver.sleep(ELEMENT_TIMEOUT * 1.5);
				console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_BANNER_SHOWN));
			} catch (error) {
				console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_BANNER_SHOW_ERROR));
			}

			//закрываем сессию
			const session = await this.driver.getSession();
			const sessionId = session.getId();
			await this.driver.quit();
			this.reportSessionId(sessionId);

			return;
		}

		if (manuallyStartVideo) {
			// const videoElement = await this.driver.wait(
			// 	until.elementLocated(By.id('video-player')),
			// 	ELEMENT_TIMEOUT
			// );

			// if (!videoElement) {
			// 	const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
			// 	console.log(error);
			// 	await this.driver.quit();
			// 	throw new Error(error); //Принудительный выход из текущего теста
			// }

			// await this.driver.wait(until.elementIsVisible(videoElement), ELEMENT_TIMEOUT);

			//Перехват ВСЕХ ошибок и логов с момента загрузки посадочной страницы
			if (interceptLogs)
				await windowErrorInterceptor.call(this, 'window', 'red', { top: '10px', left: '0px' });

			await this.driver.sleep(ELEMENT_TIMEOUT);

			const videoStarted = await this.driver.executeScript(
				`
					try {
					//const video = arguments[0];
					const video = document.getElementById('video-player');
			   	video.muted = true;
					video.playsInline = true;
					video.autoplay = true;

			   	if (video.readyState < 2) video.load();
			  	video.play().catch(err => console.log('Playback blocked:', err));
					return true;
				} catch(err) {
					return false;
				}
			`
				//videoElement
			);

			if (!videoStarted) {
				const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
				console.log(error);
				await this.driver.quit();
				throw new Error(error); //Принудительный выход из текущего теста
			}

			// 	const textarea = await this.driver.wait(
			// 		until.elementLocated(By.css('textarea[name="custom"]')),
			// 		ELEMENT_TIMEOUT
			// 	);

			// if (!textarea) {
			// 	const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
			// 	console.log(error);
			// 	await this.driver.quit();
			// 	throw new Error(error); //Принудительный выход из текущего теста
			// }

			// 	// Clear any existing text and paste the URL
			// 	await textarea.clear();
			// 	await textarea.sendKeys(
			// 		'https://bs.serving-sys.ru/Serving/adServer.bs?c=23&cn=display&pli=1088428751&ord=[timestamp]&pcp=$$[[APP_ID]]$$&LineID=$$erid$$'
			// 	);

			// 	// Click the Test Ad button
			// 	const testAdButton = await this.driver.wait(
			// 		until.elementLocated(By.className('bg-light-blue')),
			// 		ELEMENT_TIMEOUT
			// 	);

			// 	if (!testAdButton) {
			// 		const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
			// 		console.log(error);
			// 		await this.driver.quit();
			// 		throw new Error(error); //Принудительный выход из текущего теста
			// 	}

			// 	await this.driver.wait(until.elementIsVisible(testAdButton), ELEMENT_TIMEOUT * 5);
			// 	await testAdButton.click();

			// 	const playerWrapper = await this.driver.wait(
			// 		until.elementLocated(By.className('test-player-wrapper')),
			// 		ELEMENT_TIMEOUT
			// 	);

			// 	if (!playerWrapper) {
			// 		const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
			// 		console.log(error);
			// 		await this.driver.quit();
			// 		throw new Error(error); //Принудительный выход из текущего теста
			// 	}

			// 	await this.driver.executeScript(
			// 		"arguments[0].scrollIntoView({ block: 'center', inline: 'center' });",
			// 		playerWrapper
			// 	);
			// }

			// let creativeIsLoaded = false;
			// try {
			// 	creativeIsLoaded = await this.driver.wait(async () => {
			// 		const isFrameDefined = await this.driver.executeScript(`
			//         return typeof window.frames[1] !== 'undefined' &&
			//                typeof window.frames[1][1] !== 'undefined';
			//     `);
			// 		return isFrameDefined;
			// 	}, ELEMENT_TIMEOUT * 3);
			// } catch (error) {}

			// if (!creativeIsLoaded) {
			// 	const error = logger.encodeLog(LOG_MESSAGES.VIDEO_START_FAILED);
			// 	console.log(error);
			// 	await this.driver.quit();
			// 	throw new Error(error); //Принудительный выход из текущего теста
		}

		await this.driver.sleep(ELEMENT_TIMEOUT);

		//#region Полностью ли проигралось видео/ отобразился баннер?
		console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_LOADED));

		const isInsideIframe = false;
		const rootWindow = isInsideIframe ? 'window.frames[1][1]' : 'window';

		const postMessageConnectionEstablished = await this.driver.executeScript(`
				try {
      		${rootWindow}.addEventListener('message', (e) => {
						if(!e.data) return;

						if(${rootWindow}._SZMK_CREATIVE_STARTED !== true) {
              ${rootWindow}._SZMK_CREATIVE_STARTED = 
							e.data?.includes('ebVideoStarted')
							|| e?.data.includes('eb25Per_Played')
							|| e?.data?.includes('mediaTimeUpdate');
							
							if(!${rootWindow}._SZMKDATA) ${rootWindow}._SZMKDATA = [];
						}	

            if(${rootWindow}._SZMK_CREATIVE_COMPLETED !== true) {
							if(${rootWindow}._SZMKDATA) ${rootWindow}._SZMKDATA.push(e.data);

    					${rootWindow}._SZMK_CREATIVE_COMPLETED = e.data.includes('ebVideoFullPlay');
						}
          });

					return true;
				} catch(err) {
					return false; 
				}
      `);

		if (!postMessageConnectionEstablished) {
			console.log(logger.encodeLog(LOG_MESSAGES.POST_MESSAGE_FAILED));
			await this.driver.quit();
			throw new Error(); //Принудительный выход из текущего теста
		}

		//#endregion

		//Перехват ВСЕХ ошибок и логов с фреймов
		// if (interceptLogs) {
		// 	//Фрейм с креативом
		// 	await windowErrorInterceptor.call(this, 'window[0]', 'blue', { top: '10px', left: '50vw' });
		// 	//Фрейм с кликовым баннером
		// 	await windowErrorInterceptor.call(this, 'window[1]', 'green', { top: '310px', left: '0px' });
		// }

		let ebClickReceived = false;
		try {
			await new Promise(async (resolve, reject) => {
				const interval = setInterval(async () => {
					const creativeHasStarted = isInsideIframe
						? await this.driver.executeScript(`
        	return window.frames?.[1]?.[1]?._SZMK_CREATIVE_STARTED || false;
      	`)
						: await this.driver.executeScript(`
        	return window._SZMK_CREATIVE_STARTED || false;
      	`);

					const creativeHasEnded = isInsideIframe
						? await this.driver.executeScript(`
        	return window.frames?.[1]?.[1]?._SZMK_CREATIVE_COMPLETED || false;
      	`)
						: await this.driver.executeScript(`
        	return window._SZMK_CREATIVE_COMPLETED || false;
      	`);

					if (!creativeHasStarted) {
						console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_START_ATTEMPT));
						++attempts;
					}

					if (creativeHasStarted) console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_PLAYING));

					// const dataEvents = await this.driver.executeScript(`
					// 	return window?._SZMKDATA || [];
					// `);

					if (interceptLogs) {
						const winErrorLogs = await this.driver.executeScript('return window.BSSTACKDBG');
						const VPAIDErrorLogs = await this.driver.executeScript(
							'return window.frames?.[0]?.BSSTACKDBG'
						);

						console.log('Window errors:', winErrorLogs);
						console.log('VPAID errors:', VPAIDErrorLogs);
					}

					//Очищаем интервал и резолвим промис в след. случаях:

					//Проверка на клик НЕ требуется:
					//- креатив не запустился и превышено количество допустимых попыток;
					//- креатив запустился и полностью отработал

					//Требуется проверка на клик:
					//- креатив не запустился и превышено количество допустимых попыток;
					//- креатив запустился, но не удалось получить контекст фрейма за установленное количество допустимых попыток;
					//- кретив запустился, контекст фрейма получен, но с ним по какой-то причинене удалось НЕ установить связь через postMessage за установленное количество допустимых попыток;
					//- кретив запустился, контекст фрейма получен и на нем (не-)отработал postMessage по полученю клика

					if (!creativeHasStarted && attempts >= maxAttempts) {
						clearInterval(interval);
						reject(false);
					}

					//Проверка клика
					if (creativeHasStarted && reportClick) {
						const bannerContextReceived = await this.driver.executeScript(`
								return Boolean(${rootWindow}.frames[1]);
							`);

						if (!bannerContextReceived && attempts >= maxAttempts) {
							clearInterval(interval);
							reject(false);
						}

						if (!bannerContextReceived) return;

						const bannerPostMessageConnectionEstablished = await this.driver.executeScript(`
							try {
      						${rootWindow}.frames[1].addEventListener('message', (e) => {
									if(!e.data) return;

									if(${rootWindow}._SZMK_EB_CLICK_RECEIVED !== true) 
    	          		${rootWindow}._SZMK_EB_CLICK_RECEIVED = e.data.includes('ebclickthrough');
								
          	});

								return true;
							} catch(err) {
							return false; 
						}
	      `);

						if (!bannerPostMessageConnectionEstablished) {
							clearInterval(interval);
							reject(false);
						}

						ebClickReceived = await this.driver.executeScript(`
        		return ${rootWindow}._SZMK_EB_CLICK_RECEIVED || false;
      		`);

						if (ebClickReceived) {
							clearInterval(interval);
							resolve(true);
						}
					}

					if (creativeHasEnded) {
						// console.log(
						// 	logger.encodeLog(
						// 		`Creative data: ${dataEvents?.map((data) => data).join(';') || []}`
						// 	)
						// );

						clearInterval(interval);
						resolve(true);
					}
				}, POLL_INTERVAL_MS);
			});
		} catch (error) {
			console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_FAILED));
		}

		console.log(logger.encodeLog(LOG_MESSAGES.CREATIVE_ENDED));

		const session = await this.driver.getSession();
		const sessionId = session.getId();
		await this.driver.quit();

		this.reportSessionId(sessionId);

		if (reportClick) this.reportClickResult(ebClickReceived);
	})();
}

module.exports = startCreative;
