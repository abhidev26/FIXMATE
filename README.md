# FIXMATE – Home Repair & Service Booking Platform

**Fix Your Home. Find Your Expert. Live Better.**

FIXMATE is a full-stack home repair and service booking platform designed to connect customers with trusted service professionals. Customers can discover services, book appointments, track repair requests, make payments, and review technicians through one platform.

The platform is being developed with the **MERN stack and modern web technologies**, with a focus on security, scalability, responsive UI/UX, and real-world business requirements.

---

## Project Overview

FIXMATE aims to simplify the process of finding and booking reliable home services.

Instead of searching for different technicians through multiple sources, customers can use FIXMATE to find professionals, schedule services, and manage their bookings in one place.

The platform is designed around three main user roles:

- **Customer:** Discover services, book technicians, track appointments, and manage payments.
- **Technician:** Manage professional profiles, availability, service requests, jobs, and earnings.
- **Administrator:** Manage users, technicians, services, bookings, payments, and platform operations.

> **Project status:** Under active development. Features and integrations will be implemented and tested phase by phase.

---

## Key Features

### 1. Customer Features
- Customer registration and secure login.
- Email and mobile OTP verification.
- Browse and search home repair services.
- View technician profiles and service information.
- Book services based on availability.
- Select preferred appointment dates and times.
- Track booking and service status.
- Cancel eligible bookings.
- View booking history.
- Submit ratings and reviews.
- Manage personal profile information.
- Receive booking and service notifications.

### 2. Technician Features
- Technician registration and login.
- Professional profile management.
- Service category selection.
- Skills and experience information.
- Availability management.
- Accept or manage assigned jobs.
- Update job progress and completion status.
- View customer booking details.
- Track completed jobs and earnings.

### 3. Admin Features
- Admin authentication and role-based access.
- Customer management.
- Technician management and verification.
- Service category management.
- Booking management.
- Payment monitoring.
- Review and feedback management.
- Platform analytics and reporting.
- Dashboard for operational insights.

### 4. Authentication & Security
- JWT-based authentication.
- Access and refresh token architecture.
- Secure password hashing.
- Email OTP verification.
- Mobile OTP integration.
- Forgot and reset password functionality.
- Role-based access control.
- Secure HTTP headers.
- API rate limiting.
- Input validation and error handling.

### 5. Advanced Platform Features
- Real-time notifications using Socket.IO.
- Online payment integration using Razorpay.
- Image and document uploads using Cloudinary.
- Booking status tracking.
- Responsive customer and technician dashboards.
- Search and filtering.
- Analytics and reporting.

*External integrations will require valid credentials and configuration before they can be used.*

---

## Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Framer Motion
- Lucide React
- Axios
- TanStack Query
- React Hook Form
- Zod
- Recharts

### Backend
- Node.js
- Express.js
- TypeScript
- REST API
- Socket.IO
- JSON Web Token (JWT)
- bcrypt
- Nodemailer
- Zod

### Database
- MongoDB
- Mongoose

### Third-Party Integrations
- Razorpay – Payment processing
- Cloudinary – Image storage
- Nodemailer – Email services
- SMS provider – Mobile OTP delivery
- Maps provider – Location and address features, if enabled

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Postman
- npm

---

## System Architecture

FIXMATE follows a modular full-stack architecture.

```text
FIXMATE/
│
├── apps/
│   ├── web/                  # React + TypeScript frontend
│   │   ├── public/
│   │   └── src/
│   │       ├── assets/
│   │       ├── components/
│   │       │   ├── ui/
│   │       │   ├── layout/
│   │       │   ├── common/
│   │       │   └── forms/
│   │       ├── pages/
│   │       │   ├── customer/
│   │       │   ├── technician/
│   │       │   └── admin/
│   │       ├── features/
│   │       │   ├── auth/
│   │       │   ├── services/
│   │       │   ├── bookings/
│   │       │   ├── technicians/
│   │       │   ├── payments/
│   │       │   ├── reviews/
│   │       │   └── notifications/
│   │       ├── hooks/
│   │       ├── context/
│   │       ├── services/
│   │       ├── routes/
│   │       ├── lib/
│   │       ├── types/
│   │       └── styles/
│   │
│   └── api/                  # Node.js + Express backend
│       ├── src/
│       │   ├── config/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── users/
│       │   │   ├── services/
│       │   │   ├── bookings/
│       │   │   ├── technicians/
│       │   │   ├── payments/
│       │   │   ├── reviews/
│       │   │   ├── notifications/
│       │   │   └── admin/
│       │   ├── middleware/
│       │   ├── utils/
│       │   ├── validators/
│       │   ├── types/
│       │   └── tests/
│       └── package.json
│
├── docs/                     # Project documentation
├── .gitignore
└── README.md
```

*The structure above represents the planned modular architecture and may evolve during development.*

---

## Installation & Setup

### Prerequisites

Install the following tools before starting:

- Node.js (a supported LTS version)
- npm
- MongoDB
- Git
- Visual Studio Code
- Postman (recommended for API testing)

### 1. Clone the Repository

```bash
git clone https://github.com/GROUPNAME/FIXMATE.git
cd FIXMATE
```

