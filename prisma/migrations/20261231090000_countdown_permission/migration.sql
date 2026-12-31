-- Lets Admins and Super Admins see the countdown site's return plans and waitlist.
INSERT INTO "Permission" ("id", "key", "description")
VALUES ('perm_countdown_view', 'countdown.view', 'View countdown return plans and waitlist')
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "RolePermission" ("roleId", "permissionId")
SELECT r."id", p."id"
FROM "Role" r, "Permission" p
WHERE r."key" IN ('SUPER_ADMIN', 'ADMIN') AND p."key" = 'countdown.view'
ON CONFLICT DO NOTHING;
