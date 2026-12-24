INSERT INTO users VALUES ('mia', 'Mia'), ('tom', 'Tom'), ('ana', 'Ana');

INSERT INTO lists (id, name) VALUES (7, 'Groceries'), (8, 'Party');

-- Mia and Tom share the groceries. The party is a surprise, so Mia cannot see it.
INSERT INTO members (list_id, user_id) VALUES (7, 'mia'), (7, 'tom'), (8, 'tom'), (8, 'ana');

INSERT INTO items (id, list_id, name, done, created_at) VALUES
  ('0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10', 7, 'Milk', false, now() - interval '3 hours'),
  ('4a0f7a52-94a7-4d0c-8f1a-0c5f7f0b2a11', 7, 'Bread', true, now() - interval '2 hours'),
  ('9d3f5b0e-7f0e-4d57-b0b5-5f7c1f2f8c12', 7, 'Apples', false, now() - interval '1 hour'),
  ('c1a5e0c4-2a4c-4b2e-9f5e-6a2b8d0d9e13', 8, 'Cake for Mia', false, now());
