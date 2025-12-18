const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone 15 Plus',
		osVersion: '17',
		realMobile: 'true',
		browserName: 'safari',
		buildName: 'iphone_15_os_17_safari',
		buildTag: 'iphone_15_os_17_safari'
	},
	'browserName': 'safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
