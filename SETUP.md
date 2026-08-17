# Guía Rápida - Configuración de Supabase

## 1. Credenciales de Supabase

Edita `js/config.js` y reemplaza con tus datos:

```js
const SUPABASE_URL = "https://tu-proyecto.supabase.co";
const SUPABASE_ANON_KEY = "tu-clave-anon-publica";
```

Encontrarás estos valores en:
**Supabase > Project Settings > API > Project URL / Project API keys (anon, public)**

---

## 2. Crear tablas

Ve a **Supabase > SQL Editor > New query**, pega todo el contenido de `supabase_schema.sql` y ejecútalo.

Esto crea:
- Tabla `categorias`
- Tabla `productos`
- Políticas RLS de seguridad
- Datos de ejemplo

---

## 3. Crear bucket de imágenes

Ve a **Supabase > Storage > New bucket**:
- **Nombre:** `productos`
- **Public:** ✅ Sí (debe ser público para que las imágenes se vean sin token)

Luego ve a **Storage > Policies > New policy** para el bucket `productos`:
1. **Policy 1 (lectura pública):**
   - Allowed operation: `SELECT`
   - Target roles: `anon`, `authenticated`
   - Policy definition: `true`

2. **Policy 2 (escritura autenticada):**
   - Allowed operation: `INSERT`, `DELETE`
   - Target roles: `authenticated`
   - Policy definition: `true`

---

## 4. Crear usuario administrador

Ve a **Supabase > Authentication > Add user** y crea un usuario con email y contraseña. Con esas credenciales accederás a `admin.html`.

---

## 5. Assets faltantes

Coloca estos archivos en la carpeta `assets/`:
- `logo.png` — Logo de tu marca
- `favicon.png` — Ícono del sitio (32x32 o 64x64 px)

---

## 6. Número de WhatsApp (IMPORTANTE)

En `js/catalog.js` línea 175, cambia el número:

```js
modalCta.href = `https://wa.me/51999999999?text=${mensaje}`;
```

Reemplaza `51999999999` por tu número real en formato internacional (51 = Perú). Ejemplo: `51912345678`.

---

## 7. Probar

1. Abre `index.html` en el navegador → debe mostrar el catálogo
2. Abre `admin.html` → inicia sesión con el usuario que creaste
3. Desde el admin puedes agregar productos, subir imágenes y gestionar categorías
