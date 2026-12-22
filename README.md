<!--
  ClientHub README
  Product documentation for the React + Firebase CRM dashboard.
-->

<div align="center">

  <img src="https://raw.githubusercontent.com/gungunmishra63/ClientHub/main/docs/images/clienthub-banner.svg" alt="ClientHub — Customer Management Dashboard" width="100%" />

  <p><strong>A focused workspace for managing customers, nurturing leads, tracking deals, and staying on top of follow-ups.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=20232A" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-powered-646CFF?logo=vite&logoColor=white" alt="Vite" />
    <img src="https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=20232A" alt="Firebase" />
    <img src="https://img.shields.io/badge/Charts-Chart.js-FF6384?logo=chartdotjs&logoColor=white" alt="Chart.js" />
    <img src="https://img.shields.io/badge/Responsive-dashboard-0F766E" alt="Responsive dashboard" />
  </p>

  <p>
    <a href="#-overview">Overview</a> ·
    <a href="#-features">Features</a> ·
    <a href="#-tech-stack">Tech Stack</a> ·
    <a href="#-getting-started">Getting Started</a> ·
    <a href="#-project-structure">Project Structure</a>
  </p>

</div>

---

## ✨ Overview

**ClientHub** is a modern, responsive SaaS-style Customer Relationship Management (CRM) dashboard built with React. It brings everyday customer operations into one workspace: review business metrics, manage customer records, move leads through a sales pipeline, schedule follow-ups, and explore customer analytics.

The application supports two data modes:

- **Demo Workspace:** Starts with realistic sample records and persists workspace changes in browser `localStorage`.
- **Firebase Workspace:** Uses Firebase Authentication and Cloud Firestore when a Firebase project is configured.

This makes it possible to explore the dashboard without first connecting a Firebase project, while keeping a path open for a cloud-backed workspace.

## 🚀 Features

### 1. Executive Dashboard
- KPI cards for total customers, active leads, converted clients, and revenue.
- Monthly sales and revenue trends.
- Lead conversion breakdown.
- Activity feed and a snapshot of upcoming or overdue follow-ups.

### 2. Customer Management
- Create, view, edit, and delete customer records.
- Validated customer forms.
- Track name, email, phone, company, location, category, revenue, and notes.
- Search customers and filter by category or active/inactive status.

### 3. Lead Management
- Capture lead sources: Website, Referral, LinkedIn, Cold Outreach, and Event.
- Set High, Medium, or Low priority.
- Track lead stages: `New`, `Contacted`, `Qualified`, `Converted`, and `Lost`.
- Convert a qualified lead into a customer through the Convert to Customer workflow.

### 4. Visual Sales Pipeline
- Kanban-style pipeline covering five deal stages.
- Drag-and-drop movement and quick-move actions.
- Stage-wise deal totals and active pipeline value.
- Won-deal value and conversion progress.

### 5. Follow-up Tracking
- Schedule calls, emails, meetings, and tasks with notes and due dates.
- Filter follow-ups by Upcoming, Overdue, Completed, or All.
- Mark follow-ups complete with a one-click action.

### 6. Customer Analytics
- Interactive charts built with Chart.js.
- Monthly customer growth.
- Lead conversion rate.
- Revenue analytics.
- Customer distribution by category.

## 🧭 Product Workflow

The main CRM workflow connects lead tracking with customer management and ongoing relationship tasks:

<div align="center">
  <img src="https://raw.githubusercontent.com/gungunmishra63/ClientHub/main/docs/images/clienthub-workflow.svg" alt="ClientHub CRM workflow: leads, pipeline, customer conversion, follow-ups, and analytics" width="100%" />
</div>

## 🧰 Tech Stack

| Area | Technologies |
|---|---|
| UI | React 19, JavaScript, React Router DOM |
| Build tooling | Vite |
| Styling | CSS, custom design system |
| Icons | Lucide React |
| Data visualization | Chart.js, react-chartjs-2 |
| Authentication | Firebase Authentication |
| Cloud data | Cloud Firestore |
| Demo persistence | Browser localStorage |

## 🏁 Getting Started

### Prerequisites

- Node.js and npm installed.
- A Firebase project is optional when using Demo Workspace mode.

### 1. Clone the repository

```bash
git clone https://github.com/gungunmishra63/ClientHub.git
cd ClientHub
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start in Demo Workspace mode

The project can be explored with its built-in Demo Workspace and sample data. Run:

```bash
npm run dev
```

Open the local URL printed by Vite in your terminal.

### 4. Configure Firebase (optional)

To use Firebase Authentication and Cloud Firestore:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Add a Firebase Web App to the project.
3. Enable the **Email/Password** sign-in provider in Authentication.
4. Create a Cloud Firestore database and configure its security rules for your app.
5. Copy `.env.example` to `.env` in the project root.
6. Add the Firebase Web App configuration values:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Restart the Vite development server after changing environment variables. Once signed in through Firebase, use **Load Sample Data** in the sidebar to add starter records to Firestore.

> **Security note:** Do not commit your real `.env` file or expose private service-account credentials in frontend code. Configure Firestore security rules before using real customer data; test mode is not suitable for production.

### 5. Create a production build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 📁 Project Structure

```text
ClientHub/
├── public/
├── src/
│   ├── components/
│   │   ├── common/        # Modal, ConfirmDialog, StatusBadge, EmptyState, Toast
│   │   └── layout/        # AppLayout, Sidebar, Topbar
│   ├── context/           # AuthContext and CrmContext
│   ├── data/              # Sample CRM data
│   ├── firebase/          # Firebase initialization and config checks
│   ├── pages/             # Login, Dashboard, Customers, Leads, Pipeline,
│   │                      # FollowUps, and Analytics
│   ├── styles/            # Page and component styles
│   ├── utils/             # Formatters and form validators
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## 🧪 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the app for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## 🔐 Data & Configuration Notes

- Demo Workspace data is stored in the current browser's `localStorage`; it is not shared across browsers or devices.
- Firebase mode requires valid project configuration and appropriate Firestore security rules.
- The sample-data workflow is intended for getting started and demonstrating the CRM experience. Review the data and access rules before using the application with real customer information.

## 💡 Why ClientHub?

ClientHub demonstrates how a modern React application can bring together CRUD workflows, authentication, cloud data, interactive data visualization, and responsive dashboard design in one product-oriented interface.

---

<div align="center">

  **ClientHub — Keep every customer relationship moving.**

  <sub>Built with React, Firebase, and Chart.js.</sub>

</div>
