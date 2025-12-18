const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy S21',
		osVersion: '12.0',
		realMobile: 'true',
		browserName: 'samsung',
		buildName: 'samsung_s21_android_12_samsung'
	},
	'browserName': 'samsung',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru',
	'buildIdentifier': 'samsung_s21_android_12_samsung'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
