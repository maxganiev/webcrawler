module.exports = {
	IS_DEV_MODE: true,
	/**@type {'VPAID' | 'INBANNER' | 'INBANNERVIDEO'} */
	PLACEMENT_TYPE: 'VPAID',
	IS_CLICK_TEST: false,
	INTERCEPT_LOGS: false, //Выводит логи ошибок в HTML (как правило, нужно для IOS/ Android)
	VPAID_CONFIG: {
		TEST_URL: 'https://preview.adserving.ru/BurstingScript/player/base-interface.html?preroll=https%3A%2F%2Fbs.serving-sys.ru%2FServing%2FadServer.bs%3Fc%3D23%26cn%3Ddisplay%26pli%3D1088428751%26ord%3D%5Btimestamp%5D%26pcp%3D%24%24%5B%5BAPP_ID%5D%5D%24%24%26LineID%3D%24%24erid%24%24&midroll=&postroll=&overlay=&player-type=html5&width=640&height=360&controls=true&auto-start=false&script-access=always&wmode=opaque'

		// TEST_URL: 'https://preview.adserving.ru/BurstingScript/player/base-interface.html?preroll=https%3A%2F%2Fbs.serving-sys.ru%2FServing%2FadServer.bs%3Fc%3D23%26cn%3Ddisplay%26pli%3D1088649785%26ord%3D%24%7BCACHEBUSTER%7D%26LineID%3D%24%24viewability%3D%24%7BVIEWABLE_ENC%7D%26token%3D%24%7BTOKEN_ORD%7D%24%24%26puid%3D%24%24%24%7BDEVICEID%7D%24%24&midroll=&postroll=&overlay=&player-type=html5&width=640&height=360&controls=true&auto-start=false&script-access=always&wmode=opaque'

		//TEST_URL: 'https://adplayer.pro/developer/vast_inspector'

		//rutube click
		// TEST_URL: 'https://preview.adserving.ru/BurstingScript/player/base-interface.html?preroll=https%3A%2F%2Fbs.serving-sys.ru%2FServing%2FadServer.bs%3Fc%3D23%26cn%3Ddisplay%26pli%3D1088480913%26ord%3D%5Btimestamp%5D%26LineID%3D%24%24erid%24%24&midroll=&postroll=&overlay=&player-type=html5&width=640&height=360&controls=true&auto-start=false&script-access=always&wmode=opaque'
	},

	INBANNERVIDEO_CONFIG: {
		// TEST_URL: 'https://preview.adserving.ru/#https%3A%2F%2Fbs.serving-sys.ru%2FServing%2FadServer.bs%3Fc%3D28%26cn%3Ddisplay%26pli%3D1088362728%26w%3D300%26h%3D250%26ord%3D%24%7BCACHEBUSTER%7D%26z%3D10000%26ncu%3D%24%24%24%7BCLICK_URL%7D%24%24%26LineID%3D%24%24%24%7BTOKEN_ORD%7D%24%24'

		TEST_URL: 'https://ds.serving-sys.ru/BurstingCachedScriptsDev/test-page/bannervideo.html'
	},

	INBANNER_CONFIG: {
		// TEST_URL: 'https://preview.adserving.ru/#https%3A%2F%2Fbs.serving-sys.ru%2FServing%2FadServer.bs%3Fc%3D28%26cn%3Ddisplay%26pli%3D1088288077%26w%3D300%26h%3D250%26ord%3D%24%7BCACHEBUSTER%7D%26z%3D10000%26ncu%3D%24%24%24%7BCLICK_URL%7D%24%24%26LineID%3D%24%24%24%7BTOKEN_ORD%7D%24%24'

		TEST_URL: 'https://ds.serving-sys.ru/BurstingCachedScriptsDev/test-page/banner.html'
	}
};
