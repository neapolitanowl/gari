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
