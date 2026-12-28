-- Refuse to initialise live mode over an existing trial. Subsequent deployments keep the marker.
CREATE TABLE IF NOT EXISTS origin10 (slot INTEGER PRIMARY KEY CHECK(slot=1), live INTEGER NOT NULL CHECK(live=1));
INSERT INTO origin10(slot,live)
SELECT 1, CASE WHEN EXISTS(SELECT 1 FROM people7) OR EXISTS(SELECT 1 FROM gari_guests)
 OR EXISTS(SELECT 1 FROM gari_visits) OR EXISTS(SELECT 1 FROM sessions6) OR EXISTS(SELECT 1 FROM visits10)
 THEN 0 ELSE 1 END WHERE NOT EXISTS(SELECT 1 FROM origin10);
