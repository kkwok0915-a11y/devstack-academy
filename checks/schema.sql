DROP TABLE IF EXISTS lists, members, items, refresh_tokens, history, jobs, moves CASCADE;
CREATE TABLE lists (id bigint PRIMARY KEY, name text NOT NULL, owner_id text NOT NULL);
CREATE TABLE members (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, list_id bigint NOT NULL, user_id text NOT NULL, UNIQUE (list_id, user_id));
CREATE TABLE items (
  id uuid PRIMARY KEY, list_id bigint NOT NULL REFERENCES lists, name text NOT NULL, done boolean NOT NULL DEFAULT false,
  note text, category text NOT NULL DEFAULT 'food', created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(), deleted_at timestamptz);
CREATE TABLE refresh_tokens (hash text PRIMARY KEY, user_id text NOT NULL, session_id uuid NOT NULL, used_at timestamptz, expires_at timestamptz NOT NULL);
CREATE TABLE history (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, user_id text NOT NULL, name text NOT NULL, photo text);
INSERT INTO lists VALUES (7, 'Groceries', 'mia'), (8, 'Party', 'tom');
INSERT INTO members (list_id, user_id) VALUES (7, 'mia'), (8, 'tom'), (8, 'mia');
INSERT INTO items (id, list_id, name) VALUES ('0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10', 7, 'Milk');
INSERT INTO history (user_id, name) SELECT 'mia', 'Entry ' || n FROM generate_series(1, 65) n;
INSERT INTO history (user_id, name) VALUES ('tom', 'not for Mia');