Replace `GROUPNAME` with your GitHub username or organization name.

### 2. Install Frontend Dependencies

```bash
cd apps/web
npm install
```

### 3. Install Backend Dependencies

```bash
cd ../api
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside `apps/api/`.

Example:

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/fixmate

JWT_ACCESS_SECRET=replace_with_a_secure_secret
JWT_REFRESH_SECRET=replace_with_another_secure_secret

CLIENT_URL=http://localhost:5173

SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

SMS_API_KEY=
```

Create a frontend environment file at `apps/web/.env` when frontend environment variables are required:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

**Security:** Never commit real passwords, API keys, JWT secrets, or payment credentials to GitHub. Use `.env.example` with empty or sample values for documentation.

### 5. Run the Application

Start the backend from `apps/api` using the development script configured in its `package.json`:

```bash
npm run dev
```

Start the frontend from `apps/web` in another terminal:

```bash
npm run dev
```

Open the local URL displayed by Vite in your terminal.

*The commands above assume the corresponding development scripts have been configured.*

---

## API Structure

The backend is planned around versioned REST APIs.

Base URL:

```text
/api/v1
```

| Module | Planned endpoint |
|---|---|
| Authentication | `/auth` |
| Users | `/users` |
| Services | `/services` |
| Technicians | `/technicians` |
| Bookings | `/bookings` |
| Payments | `/payments` |
| Reviews | `/reviews` |
| Notifications | `/notifications` |
| Admin | `/admin` |

Example planned routes:

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
POST   /api/v1/auth/verify-otp
POST   /api/v1/auth/forgot-password

GET    /api/v1/services
GET    /api/v1/technicians
POST   /api/v1/bookings
GET    /api/v1/bookings
POST   /api/v1/payments/create-order
POST   /api/v1/reviews
```

These are planned API routes, not a guarantee that every endpoint is implemented yet.

---

## UI/UX Design Goals

FIXMATE aims to provide a premium, modern and user-friendly interface.

- Light and dark theme support.
- Responsive desktop, tablet and mobile layouts.
- Modern service cards and technician profiles.
- Smooth page transitions and micro-interactions.
- Accessible forms and navigation.
- Clear booking progress and status indicators.
- Dashboard analytics and visual reports.
- Consistent typography, colors, and spacing.
- Loading, empty, success, and error states.

### Theme Palette

| Purpose | Dark Theme | Light Theme |
|---|---|---|
| Background | `#0B1020` | `#F8FAFC` |
| Surface | `#151E32` | `#FFFFFF` |
| Primary | `#6366F1` | `#4F46E5` |
| Secondary | `#818CF8` | `#6366F1` |
| Accent | `#22D3EE` | `#06B6D4` |
| Text | `#F8FAFC` | `#111827` |
| Muted | `#94A3B8` | `#64748B` |

---

## Development Roadmap

| Phase | Development milestone | Status |
|---|---|---|
| 01 | Environment and project foundation | In progress |
| 02 | Frontend and backend setup | Planned |
| 03 | Workspace and server configuration | Planned |
| 04 | UI design system and theme engine | Planned |
| 05 | Landing page and public pages | Planned |
| 06 | Authentication and OTP verification | Planned |
| 07 | Customer marketplace | Planned |
| 08 | Booking management | Planned |
| 09 | Technician dashboard | Planned |
| 10 | Admin dashboard | Planned |
| 11 | Real-time notifications | Planned |
| 12 | Payments, reviews and invoices | Planned |
| 13 | Testing, security and deployment | Planned |

---

## Git Workflow

The project uses milestone-based commits to keep development organized.

Example:

```bash
git add .
git commit -m "chore: initialize FixMate project structure"
```

Push changes to GitHub:

```bash
git push origin main
```

Use meaningful commit messages for each completed milestone.

---

## Future Enhancements

- AI-powered service recommendations.
- Intelligent technician assignment.
- Estimated repair cost assistance.
- Smart scheduling and availability matching.
- Predictive maintenance reminders.
- Advanced business analytics.
- Multi-city and multi-language support.
- Customer support chatbot.
- Technician performance insights.

These enhancements are planned ideas and are not currently claimed as implemented.

---

## Project Goals

The main goals of FIXMATE are to:

1. Solve a practical home-service discovery and booking problem.
2. Build a complete full-stack application.
3. Apply secure authentication and authorization.
4. Develop reusable and maintainable code.
5. Integrate real-world APIs and services.
6. Create a premium responsive user experience.
7. Demonstrate production-oriented development practices.
8. Build a portfolio project that showcases frontend, backend, database, API, and deployment skills.

---

## Author

**Abhishek**  
BCA Graduate | Aspiring Full-Stack Developer

- GitHub: https://github.com/abhidev26
- Portfolio: https://abhidev26.vercel.app/
- LinkedIn: https://www.linkedin.com/in/abhishek-webdev2611/

---

## License

This project is currently developed for learning, portfolio development, and demonstration purposes.

A formal open-source license can be added before public distribution.

---

**FIXMATE – Fix Your Home. Find Your Expert. Live Better.**