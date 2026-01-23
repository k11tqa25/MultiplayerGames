---
description: Interact with Supabase backend services including PostgreSQL database operations, real-time subscriptions, and serverless edge functions through the Model Context Protocol.
---

# Supabase MCP Agent Skill

## Overview
This skill enables interaction with Supabase services through the Model Context Protocol (MCP), providing database operations, realtime subscriptions, and edge function management.

## Prerequisites
- Supabase project with API URL and service role key
- MCP server configured with Supabase credentials
- Understanding of PostgreSQL and REST APIs

## Core Capabilities

### 1. Database Operations

#### Query Data
Use the `query` tool to fetch data from tables with filtering, sorting, and pagination.

**Pattern:**
```
Query the [table_name] table where [conditions], selecting [columns], ordered by [field] [asc/desc], limited to [number] rows
```

**Examples:**
- "Query the users table where age > 25, selecting id, name, email"
- "Get all products from the products table where category = 'electronics' and price < 1000"
- "Fetch the latest 10 posts ordered by created_at desc"

**Key Parameters:**
- `table`: Table name
- `columns`: Comma-separated column names (or "*" for all)
- `filters`: WHERE clause conditions
- `order`: ORDER BY clause
- `limit`: Maximum rows to return

#### Insert Data
Use the `insert` tool to add new records to tables.

**Pattern:**
```
Insert into [table_name] the following data: {json_object}
```

**Examples:**
- "Insert into users: {name: 'John Doe', email: 'john@example.com', age: 30}"
- "Add a new product: {name: 'Laptop', price: 999.99, category: 'electronics'}"

**Key Parameters:**
- `table`: Target table
- `data`: JSON object or array of objects to insert

#### Update Data
Use the `update` tool to modify existing records.

**Pattern:**
```
Update [table_name] set [field]=[value] where [conditions]
```

**Examples:**
- "Update users set status = 'active' where id = 123"
- "Change the price to 899.99 for products where id = 456"

**Key Parameters:**
- `table`: Target table
- `data`: JSON object with fields to update
- `filters`: WHERE clause to identify records

#### Delete Data
Use the `delete` tool to remove records.

**Pattern:**
```
Delete from [table_name] where [conditions]
```

**Examples:**
- "Delete from users where last_login < '2023-01-01'"
- "Remove products where stock = 0"

**Key Parameters:**
- `table`: Target table
- `filters`: WHERE clause to identify records to delete

#### Execute SQL
Use the `execute_sql` tool for complex queries, joins, and custom operations.

**Pattern:**
```
Execute SQL: [your_sql_query]
```

**Examples:**
- "Execute SQL: SELECT u.name, COUNT(o.id) as order_count FROM users u LEFT JOIN orders o ON u.id = o.user_id GROUP BY u.name"
- "Run this query: UPDATE products SET stock = stock - 1 WHERE id = 100 RETURNING *"

**Key Parameters:**
- `sql`: Raw SQL query (supports SELECT, INSERT, UPDATE, DELETE, transactions)

### 2. Realtime Subscriptions

#### Subscribe to Changes
Use the `subscribe` tool to listen for real-time database changes.

**Pattern:**
```
Subscribe to [event_type] on [table_name] where [conditions]
```

**Event Types:**
- `INSERT`: New records
- `UPDATE`: Modified records
- `DELETE`: Removed records
- `*`: All changes

**Examples:**
- "Subscribe to INSERT events on messages table"
- "Listen for UPDATE events on users where role = 'admin'"
- "Watch for all changes on the orders table"

**Key Parameters:**
- `table`: Table to monitor
- `event`: Event type (INSERT, UPDATE, DELETE, *)
- `filter`: Optional WHERE clause
- `schema`: Database schema (default: 'public')

#### Unsubscribe
Use the `unsubscribe` tool to stop listening to changes.

**Pattern:**
```
Unsubscribe from [subscription_id]
```

**Examples:**
- "Unsubscribe from subscription abc-123"
- "Stop listening to realtime updates"

#### List Active Subscriptions
Use the `list_subscriptions` tool to view all active realtime listeners.

**Pattern:**
```
List all active subscriptions
```

### 3. Edge Functions

#### Invoke Function
Use the `invoke_function` tool to call Supabase Edge Functions.

**Pattern:**
```
Invoke edge function [function_name] with [payload]
```

**Examples:**
- "Invoke function send-email with {to: 'user@example.com', subject: 'Welcome', body: 'Hello!'}"
- "Call the process-payment function with {amount: 99.99, currency: 'USD', customer_id: 123}"

**Key Parameters:**
- `function_name`: Name of the deployed edge function
- `body`: JSON payload to send
- `method`: HTTP method (default: POST)

#### Deploy Function
Use the `deploy_function` tool to deploy or update edge functions.

