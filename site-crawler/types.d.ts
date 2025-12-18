import { WebDriver } from 'selenium-webdriver';

interface PayloadCrawlOption {
	url: string;
	takeScreenshot?: boolean;
	needTextContent?: boolean;
}

interface ElementDetails {
	tagName: string;
	textContent: string;
}

interface ElementStats {
	tagName: string;
	count: number;
	data: ElementDetails[];
}

interface CrawlDetails {
	id: number;
	url: string;
	title: string;
	stats: ElementStats[];
	timestamp: string;
	screenshot?: string;
}

interface StatusMessage {
	success: boolean;
	statusMessage: string;
}

interface CrawlStartStatus extends StatusMessage {}

interface Job {
	id: number;
	crawlOptions: PayloadCrawlOption;
	crawlResult: CrawlDetails;
	status: 'pending' | 'processed' | 'failed';
	driver?: WebDriver;
}

export type { PayloadCrawlOption, CrawlStartStatus, CrawlDetails, ElementDetails, ElementStats, Job };
