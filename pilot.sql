CREATE TABLE IF NOT EXISTS pilot_sends (dedupe TEXT PRIMARY KEY, state TEXT NOT NULL, stamp INTEGER NOT NULL, receipt TEXT);
CREATE TABLE IF NOT EXISTS sessions6(token TEXT PRIMARY KEY,account TEXT NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS limits6(key TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS counts6(day TEXT,event TEXT,dimension TEXT,value TEXT,total INTEGER NOT NULL,PRIMARY KEY(day,event,dimension,value));
CREATE TABLE IF NOT EXISTS sources6(source TEXT PRIMARY KEY,payload TEXT NOT NULL,updated INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS people7 (
 account TEXT PRIMARY KEY, name TEXT NOT NULL, provider TEXT NOT NULL,
 email TEXT, phone TEXT, joined INTEGER NOT NULL, last_login INTEGER NOT NULL,
 blocked INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS sessions6_by_account ON sessions6(account);

CREATE TABLE IF NOT EXISTS contacts8(
 account TEXT NOT NULL, day TEXT NOT NULL, phone TEXT, email TEXT,
 phone_ok INTEGER NOT NULL, email_ok INTEGER NOT NULL, checked INTEGER NOT NULL DEFAULT 0,
 created INTEGER NOT NULL, language TEXT, country TEXT, browser TEXT, platform TEXT, referral TEXT,
 PRIMARY KEY(account,day)
);
CREATE INDEX IF NOT EXISTS contact_phone8 ON contacts8(phone);
CREATE INDEX IF NOT EXISTS contact_email8 ON contacts8(email);
CREATE TABLE IF NOT EXISTS geolimit8 (name TEXT PRIMARY KEY, stamp INTEGER NOT NULL);

CREATE TABLE IF NOT EXISTS team9 (
 account TEXT PRIMARY KEY REFERENCES people7(account),
 provider TEXT NOT NULL, email TEXT NOT NULL, granted INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS audit9 (
 id INTEGER PRIMARY KEY, account TEXT NOT NULL, action TEXT NOT NULL, stamp INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS menu_history9 (
 version INTEGER PRIMARY KEY, stamp INTEGER NOT NULL, action TEXT NOT NULL, snapshot TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS watch9 (
 guest TEXT NOT NULL, dish TEXT NOT NULL, cycle INTEGER NOT NULL,
 stamp INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'preview',
 PRIMARY KEY(guest,dish,cycle)
);
CREATE TABLE IF NOT EXISTS budget9 (
 channel TEXT PRIMARY KEY, used INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS service9 ON gari_visits(scope,day,status,slot);

-- A single dinner service. Each party consumes whole table units until cancelled.
CREATE TABLE IF NOT EXISTS room9 (
 day TEXT PRIMARY KEY, total INTEGER NOT NULL CHECK(total BETWEEN 0 AND 100),
 seats INTEGER NOT NULL CHECK(seats BETWEEN 1 AND 8)
);
CREATE VIEW IF NOT EXISTS usage9 AS
 SELECT v.day, SUM((v.party + COALESCE(r.seats,base.seats,4)-1)/COALESCE(r.seats,base.seats,4)) AS occupied
 FROM gari_visits v LEFT JOIN room9 r ON r.day=v.day LEFT JOIN room9 base ON base.day='*'
 WHERE v.scope='gari-pilot' AND v.status IN ('done','visited') GROUP BY v.day;

CREATE TABLE IF NOT EXISTS signals10 (
 account TEXT, day TEXT, stamp INTEGER NOT NULL, net TEXT, client TEXT,
 region TEXT, screen TEXT, PRIMARY KEY(account,day)
);
CREATE INDEX IF NOT EXISTS expiry10 ON signals10(stamp);
CREATE TABLE IF NOT EXISTS visits10 (
 id TEXT PRIMARY KEY, day TEXT, created INTEGER, hits INTEGER, seconds INTEGER,
 country TEXT, region TEXT, browser TEXT, platform TEXT, source TEXT, screen TEXT, entry TEXT, lang TEXT
);
CREATE INDEX IF NOT EXISTS day10 ON visits10(day);
CREATE TABLE IF NOT EXISTS consent10 (account TEXT PRIMARY KEY, phone TEXT NOT NULL, stamp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS stop10 (phone TEXT PRIMARY KEY, stamp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS claimed10 (phone TEXT, dish TEXT, cycle INTEGER, stamp INTEGER, PRIMARY KEY(phone,dish,cycle));

-- Opt-ins and publication snapshots are separate from account and table identities.
CREATE TABLE IF NOT EXISTS opt11(account TEXT PRIMARY KEY, phone TEXT NOT NULL, stamp INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS sends11(event TEXT, phone TEXT, stamp INTEGER NOT NULL, state TEXT NOT NULL,
 PRIMARY KEY(event,phone));
CREATE INDEX IF NOT EXISTS recent11 ON sends11(state,stamp);
CREATE TABLE IF NOT EXISTS requests11(account TEXT,day TEXT,stamp INTEGER, country TEXT,source TEXT,
 PRIMARY KEY(account,day));
CREATE INDEX IF NOT EXISTS req_time11 ON requests11(stamp);
CREATE TABLE IF NOT EXISTS event_source11(scope TEXT, guest TEXT, day TEXT, event TEXT, title TEXT,
 PRIMARY KEY(scope,guest,day));

-- One row for every half-hour occupied during a two-hour sitting.
CREATE VIEW IF NOT EXISTS occupied12 AS
 SELECT v.day,v.guest,v.party,
  CAST(substr(v.slot,1,2) AS INTEGER)*60+CAST(substr(v.slot,4,2) AS INTEGER)+step AS minute
 FROM gari_visits v CROSS JOIN (SELECT 0 step UNION ALL SELECT 30 UNION ALL SELECT 60 UNION ALL SELECT 90)
 WHERE v.scope='gari-pilot' AND v.status IN ('done','visited');
CREATE VIEW IF NOT EXISTS usage12 AS
 SELECT v.day,v.minute,SUM(1+(v.party-1)/coalesce(r.seats,b.seats,4)) occupied
 FROM occupied12 v LEFT JOIN room9 r ON v.day=r.day LEFT JOIN room9 b ON b.day='*'
 GROUP BY v.day,v.minute;
CREATE TABLE IF NOT EXISTS guest_net12(account TEXT,day TEXT,stamp INTEGER,ip TEXT,city TEXT,PRIMARY KEY(account,day));
CREATE INDEX IF NOT EXISTS netexpiry12 ON guest_net12(stamp);
CREATE TABLE IF NOT EXISTS dining12(account TEXT,day TEXT,stamp INTEGER,info TEXT,PRIMARY KEY(account,day));
CREATE TABLE IF NOT EXISTS choices12(id TEXT PRIMARY KEY,visible INTEGER NOT NULL,stamp INTEGER NOT NULL);
