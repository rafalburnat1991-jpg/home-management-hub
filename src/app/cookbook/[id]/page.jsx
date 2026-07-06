"use client";

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function RecipeDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  
  const [recipe, setRecipe] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecipe = async () => {
      try {
        const res = await fetch(`/api/cookbook/${id}`);
        const json = await res.json();
        if (json.success) {
          setRecipe(json.data);
        } else {
          alert("Nie udało się załadować przepisu.");
          router.push('/cookbook');
        }
      } catch (error) {
        console.error("Błąd pobierania szczegółów:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecipe();
  }, [id, router]);

  // Nowa funkcja obsługująca usunięcie z bazy danych
  const handleDelete = async () => {
    if (!confirm('Czy na pewno chcesz bezpowrotnie usunąć ten przepis?')) return;
    
    try {
      const res = await fetch(`/api/cookbook/${id}`, { method: 'DELETE' });
      const json = await res.json();
      
      if (json.success) {
        router.push('/cookbook'); // Powrót na stronę główną książki po sukcesie
      } else {
        alert(json.error);
      }
    } catch (error) {
      alert('Wystąpił błąd podczas usuwania przepisu.');
    }
  };

  // Renderowanie "szkieletu" podczas ładowania
  if (isLoading) {
    return (
      <div className="container mx-auto p-6 max-w-4xl space-y-6">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-12 w-3/4" />
      </div>
    );
  }

  // Zabezpieczenie przed błędem, gdy przepisu nie ma
  if (!recipe) return null;

  return (
    <div className="container mx-auto p-6 max-w-5xl">
      
      {/* Pasek Nawigacji z przyciskami Powrót i Usuń */}
      <div className="flex justify-between items-center mb-6">
        <Button 
          variant="outline" 
          onClick={() => router.back()}
        >
          &larr; Powrót do Książki
        </Button>

        <Button 
          variant="destructive" 
          onClick={handleDelete}
        >
          Usuń przepis
        </Button>
      </div>

      <div className="space-y-8">
        {/* Nagłówek przepisu */}
        <div className="border-b pb-6">
          <div className="flex justify-between items-start">
            <h1 className="text-4xl font-bold tracking-tight text-slate-900">{recipe.title}</h1>
            <Badge variant="secondary" className="text-sm px-3 py-1">{recipe.mealType}</Badge>
          </div>
          <p className="text-lg text-slate-600 mt-4">{recipe.description}</p>
          
          <div className="flex gap-4 mt-6">
            <div className="flex items-center text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md">
              ⏱ Prep: {recipe.prepTime ? `${recipe.prepTime} min` : 'Nieznany'}
            </div>
            <div className="flex items-center text-sm text-slate-500 bg-slate-100 px-3 py-1.5 rounded-md">
              👨‍👩‍👧 Porcje: {recipe.servings}
            </div>
            {recipe.sourceUrl && (
              <a href={recipe.sourceUrl} target="_blank" rel="noreferrer" className="flex items-center text-sm text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-md hover:bg-emerald-100 transition-colors">
                🔗 Źródło (Link)
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Kolumna Składników */}
          <div className="md:col-span-1 bg-slate-50 p-6 rounded-xl border border-slate-100 h-fit">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Składniki</h2>
            <ul className="space-y-3">
              {recipe.ingredients.map(ing => (
                <li key={ing.id} className="flex justify-between border-b border-slate-200 pb-2 text-sm">
                  <span className="font-medium text-slate-700">{ing.name}</span>
                  <span className="text-slate-500 text-right">
                    {ing.amount} {ing.unit !== 'PCS' ? ing.unit.toLowerCase() : 'szt.'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Kolumna Instrukcji */}
          <div className="md:col-span-2">
            <h2 className="text-xl font-semibold mb-4 text-slate-800">Przygotowanie</h2>
            <div className="space-y-4 text-slate-700 leading-relaxed">
              {/* Dzielimy instrukcję na paragrafy, by była czytelna */}
              {recipe.instructions.split('\n').map((paragraph, index) => {
                if (!paragraph.trim()) return null;
                return <p key={index} className="bg-white p-4 rounded-lg border shadow-sm">{paragraph}</p>;
              })}
            </div>

            <div className="mt-8 flex gap-2 flex-wrap">
              {recipe.tags.map(tag => (
                <Badge key={tag.id} variant="outline" className="text-slate-500">#{tag.name}</Badge>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}