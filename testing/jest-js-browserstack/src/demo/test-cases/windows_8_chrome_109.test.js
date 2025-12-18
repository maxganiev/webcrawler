const JestTester = require('../../JestTester');
const loadSite = require('../loadSite');

const capabilities = {
	'bstack:options': {
		os: 'Windows',
		osVersion: '8',
		browserVersion: '109.0',
		projectName: 'My Project',
		buildName: 'Build 1.0',
		sessionName: 'Test Session',
		userName: process.env.BROWSERSTACK_USER,
		accessKey: process.env.BROWSERSTACK_KEY
	},
	'browserName': 'Chrome'
};

const tester = new JestTester(capabilities, 15000);
tester.init(loadSite.bind(tester));
