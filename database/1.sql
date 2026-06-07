SELECT COUNT(*) AS german_customers
FROM customers
WHERE LOWER(country) = 'germany';
