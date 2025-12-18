const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone 13 Pro Max',
		osVersion: '18',
		realMobile: 'true',
		browserName: 'safari',
		buildName: 'iphone_13_pro_max_os_18_safari',
		buildTag: 'iphone_13_pro_max_os_18_safari'
	},
	'browserName': 'safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
