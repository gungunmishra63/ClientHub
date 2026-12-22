# ClientHub — Customer Management Dashboard

ClientHub is a modern, responsive SaaS CRM dashboard built with **React.js**, **JavaScript**, **CSS**, **Chart.js**, and **Firebase** (Authentication & Cloud Firestore).

## Features

1. **Executive Dashboard**
   - Real-time KPIs for total customers, active leads, converted clients, and revenue.
   - Monthly sales & revenue trend chart and lead conversion breakdown.
   - Live activity feed and upcoming/overdue follow-up snapshot.

2. **Customer Management**
   - Full CRUD operations (Add, Edit, View Details, Delete) with form validation.
   - Store name, email, phone, company, location, category, revenue, and notes.
   - Search and filter by category and active/inactive status.

3. **Lead Management**
   - Track lead sources (Website, Referral, LinkedIn, Cold Outreach, Event) and priorities (High, Medium, Low).
   - Update lead statuses (`New`, `Contacted`, `Qualified`, `Converted`, `Lost`).
   - One-click **Convert to Customer** workflow.

4. **Visual Sales Pipeline**
   - Kanban-style board across all 5 deal stages with drag-and-drop and quick-move buttons.
   - Stage deal totals, active pipeline value, won deals value, and conversion progress bar.

5. **Follow-up Tracking**
   - Schedule calls, emails, meetings, and tasks with notes and due dates.
   - Filter by **Upcoming**, **Overdue**, **Completed**, and **All**, with one-click completion toggles.

6. **Customer Analytics**
   - Interactive Chart.js visualizations for monthly customer growth, lead conversion rate, revenue analytics, and category-wise customer distribution.

---

## Tech Stack

- **Frontend:** React 19, React Router DOM, Lucide Icons, Custom CSS Design System
- **Charts:** Chart.js + `react-chartjs-2`
- **Backend / Auth / DB:** Firebase Authentication & Cloud Firestore (with built-in local Demo Workspace fallback)

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Firebase (Optional for Demo Mode)

ClientHub works out of the box in **Demo Workspace Mode** using realistic sample data persisted in `localStorage`.

To connect your own Firebase project:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Authentication** (Email/Password provider).
3. Enable **Cloud Firestore** in test or production mode.
4. Copy `.env.example` to `.env` and add your Firebase Web App credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

5. Once signed in with Firebase, click **Load Sample Data** in the sidebar to populate Firestore with starter records.

### 3. Run Development Server

```bash
npm run dev
```

### 4. Build for Production

```bash
npm run build
```

---

## Project Structure

```
src/
├── components/
│   ├── common/       # Modal, ConfirmDialog, StatusBadge, EmptyState, Toast
│   └── layout/       # AppLayout, Sidebar, Topbar
├── context/          # AuthContext (Firebase + Demo), CrmContext (Firestore CRUD)
├── data/             # Realistic sample CRM data
├── firebase/         # Firebase initialization & configuration check
├── pages/            # Login, Dashboard, Customers, Leads, Pipeline, FollowUps, Analytics
├── styles/           # Global CSS design system
└── utils/            # Formatters and form validators
```
