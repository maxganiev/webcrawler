const JestTester = require('../../JestTester');
const loadSite = require('../loadSite');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone 15 Pro Max',
		osVersion: '17',
		realMobile: 'true',
		browserName: 'chromium'
	},
	'browserName': 'chromium'
};

const tester = new JestTester(capabilities, 15000);
tester.init(loadSite.bind(tester));
