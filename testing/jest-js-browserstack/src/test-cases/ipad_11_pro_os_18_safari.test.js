const JestTester = require('../JestTester');
const startCreative = require('../startCreative');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPad Pro 11 2021',
		osVersion: '18',
		realMobile: 'true',
		browserName: 'safari',
		buildName: 'ipad_11_pro_os_18_safari'
	},
	'browserName': 'safari',
	'networkLogsIncludeHosts': 'bs.serving-sys.ru'
};

const tester = new JestTester(capabilities);
tester.init(startCreative.bind(tester));
