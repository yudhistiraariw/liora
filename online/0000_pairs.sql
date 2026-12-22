CREATE TABLE pairs (
  sender TEXT PRIMARY KEY NOT NULL,
  receiver TEXT UNIQUE,
  code TEXT UNIQUE,
  game TEXT NOT NULL,
  revision INTEGER NOT NULL DEFAULT 0,
  sender_position TEXT,
  receiver_position TEXT
);
