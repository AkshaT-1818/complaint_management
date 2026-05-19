# Complaint Management System

This is a Full-Stack MERN (MongoDB, Express, React, Node.js) application built for the ESE Examination (AI Driven Full Stack Development). It includes AI features powered by Google Gemini to analyze complaint priority, suggest responsible departments, summarize issues, and auto-generate user responses.

## Features
- **Frontend**: React + Vite with a modern UI (Glassmorphism & dark theme).
- **Backend**: Node.js + Express REST API.
- **Database**: MongoDB Schema for Users and Complaints.
- **Authentication**: JWT & bcrypt for secure login and signup.
- **AI Integration**: AI auto-generates summaries, priorities, and responses based on complaint details.

## Setup Instructions

### 1. Backend
- Navigate to the `backend` folder: `cd backend`
- Install dependencies: `npm install`
- Create a `.env` file with `PORT`, `MONGO_URI`, `JWT_SECRET`, and `GEMINI_API_KEY`
- Run the server: `npm run dev`

### 2. Frontend
- Navigate to the `frontend` folder: `cd frontend`
- Install dependencies: `npm install`
- Run the app: `npm run dev`

## Deployment
- **Frontend** deployed on Render.
- **Backend** deployed on Render.
- **Database** hosted on MongoDB Atlas.
