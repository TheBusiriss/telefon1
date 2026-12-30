-- NovaGuard PostGIS Initialization & Spatial Indexing Migration
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Spatial geography columns & triggers (applied after Prisma creates base tables)
-- To apply after prisma migrate:
-- ALTER TABLE device_locations ADD COLUMN IF NOT EXISTS geom geography(Point, 4326);
-- CREATE INDEX IF NOT EXISTS idx_device_locations_geom ON device_locations USING GIST (geom);
-- ALTER TABLE geofences ADD COLUMN IF NOT EXISTS center_geom geography(Point, 4326);
-- CREATE INDEX IF NOT EXISTS idx_geofences_center_geom ON geofences USING GIST (center_geom);
