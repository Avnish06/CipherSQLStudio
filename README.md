# CipherSQLStudio

- **Real-time Execution**: Immediate feedback with formatted results and error reporting.
- **Monaco Editor**: Professional-grade SQL editing experience with syntax highlighting.
- **Mobile-First Design**: Fully responsive layout built with Vanilla SCSS and BEM conventions.

## 🛠️ Technology Stack

- **Frontend**: React.js, Vite, Monaco Editor, Lucide Icons
- **Styling**: Vanilla SCSS (Variables, Mixins, Nesting, Flexbox)
- **Backend**: Node.js, Express.js
- **Databases**: 
  - **MongoDB Atlas**: Stores assignments and user progress.
  - **PostgreSQL**: Handles the SQL execution sandbox.
- **LLM**: Google Gemini API

## 📦 Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running
- MongoDB Atlas account (or local MongoDB)

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ciphersqlstudio
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your credentials
node seed.js # Seed initial assignments
npm start
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

1. User writes a query in the Monaco Editor.
2. React sends the query along with a session ID to the Express backend.
3. Backend sets up a unique PostgreSQL schema for the session.
4. User's query is executed within that isolated schema.
5. Results are validated against the "expected output" in MongoDB.
6. JSON response is returned and rendered as a table in the UI.

## 📝 Design Decisions

- **Vanilla SCSS Over Tailwind**: Chosen to demonstrate fundamental understanding of CSS architecture, responsiveness, and BEM naming conventions.
- **Schema-Based Sandboxing**: Offers better isolation than simple transactions, allowing for complex multi-query assignments.
- **Prompt Engineering**: The LLM system prompt is strictly tuned to provide *hints* rather than full SELECT statements.

---
Built with ❤️ for the CipherSQLStudio Assignment.