**Pattern:**
```
Deploy edge function [name] with this code: [typescript_code]
```

**Examples:**
- "Deploy function hello-world with code that returns a greeting"
- "Update the validate-user function with new validation logic"

**Key Parameters:**
- `name`: Function name
- `code`: TypeScript/JavaScript code
- `verify_jwt`: Whether to verify JWT tokens (default: true)

#### List Functions
Use the `list_functions` tool to see all deployed edge functions.

**Pattern:**
```
List all edge functions
```

**Returns:** Function names, versions, status, and last deployment time

#### Delete Function
Use the `delete_function` tool to remove an edge function.

**Pattern:**
```
Delete edge function [name]
```

## Advanced Patterns

### Complex Queries with Filters
```
Query products where category = 'electronics' AND (price < 500 OR stock > 100), 
selecting name, price, stock, ordered by price asc, limited to 20
```

### Batch Operations
```
Insert into orders: [
  {user_id: 1, product_id: 10, quantity: 2},
  {user_id: 2, product_id: 15, quantity: 1},
  {user_id: 1, product_id: 20, quantity: 3}
]
```

### Transactions
```
Execute SQL: 
BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE user_id = 1;
UPDATE accounts SET balance = balance + 100 WHERE user_id = 2;
COMMIT;
```

### Realtime with Filters
```
Subscribe to UPDATE events on inventory where quantity < 10
```

### Edge Function with Authentication
```
Invoke function protected-endpoint with {action: 'delete', resource_id: 123}, 
including authorization header
```

## Best Practices

### Database
1. **Use parameterized queries** to prevent SQL injection
2. **Select only needed columns** instead of using `SELECT *`
3. **Add indexes** on frequently queried columns
4. **Use transactions** for operations that must complete atomically
5. **Implement Row Level Security (RLS)** policies for data access control

### Realtime
1. **Filter at the database level** to reduce data transfer
2. **Unsubscribe when done** to free resources
3. **Handle connection drops** gracefully with reconnection logic
4. **Batch updates** instead of reacting to every single change
5. **Use presence features** for user status tracking

### Edge Functions
1. **Keep functions small and focused** on single responsibilities
2. **Use environment variables** for secrets and configuration
3. **Implement proper error handling** with try-catch blocks
4. **Return consistent response formats** with status codes
5. **Enable CORS** for browser-based clients
6. **Use Deno's built-in features** for HTTP requests, crypto, etc.

## Security Considerations

1. **Never expose service role keys** in client-side code
2. **Use anon key** for client applications with RLS enabled
3. **Validate all inputs** in edge functions
4. **Implement rate limiting** for public endpoints
5. **Use JWT verification** in edge functions when needed
6. **Audit database permissions** regularly
7. **Enable SSL** for all connections

## Common Use Cases

### User Management System
```
1. Insert new user: Insert into users {email, password_hash, role}
2. Subscribe to new signups: Subscribe to INSERT on users
3. Validate email: Invoke edge function verify-email with {user_id}
4. Update profile: Update users set profile_data where id = user_id
```

### Real-time Chat Application
```
1. Subscribe to messages: Subscribe to INSERT on messages where room_id = X
2. Send message: Insert into messages {user_id, room_id, content, timestamp}
3. Mark as read: Update messages set read = true where recipient_id = Y
4. Get history: Query messages where room_id = X ordered by timestamp desc limit 50
```

### E-commerce Inventory
```
1. Check stock: Query products where id = X selecting stock
2. Watch low stock: Subscribe to UPDATE on products where stock < 10
3. Process order: Execute SQL transaction to decrement stock and create order
4. Send notification: Invoke edge function notify-restock with {product_id}
```

### Analytics Dashboard
```
1. Aggregate data: Execute SQL with GROUP BY for metrics
2. Real-time updates: Subscribe to INSERT on events
3. Generate report: Invoke edge function generate-pdf-report
4. Cache results: Use edge function with KV storage for frequent queries
```

## Troubleshooting

### Connection Issues
- Verify Supabase project URL and API keys
- Check network connectivity and firewall rules
- Ensure MCP server is running and configured correctly

### Query Errors
- Validate table and column names exist
- Check data types match schema requirements
- Review RLS policies if queries return no data

### Realtime Not Working
- Confirm Realtime is enabled in Supabase project settings
- Check that table has replication enabled
- Verify subscription filters are correct

### Edge Function Failures
- Review function logs in Supabase dashboard
- Check for syntax errors in TypeScript code
- Ensure all dependencies are imported correctly
- Verify environment variables are set

## Additional Resources

- Supabase Documentation: https://supabase.com/docs
- PostgreSQL Reference: https://www.postgresql.org/docs/
- Deno Documentation: https://deno.land/manual
- MCP Specification: https://modelcontextprotocol.io