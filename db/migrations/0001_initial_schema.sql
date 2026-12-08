-- Unbl0krM@n14!Plus -- 0001 initial schema (Cloudflare D1 / SQLite)
-- Proxies and their servers. Server URLs are unique within a proxy.
-- Markdown link display text is intentionally NOT stored anywhere.

CREATE TABLE proxies (
    id                    INTEGER PRIMARY KEY AUTOINCREMENT,
    slug                  TEXT    NOT NULL UNIQUE,
    name                  TEXT    NOT NULL,
    acknowledged_team     TEXT,
    classic_server_count  INTEGER,
    is_new                INTEGER NOT NULL DEFAULT 0,
    created_at            TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE proxy_servers (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    proxy_id    INTEGER NOT NULL REFERENCES proxies(id) ON DELETE CASCADE,
    url         TEXT    NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
    UNIQUE (proxy_id, url)
);

CREATE INDEX idx_proxy_servers_proxy_id ON proxy_servers(proxy_id);

-- Games catalog. Titles without a url are shown as "not configured".
CREATE TABLE games (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    slug        TEXT    NOT NULL UNIQUE,
    name        TEXT    NOT NULL,
    description TEXT    NOT NULL DEFAULT '',
    url         TEXT,
    source      TEXT    NOT NULL DEFAULT 'plus',
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Requests submitted through the Requests page.
CREATE TABLE requests (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    kind        TEXT    NOT NULL CHECK (kind IN ('game', 'proxy', 'other')),
    message     TEXT    NOT NULL,
    contact     TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_requests_created_at ON requests(created_at);
