# 📋 Portal de Documentos

Portal centralizado de gestión documental para instalaciones o edificios. Reemplaza el envío de archivos por WhatsApp con un tablero accesible desde cualquier dispositivo.

## ✨ Características

- **Vista pública** — cualquier persona con el link accede sin login
- **3 categorías fijas** — Consideraciones Diarias, Programa de Representantes, Programa de Vigilancia
- **Previsualización** — abre PDFs y Excel directamente en el navegador (sin descargar)
- **Modo admin** — sube y elimina documentos con credenciales
- **Responsive** — sidebar en desktop, bottom navigation en móvil
- **Compartir** — copia el link del tablero al portapapeles con un clic

---

## 🚀 Setup

### 1. Supabase — Crear proyecto

1. Ve a [supabase.com](https://supabase.com) y crea un proyecto nuevo
2. En **SQL Editor**, ejecuta:

```sql
-- Tabla de documentos
create table documents (
  id          uuid default gen_random_uuid() primary key,
  name        text not null,
  category    text not null check (category in ('diarias', 'representantes', 'vigilancia')),
  type        text not null check (type in ('pdf', 'xlsx')),
  preview_url text not null,
  download_url text not null,
  created_at  timestamptz default now()
);

-- Políticas de acceso (Row Level Security)
alter table documents enable row level security;

create policy "Lectura pública" on documents
  for select using (true);

create policy "Solo admin puede insertar" on documents
  for insert with check (auth.role() = 'authenticated');

create policy "Solo admin puede eliminar" on documents
  for delete using (auth.role() = 'authenticated');
```

3. En **Authentication > Users**, crea el usuario administrador (email + contraseña)

### 2. Variables de entorno

Copia el archivo de ejemplo y rellena con tus credenciales de Supabase:

```bash
cp .env.local.example .env.local
```

Edita `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

Las credenciales están en: **Supabase Dashboard > Settings > API**

### 3. Instalar y correr en desarrollo

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

---

## 🌐 Deploy en Vercel

1. Sube el proyecto a GitHub
2. Importa en [vercel.com](https://vercel.com)
3. Agrega las variables de entorno en Vercel Dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy automático en cada push

---

## 📁 Estructura del proyecto

```
/app
  /page.tsx              → Vista principal del portal (pública)
  /admin/login/page.tsx  → Página de login
  /layout.tsx
/components
  /Sidebar.tsx           → Sidebar colapsable + bottom nav móvil
  /DocumentCard.tsx      → Tarjeta de documento con acciones
  /PreviewModal.tsx      → Modal de previsualización con iframe
  /AddDocumentModal.tsx  → Formulario para subir documentos
  /DeleteConfirmModal.tsx → Confirmación de eliminación
  /LoginModal.tsx        → Modal de login admin
/lib
  /supabase.ts           → Cliente de Supabase
  /drive.ts              → Helpers para procesar links de Drive
/types
  /index.ts              → Tipos TypeScript + configuración de categorías
```

---

## 📂 Google Drive — Preparar archivos

Para que la previsualización funcione, cada archivo en Drive debe estar configurado así:

1. Click derecho en el archivo → **Compartir**
2. En "Acceso general" → **Cualquier persona con el link**
3. Permiso → **Visualizador**
4. Copiar el link y pegarlo en el portal al subir el documento

### Formatos de link aceptados:
- `https://drive.google.com/file/d/FILE_ID/view?usp=sharing`
- `https://drive.google.com/file/d/FILE_ID/view`
- `https://docs.google.com/spreadsheets/d/FILE_ID/edit?usp=sharing`

---

## 🔑 Categorías

| Categoría | Ícono | Color |
|-----------|-------|-------|
| Consideraciones Diarias | 📅 | `#F59E0B` (Amber) |
| Programa de Representantes | 👥 | `#3B82F6` (Blue) |
| Programa de Vigilancia | 🛡️ | `#10B981` (Emerald) |

---

## 🛠️ Stack

- **Next.js 14** — App Router
- **TypeScript** — tipado estricto
- **Tailwind CSS** — estilos
- **Supabase** — base de datos + autenticación
- **Google Drive** — almacenamiento de archivos
- **Vercel** — hosting recomendado
