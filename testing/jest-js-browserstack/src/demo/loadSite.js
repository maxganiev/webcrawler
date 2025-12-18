async function loadSite() {
	return await this.driver.get('https://esq.elcomspb.ru/');
}

module.exports = loadSite;
