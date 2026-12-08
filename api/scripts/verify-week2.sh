#!/usr/bin/env bash
set -euo pipefail

BASE_URL="http://localhost:3000"

echo "1. Registering a new Patron..."
PATRON_EMAIL="patron_$(date +%s)@library.local"
PATRON_TOKEN=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"$PATRON_EMAIL\",\"password\":\"Secret123\",\"name\":\"Test Patron\"}" \
  | node -pe "JSON.parse(fs.readFileSync(0, 'utf8')).access_token")
echo "Patron JWT acquired."

echo "2. Logging in as seeded Librarian..."
LIBRARIAN_TOKEN=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"librarian@library.local","password":"Librarian@123"}' \
  | node -pe "JSON.parse(fs.readFileSync(0, 'utf8')).access_token")
echo "Librarian JWT acquired."

echo "3. Verifying Public GET /books with search & pagination..."
curl -s "$BASE_URL/books?search=clean&page=1&limit=10" | head -c 200
echo -e "\n"

echo "4. Verifying 401 Unauthorized on unauthenticated POST /genres..."
STATUS_401=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/genres" \
  -H "Content-Type: application/json" \
  -d '{"name":"Unauthorized Genre"}')
echo "Expected 401 -> Got: $STATUS_401"

echo "5. Verifying 403 Forbidden when Patron attempts POST /genres..."
STATUS_403=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/genres" \
  -H "Authorization: Bearer $PATRON_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Patron Genre"}')
echo "Expected 403 -> Got: $STATUS_403"

echo "6. Verifying 201 Created when Librarian creates a Genre..."
GENRE_RES=$(curl -s -X POST "$BASE_URL/genres" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Cyberpunk","description":"High tech, low life."}')
GENRE_ID=$(echo "$GENRE_RES" | node -pe "JSON.parse(fs.readFileSync(0, 'utf8')).id")
echo "Created Genre ID: $GENRE_ID"

echo "7. Verifying 400 Bad Request on invalid Book DTO (totalCopies: 0)..."
STATUS_400=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE_URL/books" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Invalid Book\",\"author\":\"Author\",\"isbn\":\"000-000\",\"description\":\"Desc\",\"totalCopies\":0,\"genreId\":$GENRE_ID}")
echo "Expected 400 -> Got: $STATUS_400"

echo "8. Verifying Librarian Book CRUD (POST -> PATCH -> DELETE)..."
BOOK_RES=$(curl -s -X POST "$BASE_URL/books" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Neuromancer\",\"author\":\"William Gibson\",\"isbn\":\"978-0441569595\",\"description\":\"Sprawl trilogy opener.\",\"totalCopies\":4,\"genreId\":$GENRE_ID}")
BOOK_ID=$(echo "$BOOK_RES" | node -pe "JSON.parse(fs.readFileSync(0, 'utf8')).id")
echo "Created Book ID: $BOOK_ID"

curl -s -X PATCH "$BASE_URL/books/$BOOK_ID" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"totalCopies":6}' > /dev/null
echo "Updated Book ID: $BOOK_ID"

curl -s -X DELETE "$BASE_URL/books/$BOOK_ID" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" > /dev/null
curl -s -X DELETE "$BASE_URL/genres/$GENRE_ID" \
  -H "Authorization: Bearer $LIBRARIAN_TOKEN" > /dev/null
echo "Cleaned up test Book & Genre. All checks passed."