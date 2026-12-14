# LogicEMB — Frontend Handoff

## Local backend

- Base URL: `http://127.0.0.1:8000/api/v1`
- Swagger: `http://127.0.0.1:8000/docs`
- Frontend dev origin allowed by default: `http://localhost:3000`

## Authentication

1. Call `POST /auth/login` with the request body shown in Swagger.
2. Read `data.access_token` from the successful response.
3. Send `Authorization: Bearer <access_token>` on protected requests.
4. Do not hardcode a developer's token in frontend source code.

## Integration workflow

1. Start the backend and confirm `/docs` loads.
2. Inspect the exact request and response schemas in Swagger before implementing each screen.
3. Connect registration/login/profile first, then categories/articles/courses, then chapters/lessons/quizzes/questions.
4. Connect comments/bookmarks/feedback/resources/enrollments/progress/reviews after confirming each endpoint in Swagger.
5. Use environment variables for the API base URL. Replace the local URL with the deployed backend URL after deployment.

## Not currently available as completed integrations

- Paid-course payment processing.
- Direct file upload/storage; Resources currently use a URL.
- Production backend URL or deployment configuration.

The backend must be deployed and reachable over HTTPS before a remotely hosted frontend can call it. `127.0.0.1` always points to the computer making the request.
