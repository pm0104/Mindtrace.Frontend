# 🧠 MindTrace - Mental Health Tracking Application

A full-stack application for tracking mood, habits, and mental health patterns with ML-powered insights.

## 📁 Project Structure

```
Mindtrace/
├── Backend/           # FastAPI backend
│   ├── routes/        # API endpoints (auth, mood, habits, predict)
│   ├── ml/            # Machine learning models
│   ├── main.py        # FastAPI app setup
│   ├── database.py    # SQLAlchemy configuration
│   ├── models.py      # Database models
│   └── schemas.py     # Pydantic schemas
├── frontend/          # React + Vite frontend
│   ├── src/
│   │   ├── pages/     # Dashboard, Login, MoodCheckin, etc.
│   │   ├── components/# UI components
│   │   ├── api/       # API client
│   │   └── hooks/     # Custom React hooks
│   └── package.json
├── ml/                # Standalone ML module
│   ├── train.py       # Training script
│   ├── predict.py     # Prediction script
│   └── models/        # Trained models directory
└── .env               # Environment variables



## 📊 Features

- **Mood Tracking** - Log and visualize daily mood patterns
- **Habit Logging** - Track habits and their correlation with mood
- **Analytics Dashboard** - View insights and trends
- **ML Predictions** - AI-powered mood and habit predictions
- **User Authentication** - Secure login system

## 🛠️ Tech Stack

- **Backend:** FastAPI, SQLAlchemy, SQLite/PostgreSQL
- **Frontend:** React, Vite, Axios, Recharts
- **ML:** Python, scikit-learn/TensorFlow (configured in `ml/`)
- **Database:** SQLite (dev) / PostgreSQL (prod)


