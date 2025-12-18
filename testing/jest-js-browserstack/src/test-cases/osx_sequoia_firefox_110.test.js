const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		os: 'OS X',
		osVersion: 'Sequoia',
		browserVersion: '110.0',
		browserName: 'Firefox',
		projectName: 'My Project',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY,
		buildName: 'osx_sequoia_firefox_110'
	},
	'browserName': 'Firefox',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
