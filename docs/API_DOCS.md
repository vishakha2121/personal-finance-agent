# Personal Finance Agent API Documentation

## Base URL
`http://localhost:8000/api`

## Authentication
Most endpoints require Bearer token authentication.

### Get Token
```http
POST /auth/login
Content-Type: application/x-www-form-urlencoded

username=testuser&password=password123