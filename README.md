# 🍽️ Weekly Menu Planner

A Progressive Web App (PWA) for planning weekly dinner menus based on protein ingredients, with recipes limited to 30-45 minutes preparation time using ingredients available in Danish grocery stores.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18-blue)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18-green)](https://nodejs.org/)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Documentation](#-documentation)
- [Quick Start](#-quick-start)
- [Project Structure](#-project-structure)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### Core Features
- 🔍 **Smart Recipe Search** - Search recipes by protein type (chicken, beef, pork, fish, vegetables)
- ⏱️ **Time-Filtered Results** - Only recipes that take 30-45 minutes to prepare
- 🇩🇰 **Danish Ingredient Validation** - Ensures ingredients are available in Danish grocery stores
- 📅 **Weekly Menu Planning** - Plan your entire week's dinners in one place
- 🛒 **Auto-Generated Shopping Lists** - Automatically create shopping lists from your weekly menu
- ⭐ **Recipe Ratings & Reviews** - Rate and review recipes you've tried
- 💾 **Save Favorites** - Build your personal recipe collection

### Progressive Web App Features
- 📱 **Mobile & Desktop** - Works seamlessly on all devices
- 🔌 **Offline Support** - Access saved recipes and menus without internet
- 🏠 **Installable** - Add to home screen on iOS and Android
- 🔔 **Push Notifications** - Get reminders for meal prep (optional)
- ⚡ **Fast & Responsive** - Optimized performance with caching

### User Experience
- 🎨 **Clean, Modern UI** - Intuitive interface with Material Design
- 🌐 **Multi-language** - Danish and English support
- ♿ **Accessible** - WCAG 2.1 AA compliant
- 🔐 **Secure** - JWT authentication with encrypted passwords
- 📊 **Personalized** - Recommendations based on your preferences

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **State Management**: Redux Toolkit
- **UI Library**: Material-UI (MUI)
- **Routing**: React Router v6
- **PWA**: Workbox
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Language**: TypeScript
- **Authentication**: JWT + Refresh Tokens
- **Validation**: Zod

### Database & Caching
- **Database**: PostgreSQL 15+
- **Cache**: Redis 7+
- **ORM**: Native SQL with pg library

### External Services
- **Recipe APIs**: Spoonacular, Edamam, TheMealDB
- **Image Storage**: Cloudinary (optional)
- **Email**: SendGrid (optional)

### DevOps
- **Version Control**: Git + GitHub
- **CI/CD**: GitHub Actions
- **Hosting**: Vercel (frontend), Railway (backend)
- **Monitoring**: Sentry
- **Analytics**: Google Analytics

---

## 📚 Documentation

Comprehensive documentation is available in the following files:

| Document | Description |
|----------|-------------|
| [**ARCHITECTURE.md**](./ARCHITECTURE.md) | Complete system architecture, database schema, API design |
| [**UI_WIREFRAMES.md**](./UI_WIREFRAMES.md) | Detailed UI wireframes and design specifications |
| [**IMPLEMENTATION_ROADMAP.md**](./IMPLEMENTATION_ROADMAP.md) | Step-by-step development roadmap (13 weeks) |
| [**RECIPE_API_INTEGRATION.md**](./RECIPE_API_INTEGRATION.md) | Recipe API integration guide and best practices |
| [**PROJECT_SETUP_GUIDE.md**](./PROJECT_SETUP_GUIDE.md) | Complete setup instructions for development |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Git

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd weekly-menu-planner

# Install backend dependencies
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration

# Install frontend dependencies
cd ../frontend
npm install
cp .env.example .env
# Edit .env with your configuration

# Set up database
psql postgres
CREATE DATABASE menu_planner;
\q
psql -U your_user -d menu_planner -f backend/migrations/001_create_tables.sql

# Start Redis
redis-server

# Start backend (in one terminal)
cd backend
npm run dev

# Start frontend (in another terminal)
cd frontend
npm run dev
```

Visit http://localhost:5173 to see the app!

For detailed setup instructions, see [**PROJECT_SETUP_GUIDE.md**](./PROJECT_SETUP_GUIDE.md).

---

## 📁 Project Structure

```
weekly-menu-planner/
├── frontend/                 # React PWA application
│   ├── public/              # Static assets
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom hooks
│   │   ├── services/        # API services
│   │   ├── store/           # Redux store
│   │   └── types/           # TypeScript types
│   └── package.json
├── backend/                  # Node.js API server
│   ├── src/
│   │   ├── controllers/     # Route controllers
│   │   ├── services/        # Business logic
│   │   ├── models/          # Database models
│   │   ├── middleware/      # Express middleware
│   │   ├── routes/          # API routes
│   │   └── utils/           # Utilities
│   ├── migrations/          # Database migrations
│   └── package.json
├── docs/                     # Documentation
│   ├── ARCHITECTURE.md
│   ├── UI_WIREFRAMES.md
│   ├── IMPLEMENTATION_ROADMAP.md
│   ├── RECIPE_API_INTEGRATION.md
│   └── PROJECT_SETUP_GUIDE.md
└── README.md                # This file
```

---

## 💻 Development

### Backend Development

```bash
cd backend

# Start development server with hot reload
npm run dev

# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Format code
npm run format

# Build for production
npm run build

# Start production server
npm start
```

### Frontend Development

```bash
cd frontend

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint
```

### Database Management

```bash
# Connect to database
psql -U menu_user -d menu_planner

# Run migrations
psql -U menu_user -d menu_planner -f migrations/001_create_tables.sql

# Backup database
pg_dump menu_planner > backup.sql

# Restore database
psql -U menu_user -d menu_planner < backup.sql
```

### API Testing

Use Thunder Client (VS Code), Postman, or curl:

```bash
# Health check
curl http://localhost:3001/health

# API status
curl http://localhost:3001/api/v1/status

# Search recipes (requires authentication)
curl -H "Authorization: Bearer YOUR_TOKEN" \
  "http://localhost:3001/api/v1/recipes/search?protein=chicken&maxTime=45"
```

---

## 🧪 Testing

### Backend Tests

```bash
cd backend
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # Coverage report
```

### Frontend Tests

```bash
cd frontend
npm test                    # Run all tests
npm run test:watch         # Watch mode
npm run test:coverage      # Coverage report
```

### E2E Tests

```bash
# Install Playwright
npm install -D @playwright/test

# Run E2E tests
npx playwright test

# Run with UI
npx playwright test --ui
```

---

## 🚢 Deployment

### Frontend Deployment (Vercel)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
cd frontend
vercel

# Production deployment
vercel --prod
```

### Backend Deployment (Railway)

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
cd backend
railway up
```

### Environment Variables

Ensure all environment variables are set in your hosting platform:

**Backend:**
- `DATABASE_URL`
- `REDIS_URL`
- `JWT_SECRET`
- `SPOONACULAR_API_KEY`
- `CORS_ORIGIN`

**Frontend:**
- `VITE_API_URL`

For detailed deployment instructions, see [**IMPLEMENTATION_ROADMAP.md**](./IMPLEMENTATION_ROADMAP.md#deployment-strategy).

---

## 🎯 Roadmap

### Phase 1: MVP (Weeks 1-12) ✅
- [x] Project setup and architecture
- [x] Authentication system
- [x] Recipe search and filtering
- [x] Weekly menu planning
- [x] Shopping list generation
- [x] PWA features
- [x] Testing and deployment

### Phase 2: Enhancements (Months 2-3)
- [ ] Meal prep instructions
- [ ] Nutritional tracking
- [ ] Recipe scaling
- [ ] Family sharing
- [ ] Recipe collections

### Phase 3: Advanced Features (Months 4-6)
- [ ] AI-powered recommendations
- [ ] Voice input
- [ ] Grocery delivery integration
- [ ] Recipe video tutorials
- [ ] Social features

See [**IMPLEMENTATION_ROADMAP.md**](./IMPLEMENTATION_ROADMAP.md) for detailed timeline.

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow TypeScript best practices
- Write tests for new features
- Update documentation
- Follow the existing code style
- Keep commits atomic and well-described

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **Your Name** - *Initial work* - [GitHub Profile](https://github.com/yourusername)

---

## 🙏 Acknowledgments

- Recipe data provided by [Spoonacular](https://spoonacular.com/)
- Icons from [Material-UI](https://mui.com/)
- Inspiration from various meal planning apps
- Danish grocery data from local supermarket chains

---

## 📞 Support

- 📧 Email: support@menuplanner.com
- 💬 Discord: [Join our community](https://discord.gg/menuplanner)
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/weekly-menu-planner/issues)
- 📖 Documentation: [Full Docs](./docs/)

---

## 🌟 Star History

If you find this project useful, please consider giving it a star! ⭐

---

## 📊 Project Status

- **Status**: 🟢 Active Development
- **Version**: 1.0.0-beta
- **Last Updated**: February 2026
- **Maintainers**: 1
- **Contributors**: Welcome!

---

## 🔗 Useful Links

- [Live Demo](https://menuplanner.vercel.app) (Coming soon)
- [API Documentation](https://api.menuplanner.com/docs) (Coming soon)
- [User Guide](./docs/USER_GUIDE.md) (Coming soon)
- [FAQ](./docs/FAQ.md) (Coming soon)

---

**Made with ❤️ for home cooks who want to simplify meal planning**

*Happy cooking! 🍳*