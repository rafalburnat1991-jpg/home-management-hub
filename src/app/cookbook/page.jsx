"use client";

import Link from 'next/link';
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export default function CookbookPage() {
  const [recipes, setRecipes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Stany dla formularza AI
  const [isAiGenerating, setIsAiGenerating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [sourceUrl, setSourceUrl] = useState('');
  const [rawText, setRawText] = useState('');

  // Pobieranie przepisów przy załadowaniu strony
  const fetchRecipes = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/cookbook');
      const json = await res.json();
      if (json.success) setRecipes(json.data);
    } catch (error) {
      console.error("Błąd pobierania przepisów:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  // Obsługa wysłania danych do lokalnego modelu AI
  const handleAiSubmit = async (e) => {
    e.preventDefault();
    if (!sourceUrl && !rawText) return alert("Podaj link lub wklej tekst!");

    setIsAiGenerating(true);
    try {
      const res = await fetch('/api/cookbook/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sourceUrl, rawText })
      });
      
      const json = await res.json();
      
      if (json.success) {
        // Reset formularza i odświeżenie listy
        setSourceUrl('');
        setRawText('');
        setIsDialogOpen(false);
        fetchRecipes();
      } else {
        alert("Błąd AI: " + json.error);
      }
    } catch (error) {
      alert("Wystąpił błąd komunikacji z serwerem.");
    } finally {
      setIsAiGenerating(false);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">Książka Kucharska</h1>
          <p className="text-slate-500 mt-2">Rodzina 2+1 • Wspierane przez lokalne AI</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger className="inline-flex h-11 items-center justify-center rounded-md bg-emerald-600 px-8 text-sm font-medium text-white transition-colors hover:bg-emerald-700">
          + Dodaj przepis z AI
          </DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Inteligentny Skaner Przepisów</DialogTitle>
              <DialogDescription>
                Wklej link z YouTube, bloga kulinarnego lub surowe notatki. Model AI automatycznie wyciągnie składniki, gramaturę i instrukcje.
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleAiSubmit} className="space-y-4 mt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Link do źródła (YouTube / Blog)</label>
                <Input 
                  placeholder="np. https://youtube.com/watch?v=..." 
                  value={sourceUrl}
                  onChange={(e) => setSourceUrl(e.target.value)}
                  disabled={isAiGenerating || rawText.length > 0}
                />
              </div>
              
              <div className="relative flex items-center py-2">
                <div className="flex-grow border-t border-slate-200"></div>
                <span className="flex-shrink-0 mx-4 text-slate-400 text-xs uppercase">LUB SUROWY TEKST</span>
                <div className="flex-grow border-t border-slate-200"></div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Wklej treść ręcznie</label>
                <textarea 
                  className="flex min-h-[120px] w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder="Wklej luźny tekst z przepisem..."
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  disabled={isAiGenerating || sourceUrl.length > 0}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isAiGenerating}>
                {isAiGenerating ? "Ollama analizuje przepis... (to może potrwać)" : "Analizuj i Zapisz"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Siatka z przepisami */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          // Szkielety ładowania UI
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col space-y-3">
              <Skeleton className="h-[200px] w-full rounded-xl" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-[250px]" />
                <Skeleton className="h-4 w-[200px]" />
              </div>
            </div>
          ))
        ) : recipes.length === 0 ? (
          <div className="col-span-full text-center py-20 text-slate-500">
            Brak przepisów. Kliknij przycisk powyżej, aby dodać pierwszy przepis przy użyciu AI.
          </div>
        ) : (
          recipes.map((recipe) => (
            <Link href={`/cookbook/${recipe.id}`} key={recipe.id} className="block group">
              <Card className="overflow-hidden hover:shadow-lg transition-all hover:-translate-y-1 h-full flex flex-col">
                {/* ... (Reszta wnętrza karty bez zmian) ... */}

                <div className="h-48 bg-slate-100 flex items-center justify-center border-b">
                  <span className="text-slate-400 text-sm">Brak zdjęcia</span>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl line-clamp-2 group-hover:text-emerald-600 transition-colors">{recipe.title}</CardTitle>
                    <Badge variant="secondary" className="ml-2 whitespace-nowrap">
                      {recipe.mealType}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow">
                  <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                    {recipe.description || recipe.instructions}
                  </p>
                  <div className="flex gap-2 flex-wrap">
                    {recipe.tags?.map(tag => (
                      <Badge key={tag.id} variant="outline" className="text-xs text-slate-500">
                        {tag.name}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
                <CardFooter className="text-xs text-slate-400 flex justify-between border-t bg-slate-50/50 pt-4 mt-auto">
                  <span>⏱ Prep: {recipe.prepTime || '-'} min</span>
                  <span>👨‍👩‍👧 Porcje: {recipe.servings}</span>
                </CardFooter>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}