import { get, off, onValue, ref } from 'firebase/database';
import { database } from '../config/firebase';

export interface NewsItem {
  id: string;
  title: string;
  content: string;
  author: string;
  publishedAt: string;
  category: 'race' | 'driver' | 'team' | 'technical' | 'general';
  imageUrl?: string;
  tags: string[];
}

class FirebaseNewsService {
  private newsRef = ref(database, 'news');

  /**
   * Fetch all news items
   */
  async fetchNews(): Promise<NewsItem[]> {
    try {
      const snapshot = await get(this.newsRef);
      if (snapshot.exists()) {
        const newsData = snapshot.val();
        const newsItems: NewsItem[] = [];

        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          if (data && typeof data === 'object' && data.title) {
            newsItems.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });

        // Sort by publishedAt (newest first)
        return newsItems.sort(
          (a, b) =>
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime()
        );
      }
      return [];
    } catch (error) {
      console.error('Error fetching news:', error);
      throw error;
    }
  }

  /**
   * Subscribe to real-time news updates
   */
  subscribeToNews(callback: (news: NewsItem[]) => void): () => void {
    const listener = onValue(this.newsRef, snapshot => {
      if (snapshot.exists()) {
        const newsData = snapshot.val();
        const newsItems: NewsItem[] = [];

        snapshot.forEach(childSnapshot => {
          const data = childSnapshot.val();
          if (data && typeof data === 'object' && data.title) {
            newsItems.push({
              id: childSnapshot.key!,
              ...data,
            });
          }
        });

        // Sort by publishedAt (newest first)
        newsItems.sort(
          (a, b) =>
            new Date(b.publishedAt).getTime() -
            new Date(a.publishedAt).getTime()
        );

        callback(newsItems);
      } else {
        callback([]);
      }
    });

    return () => off(this.newsRef, 'value', listener);
  }

  /**
   * Get news by category
   */
  async getNewsByCategory(category: NewsItem['category']): Promise<NewsItem[]> {
    const allNews = await this.fetchNews();
    return allNews.filter(news => news.category === category);
  }

  /**
   * Search news by title or content
   */
  async searchNews(query: string): Promise<NewsItem[]> {
    const allNews = await this.fetchNews();
    const lowercaseQuery = query.toLowerCase();

    return allNews.filter(
      news =>
        news.title.toLowerCase().includes(lowercaseQuery) ||
        news.content.toLowerCase().includes(lowercaseQuery) ||
        news.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }
}

export default new FirebaseNewsService();
