import axios from 'axios';
import puppeteer from 'puppeteer';

export interface YouTubeMetadata {
  title: string;
  description: string;
  thumbnailUrl: string;
}

export interface TwitterMetadata {
  text: string;
  author: string;
  mediaUrls: string[];
}

interface ContentMetadata {
  title: string;
  content: string;
  thumbnail: string | null;
}

// Handle plain note
export const handleNote = async (title: string, content: string): Promise<ContentMetadata> => ({
  title: title || 'Untitled Note',
  content: content || '',
  thumbnail: null
});

// ==================== YOUTUBE (API) ====================
export const fetchYouTube = async (url: string): Promise<ContentMetadata> => {
  const videoId = extractYoutubeVideoId(url);
  if (!videoId) throw new Error('Invalid YouTube URL');

  const response = await axios.get(
    `https://www.googleapis.com/youtube/v3/videos?id=${videoId}&key=${process.env.YOUTUBE_API_KEY}&part=snippet`
  );

  const video = response.data.items[0]?.snippet;
  if (!video) throw new Error('YouTube metadata not found');

  return {
    title: video.title,
    content: `${video.description}\n\n${url}`,
    thumbnail: video.thumbnails.high?.url || null
  };
};

// ==================== TWITTER (Puppeteer) ====================
export const fetchTwitter = async (url: string): Promise<ContentMetadata> => {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await setPageDefaults(page);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('body');

    const metadata = await page.evaluate(() => {
      const tweetText = document.querySelector('article div[data-testid="tweetText"]')?.textContent?.trim() || 'No tweet content';
      const author = document.querySelector('article a[role="link"] span')?.textContent?.trim() || 'Unknown';
      return { author, tweetText };
    });

    return {
      title: `Tweet by ${metadata.author}`,
      content: `${metadata.tweetText}\n\n${url}`,
      thumbnail: null,
    };
  } finally {
    await browser.close();
  }
};

// ==================== GENERIC WEBSITE (Puppeteer) ====================
export const fetchWebsite = async (url: string): Promise<ContentMetadata> => {
  const browser = await launchBrowser();

  try {
    const page = await browser.newPage();
    await setPageDefaults(page);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    await page.waitForSelector('body');

    return await page.evaluate(() => {
      const title = document.title || 'Untitled';
      const content = document.body.innerText?.trim() || '';

      const ogImage = document.querySelector('meta[property="og:image"]')?.getAttribute('content');
      const firstImage = document.querySelector('img')?.getAttribute('src');

      const thumbnail = ogImage || firstImage || null;
      const absoluteUrl = thumbnail && !thumbnail.startsWith('http')
        ? new URL(thumbnail, window.location.origin).href
        : thumbnail;

      return { title, content, thumbnail: absoluteUrl };
    });
  } finally {
    await browser.close();
  }
};

// ==================== YOUTUBE (API Raw Metadata) ====================
export const getYoutubeMetadata = async (videoUrl: string): Promise<YouTubeMetadata> => {
  const videoId = extractYoutubeVideoId(videoUrl);
  const API_KEY = process.env.YOUTUBE_API_KEY;

  const response = await axios.get(
    `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${API_KEY}`
  );

  const video = response.data.items[0].snippet;

  return {
    title: video.title,
    description: video.description,
    thumbnailUrl: video.thumbnails.maxres?.url || video.thumbnails.high.url || video.thumbnails.default.url
  };
};

// ==================== TWITTER (API Raw Metadata) ====================
export const getTwitterMetadata = async (tweetUrl: string): Promise<TwitterMetadata> => {
  const tweetId = extractTweetId(tweetUrl);
  const bearerToken = process.env.TWITTER_BEARER_TOKEN?.trim();
  if (!bearerToken) throw new Error('Twitter Bearer Token is not configured');

  const response = await axios.get(
    `https://api.twitter.com/2/tweets/${tweetId}`,
    {
      headers: {
        'Authorization': `Bearer ${bearerToken}`,
        'Content-Type': 'application/json',
      },
      params: {
        'expansions': 'attachments.media_keys',
        'media.fields': 'url,preview_image_url,type'
      }
    }
  );

  const mediaUrls = response.data.includes?.media?.map((media: any) => {
    return media.type === 'video' ? media.preview_image_url : media.url;
  }) || [];

  return {
    text: response.data.data.text,
    author: response.data.data.author_id,
    mediaUrls
  };
};

// ==================== HELPERS ====================
function extractYoutubeVideoId(url: string): string {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  //@ts-ignore
  return (match && match[2].length === 11) ? match[2] : '';
}

function extractTweetId(url: string): string {
  const matches = url.match(/twitter\.com\/\w+\/status\/(\d+)/);
  //@ts-ignore
  return matches ? matches[1] : '';
}

async function launchBrowser() {
  return puppeteer.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-accelerated-2d-canvas',
      '--no-first-run',
      '--no-zygote',
      '--single-process',
      '--disable-gpu',
      '--ignore-certificate-errors'
    ],
    timeout: 60000
  });
}

async function setPageDefaults(page: puppeteer.Page) {
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  );
}
