const fs = require('fs');
const path = require('path');

class FileReaderProvider {
	constructor() {
		this.staticPath = path.join(process.cwd(), 'static');

		Object.freeze(this);
	}

	/**
	 *
	 * @param {string} filePath
	 * @returns {{}[]?}
	 */
	getJSON(filePath) {
		try {
			const builtPath = path.join(this.staticPath, filePath);
			return JSON.parse(fs.readFileSync(builtPath, 'utf8'));
		} catch (error) {
			console.log(error);
		}
	}
}

module.exports = FileReaderProvider;
