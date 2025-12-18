const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'OS X',
		osVersion: 'Ventura',
		browserVersion: '16.5',
		browserName: 'Safari',
		projectName: 'My Project',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY,
		buildName: 'osx_catalina_chrome_100'
	},
	'browserName': 'Safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
