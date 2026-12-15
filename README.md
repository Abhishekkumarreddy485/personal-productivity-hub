# Personal Productivity Hub - Full Project (Frontend + Backend)

This repository contains a minimal full-stack scaffold you can deploy:
- Backend: `backend/` (Node + Express + MongoDB)
- Frontend: `frontend/` (Next.js)

## Quickstart (local)
1. Start MongoDB (or use Atlas).
2. Backend:
   - `cd backend`
   - copy `.env.example` to `.env` and fill values
   - `npm install`
   - `npm run dev`
3. Frontend:
   - `cd frontend`
   - `npm install`
   - set `NEXT_PUBLIC_API_BASE` to `http://localhost:4000`
   - `npm run dev`

## Deployment
- Backend: Deploy to Render as a Web Service. Set env vars `MONGODB_URI` and `JWT_SECRET`.
- Frontend: Deploy to Vercel. Set `NEXT_PUBLIC_API_BASE` to your backend URL (e.g., https://backend.onrender.com).

## Notes about images
- Images are optional. The backend stores `imageUrl` as a string.
- Frontend shows an attractive gradient placeholder cover if `imageUrl` is empty.
- If you later configure Cloudinary/S3, you can store image URLs in `imageUrl` and they'll render automatically.

