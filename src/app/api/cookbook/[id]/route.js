import { NextResponse } from 'next/server';
import { db } from '@/core/db.js';

export async function GET(request, { params }) {
  try {
    // NOWOŚĆ w Next.js: params to teraz Promise, musimy na niego poczekać
    const { id } = await params; 
    
    const recipe = await db.recipe.findUnique({
// ... reszta kodu bez zmian
      where: { id: id },
      include: {
        ingredients: true,
        tags: true,
      }
    });

    if (!recipe) {
      return NextResponse.json({ success: false, error: 'Nie znaleziono przepisu.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: recipe });
  } catch (error) {
    console.error('API GET ERROR [/api/cookbook/[id]]:', error);
    return NextResponse.json({ success: false, error: 'Błąd serwera.' }, { status: 500 });
  }
}
// ... importy i funkcja GET pozostają bez zmian ...

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;

    // Usuwanie przepisu. Prisma automatycznie usunie powiązane składniki i tagi.
    await db.recipe.delete({
      where: { id: id }
    });

    return NextResponse.json({ success: true, message: 'Przepis został usunięty.' });
  } catch (error) {
    console.error('API DELETE ERROR [/api/cookbook/[id]]:', error);
    return NextResponse.json({ success: false, error: 'Nie udało się usunąć przepisu. Być może już nie istnieje.' }, { status: 500 });
  }
}