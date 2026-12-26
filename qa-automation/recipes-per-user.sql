SELECT
    u.id AS user_id,
    u.name AS user_name,
    u.email,
    COUNT(r.id) AS recipes_count
FROM users AS u
LEFT JOIN recipes AS r
    ON u.id = r.owner_id
GROUP BY
    u.id,
    u.name,
    u.email
ORDER BY
    recipes_count DESC,
    u.id ASC;