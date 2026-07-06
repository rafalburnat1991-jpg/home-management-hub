import { NextResponse } from 'next/server';
import { parseRecipeFromText } from '../../../../modules/cookbook/aiParser.js';
import { recipeService } from '../../../../modules/cookbook/recipeService.js';
import { urlScraperService } from '../../../../modules/cookbook/urlScraperService.js';

/**
 * POST /api/cookbook/parse
 * Endpoint przyjmuje surowy tekst LUB link, opcjonalnie pobiera treść ze strony/YT,
 * przetwarza przez lokalne AI i zapisuje ustrukturyzowany wynik w bazie danych.
 */
export async function POST(request) {
  try {
    const body = await request.json();
    // Używamy 'let' dla rawText, ponieważ możemy go nadpisać treścią ze scrapera
    let { rawText, sourceUrl } = body;

    // Walidacja brzegowa: Frontend musi przysłać cokolwiek do pracy
    if (!rawText && !sourceUrl) {
      return NextResponse.json(
        { error: 'Wymagane jest podanie tekstu przepisu (rawText) lub linku do źródła (sourceUrl).' },
        { status: 400 }
      );
    }

    // Krok 1: Wzorzec Fasady - automatyczna ekstrakcja treści z linku
    if (sourceUrl && !rawText) {
      console.log(`[API Route] Otrzymano URL. Inicjalizacja scrapera dla: ${sourceUrl}`);
      rawText = await urlScraperService.extractTextFromUrl(sourceUrl);
    }

    // Krok 2: Przetwarzanie surowego tekstu przez lokalny model AI (Ollama)
    console.log('[API Route] Przekazywanie wyciągniętego tekstu do modelu AI...');
    const parsedAiData = await parseRecipeFromText(rawText);

    // Krok 3: Atomowy zapis JSON do bazy PostgreSQL przez Prisma
    console.log('[API Route] Zapisywanie ustrukturyzowanych danych do bazy...');
    const savedRecipe = await recipeService.createRecipe(parsedAiData, sourceUrl || null);

    // Krok 4: Zwrócenie kompletnego, zapisanego obiektu do warstwy prezentacji (Frontend)
    return NextResponse.json(
      { 
        success: true, 
        message: 'Przepis został pomyślnie przetworzony i zapisany.',
        data: savedRecipe 
      }, 
      { status: 201 }
    );

  } catch (error) {
    console.error('API ROUTE ERROR [/api/cookbook/parse]:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || 'Wystąpił wewnętrzny błąd serwera podczas przetwarzania przepisu.' 
      },
      { status: 500 }
    );
  }
}