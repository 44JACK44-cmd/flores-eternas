# Flores Eternas - Catálogo Web

Catálogo de productos con panel de administración para **Flores Eternas**.

## Estructura

```
flores-eternas/
├── index.html          # Catálogo público
├── admin.html          # Panel de administración
├── css/
│   └── styles.css      # Estilos
├── js/
│   ├── config.js       # Configuración Supabase
│   ├── catalog.js      # Lógica del catálogo
│   ├── admin.js        # Lógica del administrador
│   └── auth.js         # Autenticación
├── assets/
│   ├── logo.png
│   ├── favicon.png
│   └── icons/
├── sql/
│   └── init.sql        # Script SQL para crear tablas en Supabase
├── README.md
└── .gitignore
```

## Configuración

1. Abrir `js/config.js` y colocar tus credenciales de Supabase:

```js
const SUPABASE_URL = "https://tu-proyecto.supabase.co";
const SUPABASE_ANON_KEY = "tu-clave-anon-publica";
```

2. Abrir Supabase > SQL Editor y ejecutar el contenido de `sql/init.sql` para crear las tablas, RLS y datos de ejemplo.

3. En Supabase > Storage crear un bucket llamado `productos` y marcarlo como público.

## Uso

Abrir `index.html` en el navegador para ver el catálogo.

Abrir `admin.html` para acceder al panel de administración.
