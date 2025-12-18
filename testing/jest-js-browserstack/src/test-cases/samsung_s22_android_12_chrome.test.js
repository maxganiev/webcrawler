const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy S22',
		osVersion: '12.0',
		realMobile: 'true',
		browserName: 'chrome',
		buildName: 'samsung_s22_android_12_chrome'
	},
	'browserName': 'chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
