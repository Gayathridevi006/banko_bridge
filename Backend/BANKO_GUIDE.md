# 🏦 Banko – Complete Project Guide

## Project Structure

```
banko/
├── backend/                  ← FastAPI Python backend
│   ├── main.py               ← App entry point + CORS setup
│   ├── database.py           ← SQLAlchemy models + DB config
│   ├── auth_utils.py         ← JWT auth + password hashing
│   ├── schemas.py            ← Pydantic request/response models
│   ├── requirements.txt      ← Python dependencies
│   └── routers/
│       ├── auth.py           ← /api/auth/* (signup, login)
│       ├── users.py          ← /api/users/* (profile, apply)
│       ├── banks.py          ← /api/banks/* (bank profile, loan products)
│       ├── loans.py          ← /api/loans/* (search, filter, EMI, portals)
│       └── contact.py        ← /api/contact/* (inquiries)
│
└── frontend/
    └── banko-frontend.html   ← Complete React UI (single file)
```

---

## Backend Setup

```bash
cd backend
pip install -r requirements.txt
python main.py
# API runs at: http://localhost:8000
# Swagger docs: http://localhost:8000/docs
```

---

## API Endpoints

### Auth
| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| POST   | /api/auth/signup/user     | Register as loan seeker  |
| POST   | /api/auth/signup/bank     | Register as bank/NBFC    |
| POST   | /api/auth/login           | Login (returns JWT)      |
| POST   | /api/auth/logout          | Logout                   |

### Users (Loan Seekers)
| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/users/me             | Get my profile           |
| PUT    | /api/users/me             | Update my profile        |
| DELETE | /api/users/me             | Deactivate account       |
| POST   | /api/users/apply          | Apply for a loan         |
| GET    | /api/users/my-applications| List my applications     |

### Banks
| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| GET    | /api/banks/                 | List all banks           |
| GET    | /api/banks/{id}             | Get bank details         |
| GET    | /api/banks/me/profile       | Get my bank profile      |
| PUT    | /api/banks/me/profile       | Update bank profile      |
| POST   | /api/banks/me/loans         | Add loan product         |
| GET    | /api/banks/me/loans         | List my loan products    |
| PUT    | /api/banks/me/loans/{id}    | Update loan product      |
| DELETE | /api/banks/me/loans/{id}    | Deactivate loan product  |

### Loans (Public)
| Method | Endpoint                       | Description              |
|--------|--------------------------------|--------------------------|
| GET    | /api/loans/                    | List & filter loans      |
| GET    | /api/loans/{id}                | Loan product details     |
| GET    | /api/loans/compare/list?ids=   | Compare multiple loans   |
| POST   | /api/loans/emi-calculator      | Calculate EMI            |
| GET    | /api/loans/portals/list        | List bank portal links   |
| GET    | /api/loans/portals/{code}/info | Scrape bank portal info  |

#### Filter Parameters (GET /api/loans/)
- `loan_type` — home | personal | car | education | business | gold
- `min_amount` — minimum loan amount needed
- `max_interest_rate` — filter by max rate
- `tenure_months` — required tenure
- `credit_score` — user's credit score
- `employment_type` — salaried | self-employed
- `sort_by` — min_interest_rate | max_amount

### Contact
| Method | Endpoint                        | Description             |
|--------|---------------------------------|-------------------------|
| POST   | /api/contact/                   | Send inquiry (public)   |
| POST   | /api/contact/authenticated      | Send inquiry (logged in)|
| GET    | /api/contact/my-inquiries       | My sent inquiries       |
| GET    | /api/contact/bank-inquiries     | Bank: received queries  |
| PUT    | /api/contact/{id}/status        | Bank: update status     |

---

## Frontend Pages

| Page         | Route/State   | Description                                      |
|--------------|---------------|--------------------------------------------------|
| Home         | `home`        | Hero, quick search, features, CTA                |
| Compare Loans| `compare`     | Filter sidebar + loan cards + compare table      |
| EMI Calculator| `emi`        | Interactive slider-based EMI calculator          |
| Bank Portals | `portals`     | Official bank website links (scraped)            |
| Contact      | `contact`     | Contact form (to Banko or specific bank)         |
| Dashboard    | `dashboard`   | Bank: manage products, applications, inquiries   |
|              |               | User: track applications, saved loans            |

---

## Auth Flow

**Loan Seeker Signup (2 Steps):**
1. Choose role + Email + Password
2. Personal info (name, phone, income, employment, city)

**Bank Signup (3 Steps):**
1. Choose role + Email + Password
2. Contact person details
3. Bank details (name, code, type, website, HQ)

**JWT Token:** Sent in `Authorization: Bearer <token>` header for protected routes.

---

## Scraping Feature

The `/api/loans/portals/{bank_code}/info` endpoint:
1. Accepts bank codes: `sbi`, `hdfc`, `icici`, `axis`, `kotak`, `pnb`, `bob`
2. Fetches the bank's official homepage using `httpx`
3. Parses title and meta description with `BeautifulSoup4`
4. Returns portal URL, loans page URL, contact page URL + scraped metadata

---

## Frontend → Backend Integration

Replace mock data in `banko-frontend.html` with real API calls:

```javascript
// Example: fetch loans
const API = 'http://localhost:8000/api';

const loans = await fetch(`${API}/loans/?loan_type=home&sort_by=min_interest_rate`)
  .then(r => r.json());

// Example: login
const { access_token, role } = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  body: `username=${email}&password=${password}`
}).then(r => r.json());

// Example: apply for loan (authenticated)
await fetch(`${API}/users/apply`, {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${access_token}`
  },
  body: JSON.stringify({ loan_product_id: 1, requested_amount: 3500000, requested_tenure_months: 240 })
});
```

---

## Production Checklist

- [ ] Change `SECRET_KEY` in `auth_utils.py` to a secure random value
- [ ] Switch SQLite to PostgreSQL: change `SQLALCHEMY_DATABASE_URL`
- [ ] Add email verification flow (SMTP / SendGrid)
- [ ] Add rate limiting (slowapi)
- [ ] Set up HTTPS (nginx + Let's Encrypt)
- [ ] Deploy backend: Railway, Render, or AWS EC2
- [ ] Deploy frontend: Vercel, Netlify, or S3 + CloudFront
- [ ] Add Razorpay for premium features

---

*Built for Banko – India's Loan Comparison Platform*
