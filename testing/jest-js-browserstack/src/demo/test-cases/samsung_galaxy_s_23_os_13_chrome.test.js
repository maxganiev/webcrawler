const JestTester = require('../../JestTester');
const loadSite = require('../loadSite');

const capabilities = {
	'bstack:options': {
		deviceName: 'Samsung Galaxy S23',
		osVersion: '13',
		realMobile: 'true',
		browserName: 'chrome'
	},
	'browserName': 'chrome'
};

const tester = new JestTester(capabilities, 15000);
tester.init(loadSite.bind(tester));
