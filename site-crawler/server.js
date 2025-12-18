const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

//Middlewares
app.use(express.text());
app.use(express.json());

//Routes
const CrawlerRouter = require('./routes/api/crawl');
app.use('/api/crawl', CrawlerRouter);

app.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
