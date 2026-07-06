import { ollama } from '../../core/ollama.js';

const PARSER_SYSTEM_PROMPT = `
Jesteś rygorystycznym systemem parsowania przepisów kulinarnych na potrzeby aplikacji w Polsce.

TWOJE ZADANIE:
Przeanalizuj poniższy, surowy tekst i zwróć WYŁĄCZNIE czysty obiekt JSON.

ZASADA ZERO (KRYTYCZNA): 
Absolutnie cały tekst wyjściowy (z wyjątkiem kluczy struktury JSON oraz pól 'unit' i 'mealType') MUSI BYĆ W JĘZYKU POLSKIM. Zabrania się używania języka albańskiego, angielskiego czy jakiegokolwiek innego. Jeśli źródło zawiera słowa takie jak "kërpudha", "vaj vegjetal", przetłumacz je z powrotem na język polski ("grzyby", "olej roślinny").

Oczekiwana struktura JSON i dozwolone wartości dla pól restrykcyjnych:
{
  "title": "Tytuł przepisu (po polsku)",
  "description": "Krótki opis (po polsku)",
  "mealType": "Wybierz JEDNO z: BREAKFAST, LUNCH, DINNER, SNACK",
  "prepTime": 15,
  "cookTime": 30,
  "servings": 2,
  "ingredients": [
    {
      "name": "Nazwa składnika (np. 'czosnek', 'grzyby' - BEZWZGLĘDNIE PO POLSKU)",
      "amount": 1,
      "unit": "Wybierz JEDNO z: G, KG, ML, L, PCS, SPOON, TEASPOON, PINCH",
      "category": "Kategoria (np. 'Warzywa', 'Nabiał' - po polsku)"
    }
  ],
  "instructions": "Zwięzła instrukcja. Krok po kroku. Po polsku.",
  "tags": ["wegetariańskie", "szybkie"]
}

PRZYKŁAD SUKCESU (Ingredients):
[
  {"name": "olej roślinny", "amount": 30, "unit": "ML", "category": "Tłuszcze"},
  {"name": "pieczarki", "amount": 300, "unit": "G", "category": "Warzywa"}
]

Zwróć TYLKO poprawny kod JSON, bez wstępu, bez zakończenia, bez formatowania markdown.
`;

/**
 * Parsuje surowy tekst przepisu na strukturalny obiekt zgodny ze schematem Prisma
 * @param {string} rawText - Treść z YouTube, bloga lub notatnik
 * @returns {Promise<Object>} Ustrukturyzowane dane przepisu
 */
export async function parseRecipeFromText(rawText) {
  try {
    console.log('[AI Parser] Rozpoczynam analizę przepisu...');
    
    // Wykorzystujemy tryb jsonMode, który dodaliśmy do core/ollama.js
    const recipeData = await ollama.generate({
      prompt: `Przeanalizuj ten tekst i zwróć dane przepisu:\n\n${rawText}`,
      system: PARSER_SYSTEM_PROMPT,
      jsonMode: true,
      model: process.env.OLLAMA_MODEL || 'bielik'
    });

    console.log('[AI Parser] Sukces. Przepis sparsowany.');
    return recipeData;

  } catch (error) {
    console.error('[AI Parser] Błąd podczas parsowania tekstu:', error);
    throw new Error('Nie udało się przeanalizować przepisu przez AI.');
  }
}