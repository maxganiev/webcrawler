/**
 * @typedef {import('../src/types').LogsValidatorResult} LogsValidatorResult
 * @typedef {import('../src/types').LogsValidatorArrayResult} LogsValidatorArrayResult
 * @typedef {import('../src/types').MetricsValidationResult} MetricsValidationResult
 * */

class MetricsValidator {
	/**
	 *
	 * @param {string[]?} allLogsMustHaveParams //ВСЕ параметры должны присутствовать во ВСЕХ логах
	 * @param {string[][]?} anyOfMustHaveParams //ОДИН ИЗ параметров каждого подмассива должен присутствовать во ВСЕХ логах
	 * @param {string[]?} uniqueMustHaveParams //Уникальный параметр, ожидается только в ОДНОМ логе из пачки, но может и дублироваться
	 */
	constructor(allLogsMustHaveParams = [], anyOfMustHaveParams = [[]], uniqueMustHaveParams = []) {
		this.allLogsMustHaveParams = allLogsMustHaveParams;
		this.anyOfMustHaveParams = anyOfMustHaveParams;
		this.uniqueMustHaveParams = uniqueMustHaveParams;

		Object.preventExtensions(this);
	}

	/**
	 *
	 * @param {string[]} logs
	 * @returns {MetricsValidationResult}
	 */
	validateMetrics(logs) {
		/**@type {MetricsValidationResult} */
		const data = {
			failedyAllMustHaveParams: {},
			failedyAnyOfMustHaveParams: {},
			failedUniqueParams: [],
			failedByParsing: []
		};

		const passedUniqueParams = {};
		const wrongParsingPatterns = ['[Object object]'];

		for (const log of logs) {
			//Наличие ВСЕХ обязательные параметров в логе
			for (const param of this.allLogsMustHaveParams) {
				if (!log.includes(param)) {
					if (!data.failedyAllMustHaveParams[log]) data.failedyAllMustHaveParams[log] = [];

					data.failedyAllMustHaveParams[log].push({ param });
				}
			}

			//Наличие ОДНОГО ИЗ обязательных параметров в логе
			for (const paramArr of this.anyOfMustHaveParams) {
				for (const paramIdx in paramArr) {
					const param = paramArr[paramIdx];

					//Как только первый из обязательных параметров найден - выходим из цикла
					if (log.includes(param)) break;
					//Если итерация дошла до последнего элемента подмассива (те не было выхода из цикла по условию выше),
					//значит не один из обязательных логов не найден и лог помечается как failedAnyOfMustHaveParams
					else if (parseInt(paramIdx) === paramArr.length - 1) {
						if (!data.failedyAnyOfMustHaveParams[log])
							data.failedyAnyOfMustHaveParams[log] = [];

						data.failedyAnyOfMustHaveParams[log].push({ paramArr });
					}
				}
			}

			//Наличие уникального параметра в логе
			for (const param of this.uniqueMustHaveParams) {
				if (log.includes(param)) {
					if (!passedUniqueParams[log]) passedUniqueParams[log] = [];

					passedUniqueParams[log].push({ param });
				}
			}

			//Наличие ошибок парсинга
			if (wrongParsingPatterns.some((pattern) => log.includes(pattern))) data.failedByParsing.push(log);
		}

		data.failedUniqueParams = this.uniqueMustHaveParams.filter(
			(item) =>
				Object.values(passedUniqueParams)
					.flatMap((values) => values)
					.findIndex((value) => value.param === item) === -1
		);

		return data;
	}

	/**
	 *
	 * @param {MetricsValidationResult} metricsResult
	 * @returns {'Test passed' | 'Test failed'}
	 */
	evaluateMetricsResult(metricsResult) {
		return metricsResult.failedUniqueParams.length === 0 &&
			Object.keys(metricsResult.failedyAllMustHaveParams).length === 0 &&
			Object.keys(metricsResult.failedyAnyOfMustHaveParams).length === 0
			? 'Test passed'
			: 'Test failed';
	}
}

module.exports = MetricsValidator;
