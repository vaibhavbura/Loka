// Service to fetch stories from Times of India RSS Feeds
// Free, Real-time, No API Key required

export async function fetchStories(category = "national") {
  const CATEGORY_MAP = {
    national: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
    international: "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms",
    cricket: "https://timesofindia.indiatimes.com/rssfeeds/54829.cms",
    sports: "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms", // General Sports
    tech: "https://timesofindia.indiatimes.com/rssfeeds/66949542.cms",
    business: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms",
    science: "https://timesofindia.indiatimes.com/rssfeeds/-2128672765.cms", // Science & Environment
    stocks: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms", // Business fallback
    space: "https://timesofindia.indiatimes.com/rssfeeds/-2128672765.cms", // Science fallback
  };

  const url = CATEGORY_MAP[category] || CATEGORY_MAP.national;

  try {
    const res = await fetch(url);
    const text = await res.text();
    
    // Parse RSS XML using Regex (since we can't use DOMParser in RN easily without polyfills)
    const items = parseRSS(text);

    if (items.length === 0) throw new Error("No articles found");

    return {
      success: true,
      data: items.map((item, idx) => ({
        id: item.link || idx.toString(),
        title: category.toUpperCase(),
        headline: item.title,
        description: item.description,
        image: item.image,
        source: "Times of India",
        duration: 6000,
        unread: true,
        time: item.pubDate
      })),
    };
  } catch (err) {
    console.log("⚠️ RSS Fetch failed, using fallback.", err.message);
    return {
      success: true,
      data: getFallbackStories(category)
    };
  }
}

// Simple Regex-based RSS Parser
function parseRSS(xml) {
  const items = [];
  const itemRegex = /<item>([\s\S]*?)<\/item>/g;
  let match;

  while ((match = itemRegex.exec(xml)) !== null) {
    const itemContent = match[1];
    
    const title = extractTag(itemContent, "title");
    const description = extractTag(itemContent, "description");
    const link = extractTag(itemContent, "link");
    const pubDate = extractTag(itemContent, "pubDate");
    
    // Extract image from enclosure or description
    let image = extractAttribute(itemContent, "enclosure", "url");
    if (!image) {
        // Try to find image in description if not in enclosure
        const imgMatch = /<img[^>]+src="([^">]+)"/g.exec(description);
        if (imgMatch) image = imgMatch[1];
    }

    // Clean up title and description (remove CDATA and HTML tags)
    const cleanTitle = cleanText(title);
    const cleanDesc = cleanText(description).replace(/<[^>]*>/g, "").slice(0, 150) + "...";

    if (image && cleanTitle) {
        items.push({
            title: cleanTitle,
            description: cleanDesc,
            link,
            image,
            pubDate
        });
    }
  }
  return items.slice(0, 15); // Limit to 15 stories
}

function extractTag(xml, tag) {
  const regex = new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?(.*?)(?:\\]\\]>)?<\/${tag}>`, "s");
  const match = regex.exec(xml);
  // If the regex with CDATA optional check fails, try a simpler one and then clean
  if (!match) {
      const simpleRegex = new RegExp(`<${tag}>([\\s\\S]*?)<\/${tag}>`, "s");
      const simpleMatch = simpleRegex.exec(xml);
      return simpleMatch ? simpleMatch[1] : null;
  }
  return match ? match[1] : null;
}

function extractAttribute(xml, tag, attr) {
  const regex = new RegExp(`<${tag}[^>]*${attr}="([^"]*)"`, "i");
  const match = regex.exec(xml);
  return match ? match[1] : null;
}

function cleanText(text) {
  if (!text) return "";
  return text
    .replace(/<!\[CDATA\[/g, "") // Remove start CDATA
    .replace(/\]\]>/g, "")       // Remove end CDATA
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function getFallbackStories(category) {
    return [
        {
          id: "mock1",
          title: category.toUpperCase(),
          headline: "RSS Feed Unavailable - Showing Cached Data",
          image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=800&q=80",
          source: "System",
          duration: 5000,
          unread: true,
          time: new Date().toISOString()
        },
        {
          id: "mock2",
          title: category.toUpperCase(),
          headline: "India's Tech Sector Booms with AI Innovations",
          image: "https://images.unsplash.com/photo-1512341689857-198e7e2f3ca8?auto=format&fit=crop&w=800&q=80",
          source: "TechDaily",
          duration: 5000,
          unread: true,
          time: new Date().toISOString()
        }
      ];
}
