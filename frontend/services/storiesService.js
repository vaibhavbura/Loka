// storiesService.js
export async function fetchStories(category = "national") {
  const API_KEY = "ed62004ef5e148f3aeaadd312ee855e6"; 
  const pageSize = 12;

  const CATEGORY_MAP = {
    national: `https://newsapi.org/v2/top-headlines?country=in`,
    international: `https://newsapi.org/v2/top-headlines?language=en`,
    space: `https://newsapi.org/v2/everything?q=space OR nasa OR spacex`,
    stocks: `https://newsapi.org/v2/everything?q=stock market OR finance`,
    weather: `https://newsapi.org/v2/everything?q=weather forecast`,
    tech: `https://newsapi.org/v2/top-headlines?category=technology`,
  };

  const url = `${CATEGORY_MAP[category]}&pageSize=${pageSize}&apiKey=${API_KEY}`;

  try {
    const res = await fetch(url);
    const json = await res.json();

    if (!json?.articles) return { success: false };

    const valid = json.articles.filter(a => a.urlToImage && a.title !== "[Removed]");

    return {
      success: true,
      data: valid.map((a, idx) => ({
        id: a.url ?? idx,
        title: category.toUpperCase(),
        headline: a.title,
        image: a.urlToImage,
        duration: 6000,
        unread: true,
        time: a.publishedAt
      })),
    };
  } catch (err) {
    return { success: false, error: err };
  }
}
