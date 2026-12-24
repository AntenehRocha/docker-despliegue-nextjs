type Coctel = {
  idDrink: string;
  strDrink: string;
  strDrinkThumb: string;
};

function esCoctel(value: unknown): value is Coctel {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.idDrink === "string" &&
    typeof item.strDrink === "string" &&
    typeof item.strDrinkThumb === "string"
  );
}

export async function GET(request: Request) {
  const busqueda = new URL(request.url).searchParams.get("s")?.trim() ?? "";
  if (!busqueda || busqueda.length > 100) {
    return Response.json({ error: "Introduce una búsqueda de entre 1 y 100 caracteres." }, { status: 400 });
  }

  const url = new URL("https://www.thecocktaildb.com/api/json/v1/1/search.php");
  url.searchParams.set("s", busqueda);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      return Response.json({ error: "La API de cócteles no está disponible." }, { status: 502 });
    }

    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("drinks" in data)) {
      return Response.json({ error: "La API devolvió una respuesta inesperada." }, { status: 502 });
    }

    if (data.drinks === null) return Response.json({ drinks: [] });
    if (!Array.isArray(data.drinks)) {
      return Response.json({ error: "La API devolvió una respuesta inesperada." }, { status: 502 });
    }

    return Response.json({
      drinks: data.drinks.filter(esCoctel).map(({ idDrink, strDrink, strDrinkThumb }) => ({
        idDrink,
        strDrink,
        strDrinkThumb,
      })),
    });
  } catch (error) {
    console.error("Error consultando TheCocktailDB:", error);
    return Response.json({ error: "No se pudo consultar la API de cócteles." }, { status: 502 });
  }
}
