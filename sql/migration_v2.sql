-- =====================================================
-- Flores Eternas - Migración v2: Rediseño Premium
-- Ejecutar en Supabase SQL Editor
-- =====================================================

-- Nuevas columnas para temas y apariencia
ALTER TABLE public.configuracion_tienda
    ADD COLUMN IF NOT EXISTS tema TEXT DEFAULT 'elegante',
    ADD COLUMN IF NOT EXISTS hero_titulo TEXT DEFAULT 'Flores que nunca se marchitan',
    ADD COLUMN IF NOT EXISTS hero_subtitulo TEXT DEFAULT 'Regalos eternos para momentos inolvidables',
    ADD COLUMN IF NOT EXISTS color_fondo TEXT DEFAULT '#faf8f5',
    ADD COLUMN IF NOT EXISTS color_texto TEXT DEFAULT '#333333';

-- Actualizar la fila existente con valores por defecto
UPDATE public.configuracion_tienda
SET tema = 'elegante'
WHERE id = 1 AND tema IS NULL;
