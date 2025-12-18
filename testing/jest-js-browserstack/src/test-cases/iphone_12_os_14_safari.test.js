const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone 12',
		osVersion: '14',
		realMobile: 'true',
		browserName: 'safari',
		buildName: 'iphone_12_os_14_safari'
	},
	'browserName': 'safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
