import { NextResponse } from 'next/server';
import { recipeService } from '../../../modules/cookbook/recipeService.js';

export async function GET() {
  try {
    const recipes = await recipeService.getAllRecipes();
    return NextResponse.json({ success: true, data: recipes });
  } catch (error) {
    console.error('API GET ERROR [/api/cookbook]:', error);
    return NextResponse.json({ success: false, error: 'Nie udało się pobrać przepisów' }, { status: 500 });
  }
}