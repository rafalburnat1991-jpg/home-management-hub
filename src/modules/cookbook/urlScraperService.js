import { Readability } from '@mozilla/readability';
import { JSDOM } from 'jsdom';
import { YoutubeTranscript } from 'youtube-transcript';

/**
 * Serwis odpowiedzialny za ekstrakcję czystego tekstu z linków zewnętrznych.
 * Implementuje wzorzec Fasady dla różnych typów źródeł (WWW vs YouTube).
 */
export const urlScraperService = {
  
  /**
   * Główna metoda wejściowa. Rozpoznaje typ linku i deleguje zadanie.
   * @param {string} url - Link do przepisu (YT lub blog)
   * @returns {Promise<string>} Czysty tekst gotowy dla AI
   */
  async extractTextFromUrl(url) {
    try {
      console.log(`[Scraper] Rozpoczynam pobieranie danych z: ${url}`);
      
      if (this._isYouTubeVideo(url)) {
        return await this._extractFromYouTube(url);
      }
      
      return await this._extractFromWebpage(url);
    } catch (error) {
      console.error('[Scraper] Błąd ekstrakcji:', error);
      throw new Error('Nie udało się pobrać treści z podanego linku. Upewnij się, że strona jest publiczna.');
    }
  },

  // --- METODY PRYWATNE (STRATEGIE) ---

  _isYouTubeVideo(url) {
    return url.includes('youtube.com/watch') || url.includes('youtu.be/');
  },

  /**
   * Pobiera i łączy transkrypcję z YouTube w jeden tekst.
   */
  async _extractFromYouTube(url) {
    console.log('[Scraper] Zastosowano strategię: YouTube Transcript');
    const transcriptArray = await YoutubeTranscript.fetchTranscript(url);
    
    // Kleimy obiekty {text, duration, offset} w jeden czysty string
    const fullText = transcriptArray.map(item => item.text).join(' ');
    
    if (!fullText) throw new Error('Film nie posiada dostępnej transkrypcji.');
    return fullText;
  },

  /**
   * Pobiera HTML i wycina z niego czysty artykuł ignorując reklamy.
   */
  async _extractFromWebpage(url) {
    console.log('[Scraper] Zastosowano strategię: Web Article (Readability)');
    
    // 1. Pobieramy surowy HTML
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    
    if (!response.ok) throw new Error(`Serwer zwrócił błąd HTTP: ${response.status}`);
    const html = await response.text();

    // 2. Budujemy wirtualny DOM
    const doc = new JSDOM(html, { url });
    
    // 3. Odpalamy silnik Mozilli do ekstrakcji artykułu
    const reader = new Readability(doc.window.document);
    const article = reader.parse();

    if (!article || !article.textContent) {
      throw new Error('Nie znaleziono głównej treści artykułu na tej stronie.');
    }

    // Zwracamy surowy tekst przefiltrowany ze znaczników HTML
    return article.textContent.trim().replace(/\s+/g, ' '); 
  }
};