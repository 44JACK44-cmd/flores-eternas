-- =====================================================
-- Flores Eternas - Esquema Completo para Supabase
-- =====================================================
-- Ejecutar esto en el SQL Editor de Supabase (New Query)

-- -----------------------------------------------------
-- 1. Tablas
-- -----------------------------------------------------

-- Tabla de categorías
CREATE TABLE IF NOT EXISTS public.categorias (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL UNIQUE,
    imagen_url TEXT
);

-- Tabla de productos
CREATE TABLE IF NOT EXISTS public.productos (
    id BIGSERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    precio NUMERIC(10, 2) NOT NULL DEFAULT 0,
    imagen_url TEXT,
    categoria_id BIGINT REFERENCES public.categorias(id) ON DELETE SET NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    activo BOOLEAN NOT NULL DEFAULT true,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------
-- 2. Políticas RLS (Row Level Security)
-- -----------------------------------------------------

-- Habilitar RLS en ambas tablas
ALTER TABLE public.categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.productos ENABLE ROW LEVEL SECURITY;

-- Política: cualquiera puede leer categorías
CREATE POLICY "Categorías visibles públicamente"
    ON public.categorias
    FOR SELECT
    USING (true);

-- Política: cualquiera puede leer productos activos
CREATE POLICY "Productos activos visibles públicamente"
    ON public.productos
    FOR SELECT
    USING (activo = true);

-- Política: usuarios autenticados pueden leer todos los productos (activos e inactivos)
CREATE POLICY "Admins pueden ver todos los productos"
    ON public.productos
    FOR SELECT
    TO authenticated
    USING (true);

-- Política: usuarios autenticados pueden insertar productos
CREATE POLICY "Admins pueden crear productos"
    ON public.productos
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Política: usuarios autenticados pueden actualizar productos
CREATE POLICY "Admins pueden actualizar productos"
    ON public.productos
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Política: usuarios autenticados pueden eliminar productos
CREATE POLICY "Admins pueden eliminar productos"
    ON public.productos
    FOR DELETE
    TO authenticated
    USING (true);

-- Política: usuarios autenticados pueden gestionar categorías
CREATE POLICY "Admins pueden gestionar categorías"
    ON public.categorias
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- -----------------------------------------------------
-- 3. Bucket de Storage para imágenes
-- -----------------------------------------------------
-- Ir a Supabase > Storage > New bucket
-- Nombre: productos
-- Public: SÍ (marcar como público para que las imágenes tengan URL accesible)
-- NOTA: El bucket debe crearse desde la UI de Supabase, no desde SQL.

-- Política de storage (ejecutar en Supabase > Storage > Policies > New policy)
-- Para el bucket "productos":
--  - Allow public access: SELECT (para que las imágenes se vean en el catálogo)
--  - Allow authenticated access: INSERT, DELETE (para que el admin suba/borra imágenes)

-- -----------------------------------------------------
-- 4. Datos de ejemplo (opcional)
-- -----------------------------------------------------

INSERT INTO public.categorias (nombre) VALUES
    ('Rosas eternas'),
    ('Arreglos florales'),
    ('Cajas de flores'),
    ('Tulipanes eternos'),
    ('Girasoles eternos')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO public.productos (nombre, descripcion, precio, stock, categoria_id, activo)
SELECT
    'Rosa eterna roja en cúpula',
    'Rosa preservada en cúpula de cristal. Dura más de 5 años sin mantenimiento.',
    89.90,
    15,
    id,
    true
FROM public.categorias WHERE nombre = 'Rosas eternas'
ON CONFLICT DO NOTHING;

INSERT INTO public.productos (nombre, descripcion, precio, stock, categoria_id, activo)
SELECT
    'Caja de 9 rosas eternas',
    'Caja negra con 9 rosas preservadas en tonos rojo y vino. Incluye tarjeta de dedicatoria.',
    149.90,
    8,
    id,
    true
FROM public.categorias WHERE nombre = 'Cajas de flores'
ON CONFLICT DO NOTHING;

-- -----------------------------------------------------
-- 5. Tabla de pedidos
-- -----------------------------------------------------

CREATE TABLE IF NOT EXISTS public.pedidos (
    id BIGSERIAL PRIMARY KEY,
    cliente_nombre TEXT NOT NULL,
    cliente_apellido TEXT NOT NULL,
    cliente_celular TEXT NOT NULL,
    cliente_direccion TEXT NOT NULL,
    cliente_referencia TEXT,
    producto_id BIGINT REFERENCES public.productos(id),
    producto_nombre TEXT NOT NULL,
    producto_precio NUMERIC(10, 2) NOT NULL,
    cantidad INTEGER NOT NULL DEFAULT 1,
    total NUMERIC(10, 2) NOT NULL,
    estado TEXT NOT NULL DEFAULT 'pendiente',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.pedidos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública pedidos"
    ON public.pedidos FOR SELECT USING (true);

CREATE POLICY "Admins pueden gestionar pedidos"
    ON public.pedidos FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- -----------------------------------------------------
-- 6. Configuración de la tienda
-- -----------------------------------------------------

CREATE TABLE IF NOT EXISTS public.configuracion_tienda (
    id BIGINT PRIMARY KEY DEFAULT 1,
    nombre_tienda TEXT DEFAULT 'Flores Eternas',
    descripcion_tienda TEXT DEFAULT 'Regalos eternos para momentos inolvidables',
    logo_url TEXT,
    favicon_url TEXT,
    whatsapp TEXT DEFAULT '+51 999 999 999',
    mensaje_whatsapp TEXT DEFAULT 'Hola, quiero realizar un pedido en Flores Eternas.',
    telefono TEXT,
    correo TEXT,
    direccion TEXT DEFAULT 'Lima, Perú',
    instagram TEXT,
    facebook TEXT,
    tiktok TEXT,
    titulo_nosotros TEXT DEFAULT 'Sobre Nosotros',
    texto_nosotros TEXT DEFAULT 'En Flores Eternas creamos arreglos florales con rosas preservadas y flores eternas que duran años.',
    imagen_nosotros TEXT,
    color_principal TEXT DEFAULT '#b8860b',
    color_secundario TEXT DEFAULT '#2c1810',
    color_botones TEXT DEFAULT '#b8860b',
    imagen_hero TEXT,
    tema TEXT DEFAULT 'elegante',
    hero_titulo TEXT DEFAULT 'Flores que nunca se marchitan',
    hero_subtitulo TEXT DEFAULT 'Regalos eternos para momentos inolvidables',
    color_fondo TEXT DEFAULT '#faf8f5',
    color_texto TEXT DEFAULT '#333333',
    efectos_petalo BOOLEAN DEFAULT true,
    efectos_3d BOOLEAN DEFAULT true,
    efectos_iluminacion BOOLEAN DEFAULT true,
    efectos_animaciones BOOLEAN DEFAULT true,
    wa_btn_texto TEXT DEFAULT 'Escríbenos por WhatsApp',
    wa_btn_flotante BOOLEAN DEFAULT true,
    wa_posicion TEXT DEFAULT 'derecha',
    wa_mostrar_texto BOOLEAN DEFAULT true,
    CONSTRAINT configuracion_tienda_id_check CHECK (id = 1)
);

INSERT INTO public.configuracion_tienda (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.configuracion_tienda ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lectura pública configuración"
    ON public.configuracion_tienda FOR SELECT USING (true);

CREATE POLICY "Admin puede editar configuración"
    ON public.configuracion_tienda FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
