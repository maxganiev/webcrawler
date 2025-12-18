const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'Google Pixel 10 Pro XL',
		osVersion: '16.0',
		realMobile: 'true',
		browserName: 'chrome',
		buildName: 'google_pixel_10_pro_xl_android_16_chrome'
	},
	'browserName': 'chrome',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
