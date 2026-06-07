SELECT
    c.customername,
    COUNT(o.orderid) AS order_count,
    CONVERT(VARCHAR(10), MIN(o.orderdate), 23) AS first_order,
    CONVERT(VARCHAR(10), MAX(o.orderdate), 23) AS last_order
FROM customers AS c
JOIN orders AS o
    ON o.customerid = c.customerid
GROUP BY c.customerid, c.customername
HAVING COUNT(o.orderid) >= 5
ORDER BY MAX(o.orderdate) DESC, c.customername ASC;
