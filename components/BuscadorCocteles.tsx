"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useState, type FormEvent } from "react";

type Coctel = {
  idDrink: string;
  strDrink: string;
  strDrinkThumb: string;
};

export function BuscadorCocteles() {
  const [busqueda, setBusqueda] = useState("");
  const [cocteles, setCocteles] = useState<Coctel[]>([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [buscado, setBuscado] = useState(false);

  const buscarCoctel = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const termino = busqueda.trim();
    if (!termino || cargando) return;

    setCargando(true);
    setError("");
    setBuscado(false);
    setCocteles([]);

    try {
      const response = await fetch("/api/cocteles?" + new URLSearchParams({ s: termino }));
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "No se pudo realizar la búsqueda.");
      setCocteles(Array.isArray(data.drinks) ? data.drinks : []);
      setBuscado(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo realizar la búsqueda.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={buscarCoctel} className="flex flex-col gap-4 w-full max-w-lg">
      <Field orientation="horizontal">
        <Input
          type="search"
          placeholder="Buscar cóctel..."
          aria-label="Nombre del cóctel"
          value={busqueda}
          maxLength={100}
          onChange={(e) => setBusqueda(e.target.value)}
        />
        <Button type="submit" disabled={cargando || !busqueda.trim()}>
          {cargando ? "Buscando..." : "Buscar"}
        </Button>
      </Field>
      {error && <p role="alert" className="text-sm text-red-600 text-center">{error}</p>}
      {buscado && !cocteles.length && (
        <p role="status" className="text-sm text-center">No se encontraron cócteles.</p>
      )}
      <p className="text-sm font-medium text-center" aria-live="polite">
        {cocteles.map((coctel) => coctel.strDrink).join(", ")}
      </p>
      <div className="flex flex-row flex-wrap justify-center items-center gap-3">
        {cocteles.map((coctel) => (
          <img
            key={coctel.idDrink}
            src={coctel.strDrinkThumb}
            alt={coctel.strDrink}
            className="w-24 h-24 object-cover rounded-md border shadow-sm"
          />
        ))}
      </div>
    </form>
  );
}
