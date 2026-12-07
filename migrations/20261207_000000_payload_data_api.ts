import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-postgres";
import { sql } from "@payloadcms/db-postgres";
import snapshot from "./20260910_212226.json";

// This historical snapshot limits the migration to Payload's 74 tables and their owned sequences.
const tables = Object.values(snapshot.tables).map(({ name }) => {
  if (!/^[a-z_][a-z_0-9]*$/.test(name)) throw new Error("Invalid table name in migration snapshot");
  return `'public.${name}'::regclass`;
});

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    SET LOCAL lock_timeout = '5s';
    CREATE TEMP TABLE pkee_data_api_targets ON COMMIT DROP AS
      WITH app_tables AS (SELECT unnest(ARRAY[${sql.raw(tables.join(", "))}]) AS id)
      SELECT id::oid AS id FROM app_tables
      UNION
      SELECT d.objid FROM pg_depend d JOIN app_tables t ON d.refobjid = t.id
      JOIN pg_class s ON s.oid = d.objid AND s.relkind = 'S'
      WHERE d.classid = 'pg_class'::regclass AND d.refclassid = 'pg_class'::regclass
        AND d.deptype IN ('a', 'i');

    DO $migration$
    BEGIN
      IF EXISTS (SELECT 1 FROM pkee_data_api_targets t JOIN pg_class c ON c.oid = t.id
                 WHERE c.relowner <> current_user::regrole OR c.relforcerowsecurity) THEN
        RAISE EXCEPTION 'Run as the Payload table owner and review forced row security before proceeding.';
      END IF;
    END
    $migration$;

    -- A private journal preserves each environment's original privileges, including absent grants.
    CREATE SCHEMA pkee_acl_20261207;
    CREATE TABLE pkee_acl_20261207.rollback (statement text NOT NULL);

    DO $migration$
    DECLARE
      obj record;
      api_role name;
      kind text;
    BEGIN
      REVOKE ALL ON SCHEMA pkee_acl_20261207 FROM PUBLIC;
      REVOKE ALL ON pkee_acl_20261207.rollback FROM PUBLIC;

      FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
        EXECUTE format('REVOKE ALL ON SCHEMA pkee_acl_20261207 FROM %I', api_role);
        EXECUTE format('REVOKE ALL ON pkee_acl_20261207.rollback FROM %I', api_role);

        -- Payload creates objects as the migration owner. Supabase system roles keep their defaults.
        INSERT INTO pkee_acl_20261207.rollback
          SELECT format('ALTER DEFAULT PRIVILEGES FOR ROLE %I IN SCHEMA public GRANT %s ON %s TO %I%s',
            current_user, a.privilege_type, CASE d.defaclobjtype WHEN 'r' THEN 'TABLES' ELSE 'SEQUENCES' END,
            api_role, CASE WHEN a.is_grantable THEN ' WITH GRANT OPTION' ELSE '' END)
          FROM pg_default_acl d CROSS JOIN LATERAL aclexplode(d.defaclacl) a
          WHERE d.defaclnamespace = 'public'::regnamespace AND d.defaclrole = current_user::regrole
            AND d.defaclobjtype IN ('r', 'S') AND a.grantee = api_role::regrole;
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES FROM %I', api_role);
        EXECUTE format('ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON SEQUENCES FROM %I', api_role);
      END LOOP;

      FOR obj IN SELECT c.*, n.nspname FROM pkee_data_api_targets t JOIN pg_class c ON c.oid = t.id
                 JOIN pg_namespace n ON n.oid = c.relnamespace ORDER BY t.id LOOP
        kind := CASE WHEN obj.relkind = 'S' THEN 'SEQUENCE' ELSE 'TABLE' END;
        IF kind = 'TABLE' AND NOT obj.relrowsecurity THEN
          INSERT INTO pkee_acl_20261207.rollback VALUES
            (format('ALTER TABLE %I.%I DISABLE ROW LEVEL SECURITY', obj.nspname, obj.relname));
          EXECUTE format('ALTER TABLE %I.%I ENABLE ROW LEVEL SECURITY', obj.nspname, obj.relname);
        END IF;

        FOR api_role IN SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated') LOOP
          INSERT INTO pkee_acl_20261207.rollback
            SELECT format('GRANT %s ON %s %I.%I TO %I%s', a.privilege_type, kind, obj.nspname,
              obj.relname, api_role, CASE WHEN a.is_grantable THEN ' WITH GRANT OPTION' ELSE '' END)
            FROM aclexplode(obj.relacl) a WHERE a.grantee = api_role::regrole;
          EXECUTE format('REVOKE ALL ON %s %I.%I FROM %I', kind, obj.nspname, obj.relname, api_role);
          IF (kind = 'TABLE' AND (
              has_table_privilege(api_role, obj.oid, 'SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
              OR has_any_column_privilege(api_role, obj.oid, 'SELECT,INSERT,UPDATE,REFERENCES')))
            OR (kind = 'SEQUENCE' AND has_sequence_privilege(api_role, obj.oid, 'USAGE,SELECT,UPDATE'))
          THEN
            RAISE EXCEPTION 'Review inherited/column grants on %.% for %', obj.nspname, obj.relname, api_role;
          END IF;
        END LOOP;
      END LOOP;
    END
    $migration$;
  `);
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    SET LOCAL lock_timeout = '5s';
    DO $migration$
    DECLARE undo text;
    BEGIN
      FOR undo IN SELECT statement FROM pkee_acl_20261207.rollback LOOP
        EXECUTE undo;
      END LOOP;
    END
    $migration$;
    DROP TABLE pkee_acl_20261207.rollback;
    DROP SCHEMA pkee_acl_20261207;
  `);
}
