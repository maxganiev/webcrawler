const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy A52',
		osVersion: '11.0',
		realMobile: 'true',
		browserName: 'chrome',
		buildName: 'samsung_a52_android_11_chrome'
	},
	'browserName': 'chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
