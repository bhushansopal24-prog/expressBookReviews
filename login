Command:
curl -X POST http://localhost:5000/customer/login -H "Content-Type: application/json" -d '{"username":"bookuser01","password":"BookPass123"}'

Output (the accessToken value is generated dynamically by the server):
{
  "message": "User successfully logged in",
  "accessToken": "<JWT access token returned by the server>"
}
