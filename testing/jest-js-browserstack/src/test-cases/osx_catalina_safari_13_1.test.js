const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'OS X',
		osVersion: 'Catalina',
		browserVersion: '13.1',
		browserName: 'Safari',
		projectName: 'My Project',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY,
		buildName: 'osx_catalina_safari_13_1'
	},
	'browserName': 'Safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
