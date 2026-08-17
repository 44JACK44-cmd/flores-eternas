-- =====================================================
-- Flores Eternas - Migración v3: Efectos Premium + WhatsApp
-- Ejecutar en Supabase SQL Editor
-- =====================================================

-- Columnas de efectos visuales
ALTER TABLE public.configuracion_tienda
    ADD COLUMN IF NOT EXISTS efectos_petalo BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS efectos_3d BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS efectos_iluminacion BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS efectos_animaciones BOOLEAN DEFAULT true;

-- Columnas de WhatsApp
ALTER TABLE public.configuracion_tienda
    ADD COLUMN IF NOT EXISTS wa_btn_texto TEXT DEFAULT 'Escríbenos por WhatsApp',
    ADD COLUMN IF NOT EXISTS wa_btn_flotante BOOLEAN DEFAULT true,
    ADD COLUMN IF NOT EXISTS wa_posicion TEXT DEFAULT 'derecha',
    ADD COLUMN IF NOT EXISTS wa_mostrar_texto BOOLEAN DEFAULT true;

-- Imagen en categorías
ALTER TABLE public.categorias
    ADD COLUMN IF NOT EXISTS imagen_url TEXT;
