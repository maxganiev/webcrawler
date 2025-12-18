const JestTester = require('../../JestTester');
const loadSite = require('../loadSite');

const capabilities = {
	'bstack:options': {
		deviceName: 'iPhone SE 2020',
		osVersion: '16',
		realMobile: 'true',
		browserName: 'safari'
	},
	'browserName': 'safari'
};

const tester = new JestTester(capabilities, 15000);
tester.init(loadSite.bind(tester));
