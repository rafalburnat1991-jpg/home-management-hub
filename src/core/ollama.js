/**
 * Klient do komunikacji z lokalnym silnikiem AI (Ollama)
 */
export const ollama = {
  /**
   * Wysyła zapytanie do lokalnego modelu i zwraca odpowiedź.
   * @param {Object} options
   * @param {string} options.prompt - Treść zadania dla modelu.
   * @param {string} [options.system] - Instrukcje systemowe definiujące zachowanie AI.
   * @param {boolean} [options.jsonMode=false] - Jeśli true, wymusza poprawny format JSON na wyjściu.
   * @param {string} [options.model] - Nazwa modelu (domyślnie z pliku .env lub 'bielik')
   * @returns {Promise<string|Object>} Odpowiedź z modelu (tekst lub sparsowany obiekt JSON)
   */
  async generate({ prompt, system = '', jsonMode = false, model = null }) {
    const targetModel = model || process.env.OLLAMA_MODEL || 'bielik';
    const baseUrl = process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434';

    const payload = {
      model: targetModel,
      prompt: prompt,
      system: system,
      stream: false,
      options: {
        temperature: 0.2, // Niska temperatura gwarantuje większą precyzję i trzymanie się faktów
      },
    };

    if (jsonMode) {
      payload.format = 'json';
    }

    try {
      const response = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Ollama API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (jsonMode) {
        return JSON.parse(data.response);
      }
      
      return data.response;
    } catch (error) {
      console.error('CRITICAL AI ERROR [Ollama Client]:', error);
      throw error;
    }
  }
};