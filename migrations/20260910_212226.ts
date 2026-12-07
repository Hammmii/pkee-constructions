import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";
import { sql } from "@payloadcms/db-postgres";

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // A previous development schema push installed this exact shape on the hosted DB.
  // Accept a complete match; abort on partial drift instead of overwriting lead data.
  await db.execute(sql`
    SET LOCAL search_path TO public, pg_catalog;
    DO $migration$
    DECLARE
      labels text[] := ARRAY['website-quote', 'website-samples', 'website-consultation',
        'website-custom-studio', 'phone', 'walk-in', 'other'];
      enum_id oid := to_regtype('public.enum_consultations_source');
      reference_index oid := to_regclass('public.dealer_applications_reference_idx');
      source_index oid := to_regclass('public.consultations_source_idx');
      existing_columns int;
    BEGIN
      SELECT count(*) INTO existing_columns FROM pg_attribute
      WHERE NOT attisdropped AND (
        (attrelid = 'public.dealer_applications'::regclass AND attname = 'reference') OR
        (attrelid = 'public.consultations'::regclass AND attname = 'source'));

      IF existing_columns > 0 OR enum_id IS NOT NULL
         OR reference_index IS NOT NULL OR source_index IS NOT NULL THEN
        IF (SELECT array_agg(enumlabel::text ORDER BY enumsortorder) FROM pg_enum
            WHERE enumtypid = enum_id) = labels
          AND EXISTS (SELECT 1 FROM pg_attribute WHERE
            attrelid = 'public.dealer_applications'::regclass AND attname = 'reference'
            AND NOT attisdropped AND atttypid = 'varchar'::regtype AND atttypmod = -1
            AND attnotnull AND NOT atthasdef)
          AND EXISTS (SELECT 1 FROM pg_attribute a JOIN pg_attrdef d
            ON d.adrelid = a.attrelid AND d.adnum = a.attnum WHERE
            a.attrelid = 'public.consultations'::regclass AND a.attname = 'source'
            AND NOT a.attisdropped AND a.atttypid = enum_id AND NOT a.attnotnull
            AND pg_get_expr(d.adbin, d.adrelid) = '''website-consultation''::enum_consultations_source')
          AND (SELECT indisvalid AND indisready AND pg_get_indexdef(indexrelid) =
            'CREATE UNIQUE INDEX dealer_applications_reference_idx ON public.dealer_applications USING btree (reference)'
            FROM pg_index WHERE indexrelid = reference_index)
          AND (SELECT indisvalid AND indisready AND pg_get_indexdef(indexrelid) =
            'CREATE INDEX consultations_source_idx ON public.consultations USING btree (source)'
            FROM pg_index WHERE indexrelid = source_index)
        THEN
          RETURN;
        END IF;
        RAISE EXCEPTION 'Trade references/consultation source differ from migration 20260910_212226. Review schema drift before applying.';
      END IF;

      CREATE TYPE public.enum_consultations_source AS ENUM ('website-quote', 'website-samples',
        'website-consultation', 'website-custom-studio', 'phone', 'walk-in', 'other');
      ALTER TABLE public.dealer_applications ADD COLUMN reference varchar;
      WITH numbered AS (
        SELECT id, extract(year FROM created_at)::int AS year,
          row_number() OVER (PARTITION BY extract(year FROM created_at) ORDER BY created_at, id)::text AS sequence
        FROM public.dealer_applications
      )
      UPDATE public.dealer_applications AS application
      SET reference = 'DA-' || numbered.year || '-' ||
        lpad(numbered.sequence, greatest(4, length(numbered.sequence)), '0')
      FROM numbered WHERE application.id = numbered.id;
      ALTER TABLE public.dealer_applications ALTER COLUMN reference SET NOT NULL;
      ALTER TABLE public.consultations ADD COLUMN source public.enum_consultations_source
        DEFAULT 'website-consultation';
      CREATE UNIQUE INDEX dealer_applications_reference_idx ON public.dealer_applications (reference);
      CREATE INDEX consultations_source_idx ON public.consultations (source);
    END
    $migration$;`);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "dealer_applications_reference_idx";
  DROP INDEX "consultations_source_idx";
  ALTER TABLE "dealer_applications" DROP COLUMN "reference";
  ALTER TABLE "consultations" DROP COLUMN "source";
  DROP TYPE "public"."enum_consultations_source";`);
}
