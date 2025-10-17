import puppeteer from 'puppeteer';
import * as cheerio from 'cheerio';

const main = async () => {
    let browser;
    
    try {
        // #1 Puppeteer 인스턴스 생성
        browser = await puppeteer.launch({
            // Browser를 GUI 없이 사용할지 여부, 운영 환경에선 true로 설정 해주자
            headless: false, 
            args: [
                '--no-sandbox',
                '--disable-setuid-sandbox',
            ],
        });

        // #2 새로운 페이지 (탭) 생성
        const page = await browser.newPage();

        // #3 네이버 뉴스 페이지 이동
        await page.goto('https://news.naver.com/', { 
            waitUntil: 'networkidle0',
            timeout: 30000  // 30초 타임아웃
        });

        // #4 대상 뉴스 카드 element selector를 선언하고 화면에 보이면 클릭
        const newsCardElementSelector = '#ct > div > section.main_content > div.main_brick > div > div:nth-child(1)'
        // 확실히 화면에 들어올 때까지 대기 (10초 타임아웃)
        await page.waitForSelector(newsCardElementSelector, { 
            visible: true,
            timeout: 10000
        }); 
        await page.click(newsCardElementSelector);

        // #5 대상 뉴스의 제목과 본문의 텍스트를를 추출
        const titleElementSelector = '#title_area > span'
        const articleElementSelector = '#newsct_article'
        await page.waitForSelector(titleElementSelector, {
            visible: true,
            timeout: 10000
        });
        const $ = cheerio.load(await page.content());
        const title = $(titleElementSelector).text();
        const article = $(articleElementSelector).text();

        // #6 제목과 본문의 텍스트를 콘솔에 출력
        console.log({ title, article })

    } catch (error) {
        console.error('에러가 발생했습니다:', error.message);
    } finally {
        // #7 브라우저 인스턴스 종료 (에러가 나도 반드시 실행)
        if (browser) {
            await browser.close();
        }
    }
};
main();

