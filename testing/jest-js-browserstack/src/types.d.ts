interface LogsValidatorResult {
	[logUrl: string]: { param: string }[];
}

interface LogsValidatorArrayResult {
	[logUrl: string]: { paramArr: string[] }[];
}

interface MetricsValidationResult {
	failedyAllMustHaveParams: LogsValidatorResult;
	failedyAnyOfMustHaveParams: LogsValidatorArrayResult;
	failedUniqueParams: string[];
	failedByParsing: string[];
}

interface LogRaw {
	page_ref: string;
	startedDateTime: string;
	time: number;
	request: { url: string };
}

interface TestOutput {
	testName?: string;
	testSessionId?: string;
	metricsValidationResult?: MetricsValidationResult;
	count?: number;
	testResult?: string;
}

interface Test {
	batch_id: number;
	name: string;
	sessionId: string;
	logPath: string;
	output: TestOutput;
}

export { LogsValidatorResult, LogsValidatorArrayResult, MetricsValidationResult, Test, TestOutput, LogRaw };
