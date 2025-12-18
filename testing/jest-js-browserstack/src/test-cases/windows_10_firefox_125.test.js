const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'Windows',
		osVersion: '10',
		browserVersion: '125.0',
		projectName: 'My Project',
		buildName: 'windows_10_firefox_125',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY
	},
	'browserName': 'Firefox',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
