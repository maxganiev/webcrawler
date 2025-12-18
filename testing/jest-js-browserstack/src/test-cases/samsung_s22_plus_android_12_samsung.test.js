const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy S22 Plus',
		osVersion: '12.0',
		realMobile: 'true',
		browserName: 'samsung',
		buildName: 'samsung_s22_plus_android_12_samsung'
	},
	'browserName': 'samsung',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
