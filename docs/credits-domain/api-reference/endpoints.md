# Credit API Endpoints

Complete HTTP API endpoint documentation for the Credits Domain.

## Base URL

All endpoints are prefixed with `/api/v1/credits`

## Authentication

All endpoints require authentication. Include the authentication token in the request headers.

## Endpoints

### POST /api/v1/credits/claim

Claim daily free credits (with cooldown and weekly cap).

**Request:**
```json
{}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 450,
    "message": "Credits claimed successfully"
  },
  "message": "Daily credits claimed successfully"
}
```

**Errors:**
- `400` - Cooldown not expired or weekly cap reached
- `401` - Unauthorized

**Example:**
```bash
curl -X POST https://api.example.com/api/v1/credits/claim \
  -H "Authorization: Bearer <token>"
```

---

### GET /api/v1/credits/wallet

Get wallet summary including balance, transactions, and optional purchases.

**Query Parameters:**
- `limit` (optional) - Number of transactions to return (default: 25, max: 100)
- `includePurchases` (optional) - Include purchase history (default: false)

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 450,
    "transactions": [
      {
        "id": "tx-123",
        "user_id": "user-456",
        "amount": 200,
        "type": "credit_grant",
        "description": "daily_claim",
        "created_at": "2024-01-01T00:00:00Z"
      }
    ],
    "purchases": [
      {
        "id": "purchase-123",
        "listing_id": "listing-456",
        "credits_spent": 100,
        "created_at": "2024-01-01T00:00:00Z"
      }
    ]
  },
  "message": "Wallet summary retrieved successfully"
}
```

**Example:**
```bash
curl https://api.example.com/api/v1/credits/wallet?limit=50&includePurchases=true \
  -H "Authorization: Bearer <token>"
```

---

### GET /api/v1/credits/balance

Get current credit balance.

**Response:**
```json
{
  "success": true,
  "data": {
    "balance": 450
  },
  "message": "Balance retrieved successfully"
}
```

**Example:**
```bash
curl https://api.example.com/api/v1/credits/balance \
  -H "Authorization: Bearer <token>"
```

---

### GET /api/v1/credits/transactions

Get transaction history with optional filters.

**Query Parameters:**
- `limit` (optional) - Number of transactions to return (default: 25, max: 100)
- `offset` (optional) - Pagination offset (default: 0)
- `type` (optional) - Filter by transaction type (`purchase_debit`, `sale_credit`, `credit_grant`, `refund`)
- `startDate` (optional) - Start date filter (ISO 8601)
- `endDate` (optional) - End date filter (ISO 8601)

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      {
        "id": "tx-123",
        "user_id": "user-456",
        "amount": 200,
        "type": "credit_grant",
        "description": "daily_claim",
        "related_listing_id": null,
        "counterparty_id": null,
        "created_at": "2024-01-01T00:00:00Z"
      }
    ]
  },
  "message": "Transactions retrieved successfully"
}
```

**Example:**
```bash
curl "https://api.example.com/api/v1/credits/transactions?type=credit_grant&limit=10" \
  -H "Authorization: Bearer <token>"
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": "Error Code",
  "message": "Human-readable error message",
  "statusCode": 400
}
```

### Common Error Codes

- `400` - Bad Request (validation errors, insufficient credits, etc.)
- `401` - Unauthorized (authentication required)
- `404` - Not Found (resource not found)
- `500` - Internal Server Error (server errors)

## Rate Limiting

Endpoints may be rate-limited. Check response headers for rate limit information:
- `X-RateLimit-Limit` - Maximum requests per window
- `X-RateLimit-Remaining` - Remaining requests in current window
- `X-RateLimit-Reset` - Time when rate limit resets

## See Also

- [Services](./services.md) - Service API reference
- [Types](./types.md) - Type definitions

