-- Seed data: proxies from Unbl0krM@n14!Classic.
-- Names, acknowledgements, and historical server counts are preserved exactly.
-- NO server URLs are seeded: none are verified, and none may be invented.

INSERT INTO proxies (slug, name, acknowledged_team, classic_server_count, is_new) VALUES
    ('utopia',          'Ut0pi@',           'Ut0pi@ team',           1,  0),
    ('hypackel',        'Hyp@clel',         'Hyp@ck3l team',         1,  0),
    ('interstellar',    'Interst3ll@r',     'Interst3ll@r team',     1,  0),
    ('shuttle',         'Shuttl3',          'Shuttl3 team',          4,  0),
    ('daydream-x',      'D@yDr3@m X',       'D@yDr34m X team',       4,  0),
    ('rammerhead',      'R@mm3rh3@d',       'R@mm3rh3@d team',       2,  0),
    ('space',           'Sp@c3',            'Sp@c3 team',            8,  0),
    ('doge-unblocker',  'D0ge Unbl0ck3r',   'D0ge Unbl0ck3r team',   4,  0),
    ('unblocked-gamez', 'Unbl0ck3d G@mez',  'Tanner Voltage',        3,  0),
    ('solaros',         'S0l@r@ 0$',        NULL,                    62, 0),
    ('satellite',       'S@t3ll1t3',        NULL,                    3,  1);

-- Games from Unbl0krM@n14!Classic (names preserved; no URLs invented).
INSERT INTO games (slug, name, description, source) VALUES
    ('untitled-tank-game', 'Untitled Tank Game', 'A tank game, currently unconfigured.', 'classic'),
    ('samsung-clicker',    'Samsung Clicker',    'A clicker game, currently unconfigured.', 'classic'),
    ('fido-the-dog',       'Fido The Dog',       'Currently unconfigured.', 'classic'),
    ('webretro',           'Webretro',           'An emulator that runs in the browser. You need roms to play this.', 'classic'),
    ('game-of-time',       'Game of Time',       'Currently unconfigured.', 'classic');
