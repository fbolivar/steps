-- ============================================================================
-- Nuevo segmento "colectivos" para el catálogo de líneas.
-- Migración 0016
--
-- Añade el valor al enum insurance_segment. Va en su PROPIA migración porque un
-- valor de enum recién agregado no puede usarse (en inserts/updates) hasta que
-- la transacción que lo añade se confirme. El contenido que lo usa va en 0017.
-- ============================================================================

alter type public.insurance_segment add value if not exists 'colectivos';
