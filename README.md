# DeadlineOS – AI-Powered Student Operating System

DeadlineOS is an AI-powered productivity platform that automatically extracts assignments, deadlines, meetings, hackathons, and academic tasks from Gmail using AI workflows and organizes them into a unified dashboard.

The platform helps students avoid missed deadlines, reduce inbox overload, and manage academic work intelligently from one place.

---

## 🚀 Features

### 📩 AI Gmail Task Extraction

* Automatically listens to Gmail inbox
* Detects important academic tasks/events
* Extracts:

  * deadlines
  * assignments
  * meetings
  * hackathons
  * reminders
* Filters non-actionable emails

### 🧠 AI-Powered Classification

Using Gemini AI, the system:

* understands unstructured email content
* identifies actionable work
* assigns priorities
* categorizes tasks intelligently

### 📅 Google Calendar Integration

* Automatically creates calendar events
* Syncs deadlines and meetings
* Helps students visualize workload

### 📊 Productivity Dashboard

Modern dashboard showing:

* active tasks
* completed tasks
* upcoming deadlines
* ignored messages
* calendar overview
* task priorities

### 📨 Ignored Messages Section

Emails not considered actionable by AI are stored separately for transparency.

### ✍️ Manual Task Creation

Users can manually add tasks directly into the system.

### ⚡ Realtime Updates

Powered by Supabase realtime subscriptions.

---

## 🏗️ Tech Stack

### Frontend

* Next.js
* TypeScript
* TailwindCSS

### Backend

* Supabase

### Automation & AI

* n8n workflows
* Gemini AI
* Gmail Trigger
* Google Calendar API

### Deployment

* Vercel
* Lovable

---

## 🧠 How It Works

```text
Gmail Inbox
    ↓
n8n Workflow Trigger
    ↓
Gemini AI Extraction
    ↓
Task Classification & Priority Assignment
    ↓
Google Calendar Sync
    ↓
Supabase Database
    ↓
DeadlineOS Dashboard
```

---

## 📂 Database Structure

### `tasks`

Stores:

* assignments
* deadlines
* meetings
* events
* priorities
* AI reasoning

### `unprocessed_messages`

Stores:

* ignored/non-actionable emails
* newsletters
* promotional emails
* informational content

---

## 🌟 Real-World Problem Solved

Students spend hours manually checking:

* Gmail
* Google Classroom
* calendars
* announcements

Important deadlines often get buried inside inboxes.

DeadlineOS converts scattered communication into an intelligent automated workflow.

---

## 🎯 Impact

DeadlineOS transforms:

* hours of manual deadline tracking
  into
* seconds of automated AI organization.

---

## ⚠️ Current Scope

This version is currently designed for personal/single-user usage only.

Authentication and multi-user support are not implemented yet.

The system currently works with the developer’s own Gmail and dashboard setup.

---

## 🔮 Future Improvements

Planned future integrations:

* Google Classroom
* WhatsApp
* Slack
* Voice assistant
* OCR/image uploads
* AI study planner
* Multi-user authentication

---

## 👨‍💻 Author

Built by Ishan Kinger
AI Generalist Hackathon Submission

---
