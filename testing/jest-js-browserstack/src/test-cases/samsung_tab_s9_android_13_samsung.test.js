const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy Tab S9',
		osVersion: '13.0',
		realMobile: 'true',
		browserName: 'samsung',
		buildName: 'samsung_tab_s9_android_13_samsung'
	},
	'browserName': 'samsung',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
