/**
 * @typedef {import('../types').ElementStats} ElementStats
 */
const { JSDOM } = require('jsdom');

class DomAnalyserProvider {
	/**
	 *
	 * @param {string} html
	 * @param {boolean} needTextContent
	 * @returns {ElementStats[]}
	 */
	analyse(html, needTextContent = false) {
		const dom = new JSDOM(html);
		const document = dom.window.document;

		const allElements = document.querySelectorAll('*');
		const elementsStats = {};

		Array.from(allElements).forEach((elem) => {
			const tagName = elem.tagName;
			if (!tagName) return;
			if (!elementsStats[tagName]) elementsStats[tagName] = { tagName, count: 0 };
			++elementsStats[tagName].count;

			if (needTextContent) {
				if (!elementsStats[tagName].data) elementsStats[tagName].data = [];

				const currentElemData = {
					tagName,
					textContent: elem.textContent
				};

				elementsStats[tagName].data.push(currentElemData);
			}
		});

		const result = Object.values(elementsStats).sort((a, b) => (b.count < a.count ? -1 : 1));

		return result;
	}
}

module.exports = DomAnalyserProvider;
