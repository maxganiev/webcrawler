const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy S10',
		osVersion: '9.0',
		realMobile: 'true',
		browserName: 'chrome',
		buildName: 'samsung_s10_android_9_chrome'
	},
	'browserName': 'chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
