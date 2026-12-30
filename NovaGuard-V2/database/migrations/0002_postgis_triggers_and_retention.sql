-- Spatial column synchronization triggers for PostGIS
ALTER TABLE device_locations ADD COLUMN IF NOT EXISTS geom geography(Point, 4326);
CREATE INDEX IF NOT EXISTS idx_device_locations_geom ON device_locations USING GIST (geom);

ALTER TABLE geofences ADD COLUMN IF NOT EXISTS center_geom geography(Point, 4326);
CREATE INDEX IF NOT EXISTS idx_geofences_center_geom ON geofences USING GIST (center_geom);

CREATE OR REPLACE FUNCTION sync_device_location_geom() RETURNS trigger AS $$
BEGIN
  NEW.geom := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_device_location_geom ON device_locations;
CREATE TRIGGER trg_device_location_geom
  BEFORE INSERT OR UPDATE ON device_locations
  FOR EACH ROW EXECUTE FUNCTION sync_device_location_geom();

CREATE OR REPLACE FUNCTION sync_geofence_geom() RETURNS trigger AS $$
BEGIN
  NEW.center_geom := ST_SetSRID(ST_MakePoint(NEW.longitude, NEW.latitude), 4326)::geography;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_geofence_geom ON geofences;
CREATE TRIGGER trg_geofence_geom
  BEFORE INSERT OR UPDATE ON geofences
  FOR EACH ROW EXECUTE FUNCTION sync_geofence_geom();

-- KVKK / GDPR Data Retention Cleanup Procedure (Scheduled via cron / pg_cron)
CREATE OR REPLACE FUNCTION novaguard_enforce_retention() RETURNS void AS $$
BEGIN
  DELETE FROM device_locations dl
  USING devices d, user_settings us
  WHERE dl."deviceId" = d.id
    AND d."userId" = us."userId"
    AND dl."recordedAt" < NOW() - (us."locationRetentionDays" || ' days')::interval;

  DELETE FROM device_pairing_codes
  WHERE "expiresAt" < NOW() - INTERVAL '1 day';

  DELETE FROM audit_logs
  WHERE "createdAt" < NOW() - INTERVAL '365 days';
END;
$$ LANGUAGE plpgsql;
