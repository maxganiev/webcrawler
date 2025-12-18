const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone 14 Pro',
		osVersion: '16',
		realMobile: 'true',
		browserName: 'safari',
		buildName: 'iphone_14_pro_os_16_safari.test'
	},
	'browserName': 'safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
