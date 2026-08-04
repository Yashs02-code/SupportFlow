# SupportFlow CRM - Customer Support Ticketing System

SupportFlow CRM is a full-stack customer support management platform built as a hiring assignment for Datastraw Technologies. The application organizes customer profiles, support tickets, internal note timelines, and KPIs within a unified, responsive interface designed with a premium dark-theme Vanilla CSS framework.

---

## 🚀 Key Features

1. **Dashboard KPI Metrics**: Real-time summary panels displaying Total Tickets, Open, In Progress, and Closed counts.
2. **Instant Search-as-you-type**: Live filtering of the ticket registry across Name, ID, Email, and descriptions.
3. **Status Filter**: Categorized filter tabs (All, Open, In Progress, Closed) that work in tandem with the search bar.
4. **Interactive Creation Form**: Client-validated ticket entry supporting email formats, auto-generating ticket IDs (`TKT-1001`), and timestamps.
5. **Timeline & Internal Notes**: Split-pane detailed ticket views allowing agents to switch ticket status and append internal notes, persisting a historical activity timeline.

---

## 🛠️ Tech Stack & Architecture

- **Backend**: Node.js & Express API server.
- **Database**: MongoDB (local or Atlas) via Mongoose ODM. Auto-seeds mock data on first startup when the collection is empty.
- **Frontend**: React.js with Vite builder. Styled entirely using custom **Vanilla CSS** featuring glassmorphic cards, harmonized HSL variables, and smooth transition animations.
- **Icons**: Lucide React for UI descriptors.
- **Serving Strategy**: During development, Vite proxies API requests to the Express server. For production, the React app compiles down to static HTML/CSS/JS, which is served directly by Express, allowing the entire application to be hosted as a single Node.js service (ideal for Railway, Render, or Heroku).

---

## 📁 Repository Structure

```text
SupportFlow/
├── backend/
│   ├── db.js             # SQLite database connection & schema setup
│   ├── server.js         # Express app and REST API routes
│   ├── package.json      # Backend configuration & dependencies
│   └── database.sqlite   # Local SQLite database (created on startup)
├── frontend/
│   ├── src/
│   │   ├── components/   # React components (Dashboard, CreateTicket, TicketDetail, Sidebar)
│   │   ├── api.js        # Backend fetch wrapper functions
│   │   ├── index.css     # Premium Vanilla CSS design system
│   │   ├── main.jsx      # React entry renderer
│   │   └── App.jsx       # Root router and state management
│   ├── index.html        # App HTML template
│   ├── vite.config.js    # Vite dev server configuration (proxies /api to 5000)
│   └── package.json      # Frontend React dependencies
├── .gitignore            # Git exclusion rules
├── .env.example          # Environmental template
├── package.json          # Root workspace shortcut scripts
└── README.md             # Documentation (this file)
```

---

## 💻 Local Setup & Installation

Follow these steps to run the application locally on your computer.

### Prerequisites
- Node.js installed (v18 or higher recommended)
- NPM (comes bundled with Node.js)

### Step 1: Clone and install dependencies
Use the root npm script helper to install all backend and frontend dependencies:
```bash
npm run setup
```

### Step 2: Build the frontend
Compile the React frontend into static assets:
```bash
npm run build
```

### Step 3: Run the application
Start the Express server which hosts both the API and the compiled frontend:
```bash
npm start
```
Open your browser and navigate to **`http://localhost:5000`**. The database will automatically seed with mock tickets on your first run.

### Running in Development Mode
To work on the code, you can run both services side-by-side with hot-reloading:
1. Start the API backend (reloads on file changes):
   ```bash
   npm run dev:backend
   ```
2. Start the Vite React developer server:
   ```bash
   npm run dev:frontend
   ```
   Open **`http://localhost:5173`** (Vite will proxy API requests to backend on port 5000).

---

## 📡 API Endpoints (Simple REST)

| Method | Endpoint | Description | Payload |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/tickets` | Creates a new ticket | `{ customerName, customerEmail, subject, description }` |
| **GET** | `/api/tickets` | Lists tickets (supports filters) | Query params: `?status=Open&search=query` |
| **GET** | `/api/tickets/:ticketId` | Gets details & note logs | None (returns ticket info + notes array) |
| **PUT** | `/api/tickets/:ticketId` | Updates status or appends notes | `{ status, note }` |
| **GET** | `/api/tickets/metrics` | Gets stats count for KPI cards | None |

---

## 🎨 Design System Details

We chose to build a custom styling library using **Vanilla CSS** (`frontend/src/index.css`) rather than Tailwind CSS to deliver a premium, handcrafted layout. Highlights include:
- **HSL Color Palette**: Slate/obsidian background variables, with neon-cyan (Open), warm amber (In Progress), and emerald (Closed) indicators.
- **Glassmorphic Elements**: Cards styled with `backdrop-filter: blur(12px)` and transparent borders to blend into background radial gradient grids.
- **Fluid Micro-Animations**: Interactivity hover states for rows, button scaling transitions, and fading alert toast popups.
- **Responsive Layout**: Adapts gracefully from wide desktop monitors to tablets and mobile displays using custom grid systems and flexboxes.
