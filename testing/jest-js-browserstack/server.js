const express = require('express');
const envPath = `${__dirname}/.env`;
require('dotenv').config({ path: envPath });
const testConfig = require('./src/test.config');

const app = express();
const PORT = process.env.PORT || 3000;

//Получаем список тестов
const testsPaths = require('./test-paths.js');

//Загружаем исполнитель тестов
const TestRunner = require('./commands/TestRunner.js');

//Запускаем тесты (перезапускается автоматически когда меняется содержимое файла testPaths)
TestRunner.runTests(testsPaths, {
	validateMetrics: !testConfig.IS_CLICK_TEST,
	validateClick: testConfig.IS_CLICK_TEST,
	typeOfPlacement: testConfig.PLACEMENT_TYPE
});

// const cors = require('cors');
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// app.post('/api/errors', (req, res) => {
// 	const errorData = {
// 		...req.body,
// 		id: Date.now(),
// 		timestamp: new Date().toISOString(),
// 		userAgent: req.headers['user-agent'],
// 		ip: req.ip
// 	};

// 	console.log(errorData);
// 	//res.json({ success: true, id: errorData.id });
// });

app.listen(PORT);
