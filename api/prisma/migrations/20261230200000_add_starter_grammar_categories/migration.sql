-- Users from before the Grammar section get the same four categories as new
-- users (src/modules/grammar/starter-categories.ts). Nobody can have any yet,
-- but a user who does is left alone.
INSERT INTO "grammar_categories" ("id", "name", "color", "createdAt", "updatedAt", "userId")
SELECT
    gen_random_uuid(),
    starter."name",
    starter."color"::"CategoryColor",
    -- Categories are listed by age, so the milliseconds keep this order
    (now() AT TIME ZONE 'UTC') + starter."place" * INTERVAL '1 millisecond',
    now() AT TIME ZONE 'UTC',
    "users"."id"
FROM "users"
CROSS JOIN (
    VALUES
        ('Tenses', 'blue', 0),
        ('Conditionals', 'violet', 1),
        ('Modals', 'orange', 2),
        ('Articles', 'teal', 3)
) AS starter ("name", "color", "place")
WHERE NOT EXISTS (
    SELECT 1 FROM "grammar_categories" WHERE "grammar_categories"."userId" = "users"."id"
);
