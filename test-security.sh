#!/bin/bash

echo "🔒 Security Testing Script"
echo "=========================="

# Test API endpoints security
echo -e "\n1. Testing unprotected endpoints..."
curl -s -o /dev/null -w "GET /api/products: %{http_code}\n" http://localhost:5000/api/products
curl -s -o /dev/null -w "GET /api/reviews: %{http_code}\n" http://localhost:5000/api/reviews

echo -e "\n2. Testing protected endpoints without auth..."
curl -s -o /dev/null -w "POST /api/products: %{http_code}\n" -X POST -H "Content-Type: application/json" http://localhost:5000/api/products
curl -s -o /dev/null -w "POST /api/reviews: %{http_code}\n" -X POST -H "Content-Type: application/json" http://localhost:5000/api/reviews
curl -s -o /dev/null -w "POST /api/sponsors: %{http_code}\n" -X POST -H "Content-Type: application/json" http://localhost:5000/api/sponsors

echo -e "\n3. Testing authentication endpoints..."
curl -s -o /dev/null -w "POST /api/auth/register: %{http_code}\n" -X POST -H "Content-Type: application/json" http://localhost:5000/api/auth/register
curl -s -o /dev/null -w "POST /api/auth/login: %{http_code}\n" -X POST -H "Content-Type: application/json" http://localhost:5000/api/auth/login

echo -e "\n4. Testing user login..."
echo "Attempting login with test user credentials..."
response=$(curl -s -X POST -H "Content-Type: application/json" \
  -d '{"email":"hello@assemblrai.ca","password":"user123!"}' \
  http://localhost:5000/api/auth/login)

if echo "$response" | grep -q "token"; then
  echo "✅ Login successful"
  token=$(echo "$response" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
  echo "Token received: ${token:0:20}..."
  
  echo -e "\n5. Testing authenticated request..."
  curl -s -o /dev/null -w "GET /api/auth/me: %{http_code}\n" \
    -H "Authorization: Bearer $token" \
    http://localhost:5000/api/auth/me
else
  echo "❌ Login failed"
  echo "Response: $response"
fi

echo -e "\n6. Testing rate limiting..."
echo "Making multiple requests to test rate limiting..."
for i in {1..5}; do
  curl -s -o /dev/null -w "Request $i: %{http_code}\n" http://localhost:5000/api/products
done

echo -e "\n✅ Security test completed"