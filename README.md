# VECTOR – Enterprise Project Intelligence Platform

**An integrated project portfolio management and decision-support platform.**

VECTOR is a React-based enterprise project intelligence application designed to bring project portfolio visibility, risk monitoring, scenario planning, resource allocation, governance and executive reporting into one centralized workspace.

## Key Features

- **Executive Overview:** Portfolio KPIs, project status and performance insights.
- **Portfolio Universe:** Visualize and manage multiple projects.
- **Risk Intelligence:** Track project risks, severity and mitigation status.
- **Scenario Lab:** Explore budget, timeline and resource availability scenarios.
- **Resource Planning:** Manage team members, workload and resource allocation.
- **Governance:** Organize project requirements and governance activities.
- **AI Decision Studio:** Generate rule-based strategic insights and decision briefs.
- **Executive Reports:** Review portfolio summaries and export PDF reports.

## Technology Stack

- React.js
- JavaScript
- Vite
- CSS
- Lucide React
- Recharts
- jsPDF
- jsPDF-AutoTable
- Browser LocalStorage

## Getting Started

Clone the repository:

```bash
git clone https://github.com/sakshiambulge12-bot/Vector.git
```

Navigate into the project:

```bash
cd Vector
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal.

## Project Architecture

```text
Vector/
├── src/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── main.jsx
│   ├── AIDecisionStudio.jsx
│   ├── ExecutiveReports.jsx
│   ├── Governance.jsx
│   ├── ResourcePlanning.jsx
│   └── ScenarioLab.jsx
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Important Note

This is a frontend portfolio project. Application data is stored locally in the browser using LocalStorage. Strategic insights are currently rule-based demonstrations rather than predictions from a connected AI model.

## Future Enhancements

- Backend integration using Python and FastAPI.
- PostgreSQL database integration.
- Authentication and role-based access.
- Jira and Confluence integrations.
- Advanced AI-powered portfolio analysis.

## Author

**Sakshi Ambulge**

GitHub: [sakshiambulge12-bot](https://github.com/sakshiambulge12-bot)
