import { db } from '../../core/db.js';

// Definiujemy dozwolone wartości słownikowe (zgodne ze schema.prisma)
const VALID_MEAL_TYPES = ['BREAKFAST', 'LUNCH', 'DINNER', 'SNACK'];
const VALID_UNITS = ['G', 'KG', 'ML', 'L', 'PCS', 'SPOON', 'TEASPOON', 'PINCH'];

/**
 * Serwis do zarządzania przepisami w bazie danych (Warstwa Domenowa)
 */
export const recipeService = {
  
  async createRecipe(recipeData, sourceUrl = null) {
    try {
      // 1. SANITARYZACJA AI: Zabezpieczenie typu posiłku
      const safeMealType = VALID_MEAL_TYPES.includes(recipeData.mealType) 
        ? recipeData.mealType 
        : 'DINNER'; // Jeśli AI wymyśli np. "VEGETARIAN", dajemy domyślnie obiad

      return await db.recipe.create({
        data: {
          title: recipeData.title || 'Nieznany przepis',
          description: recipeData.description || '',
          instructions: recipeData.instructions || 'Brak instrukcji',
          mealType: safeMealType,
          prepTime: recipeData.prepTime || null,
          cookTime: recipeData.cookTime || null,
          servings: recipeData.servings || 2,
          sourceUrl: sourceUrl,
          
          // Zagnieżdżone tworzenie relacji 1-to-many
          ingredients: {
            create: (recipeData.ingredients || []).map(ing => {
              // 2. SANITARYZACJA AI: Zabezpieczenie liczb (NaN) i jednostek
              let parsedAmount = parseFloat(ing.amount);
              if (isNaN(parsedAmount)) parsedAmount = 1; // Jeśli to 'NaN', ustaw na 1

              let safeUnit = VALID_UNITS.includes(ing.unit) ? ing.unit : 'PCS';

              return {
                name: ing.name || 'Nieznany składnik',
                amount: parsedAmount,
                unit: safeUnit,
                category: ing.category || 'Inne'
              };
            })
          },
          
          tags: {
            create: (recipeData.tags || []).map(tagName => ({
              name: typeof tagName === 'string' ? tagName : 'tag'
            }))
          }
        },
        include: {
          ingredients: true,
          tags: true
        }
      });
    } catch (error) {
      console.error('CRITICAL DATABASE ERROR [recipeService.createRecipe]:', error);
      throw error;
    }
  },

  async getAllRecipes() {
    return await db.recipe.findMany({
      include: {
        ingredients: true,
        tags: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }
};