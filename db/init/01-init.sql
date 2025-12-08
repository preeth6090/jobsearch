-- 01-init.sql (idempotent)
-- Ensure role and database exist and grant ownership/privileges.
-- This script is intended to run during container initialization via psql.


-- Create role if not exists
DO $$
BEGIN
IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'jobassistant') THEN
CREATE ROLE jobassistant WITH LOGIN PASSWORD 'admin';
ELSE
-- ensure it can login and has a password (updates password to desired value)
ALTER ROLE jobassistant WITH LOGIN PASSWORD 'admin';
END IF;
END$$;


-- Create database if not exists
DO $$
BEGIN
IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'job_assistant') THEN
PERFORM dblink_exec('dbname=postgres', 'CREATE DATABASE job_assistant');
-- If dblink is not available in your image, use EXECUTE from postgres superuser context instead
END IF;
END$$;


-- If we can't use dblink in the image, use psql meta-command fallback (works when run via psql):
-- SELECT 'CREATE DATABASE job_assistant' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'job_assistant') \gexec


-- Set owner and privileges (safe even if DB exists)
-- Note: ALTER DATABASE must be run in postgres database, using psql you can run:
\connect postgres
ALTER DATABASE job_assistant OWNER TO jobassistant;


-- Ensure schema privileges in the target DB (connect and grant)
\c job_assistant
GRANT ALL PRIVILEGES ON DATABASE job_assistant TO jobassistant;
GRANT ALL ON SCHEMA public TO jobassistant;


-- End of init