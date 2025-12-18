const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'Windows',
		osVersion: '8',
		browserVersion: '85.0',
		projectName: 'My Project',
		buildName: 'windows_8_chrome_85',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY
	},
	'browserName': 'Chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
