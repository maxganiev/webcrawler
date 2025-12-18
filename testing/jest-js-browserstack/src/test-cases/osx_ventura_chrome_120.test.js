const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'OS X',
		osVersion: 'Ventura',
		browserVersion: '120.0',
		browserName: 'Chrome',
		projectName: 'My Project',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY,
		buildName: 'osx_ventura_chrome_120'
	},
	'browserName': 'Chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
