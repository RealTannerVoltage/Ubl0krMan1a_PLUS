-- Unbl0krM@n14!Plus -- 0003 wipe data + community contributions
-- All previously seeded/imported data is destroyed on purpose.
-- From here on, g@m3$ and Pr0x13$ come from anonymous community submissions,
-- which stay "pending" until an admin approves them from the dashboard.

DELETE FROM proxy_servers;
DELETE FROM proxies;
DELETE FROM games;
DELETE FROM requests;

ALTER TABLE games ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';
ALTER TABLE proxies ADD COLUMN status TEXT NOT NULL DEFAULT 'pending';

-- Per-IP submission rate limiting. IPs are used only for abuse control.
CREATE TABLE submission_rate (
    ip     TEXT    NOT NULL,
    hour   TEXT    NOT NULL,
    count  INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (ip, hour)
);
