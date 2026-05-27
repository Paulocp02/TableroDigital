import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const fileId = request.nextUrl.searchParams.get("fileId");

  if (!fileId || !/^[a-zA-Z0-9_-]+$/.test(fileId)) {
    return NextResponse.json(
      { error: "fileId inválido o faltante" },
      { status: 400 }
    );
  }

  const driveUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;

  let response: Response;
  try {
    response = await fetch(driveUrl, {
      // Impersonate a browser to avoid Drive's bot-detection redirect
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/octet-stream,*/*",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "No se pudo conectar con Google Drive" },
      { status: 502 }
    );
  }

  if (!response.ok) {
    return NextResponse.json(
      { error: `Google Drive respondió con status ${response.status}` },
      { status: 502 }
    );
  }

  // Google Drive devuelve HTML cuando el archivo requiere confirmación de descarga
  // (archivos grandes). En ese caso fallamos con un mensaje claro.
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("text/html")) {
    return NextResponse.json(
      {
        error:
          "Google Drive requiere confirmación de descarga. El archivo puede ser demasiado grande o los permisos no están configurados como público.",
      },
      { status: 422 }
    );
  }

  const buffer = await response.arrayBuffer();

  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      // Cache 5 minutos: evita re-descargar en cada apertura del modal
      "Cache-Control": "public, max-age=300, stale-while-revalidate=60",
    },
  });
}
