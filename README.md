# SmartPark Car Repair Payment Management System (CRPMS)

This project follows the assessment instructions from the provided pages. It contains:

- `backend-project`: Node.js, Express, MySQL, encrypted login, CRUD endpoints, bill generation, and daily reports.
- `frontend-project`: React.js frontend with Tailwind CSS, Axios integration, login/register, Car, Services, ServiceRecord, Payment, Reports, and Logout pages.

## ERD

```mermaid
erDiagram
  SERVICES ||--o{ SERVICE_RECORD : "is offered in"
  CAR ||--o{ SERVICE_RECORD : "receives"
  SERVICE_RECORD ||--o| PAYMENT : "is paid by"

  SERVICES {
    string ServiceCode PK
    string ServiceName
    number ServicePrice
  }

  CAR {
    string PlateNumber PK
    string Type
    string Model
    number ManufacturingYear
    string DriverPhone
    string MechanicName
  }

  SERVICE_RECORD {
    string RecordNumber PK
    string PlateNumber FK
    date ServiceDate
    string ServiceCode FK
  }

  PAYMENT {
    string PaymentNumber PK
    string RecordNumber FK
    number AmountPaid
    date PaymentDate
  }
```

## Required Service Prices

| Service | Price |
|---|---:|
| Engine repair | 150,000 Rwf |
| Transmission repair | 80,000 Rwf |
| Oil Change | 60,000 Rwf |
| Chain replacement | 40,000 Rwf |
| Disc replacement | 400,000 Rwf |
| Wheel alignment | 5,000 Rwf |

## Setup

1. Start MySQL locally.
2. Copy `backend-project/.env.example` to `backend-project/.env`.
3. Edit the MySQL settings in `.env` if your MySQL user/password are different:

```text
DB_HOST=127.0.0.1
DB_USER=root
DB_PASSWORD=
DB_NAME=CRPMS
```

4. Install backend packages and seed default data:

```bash
cd backend-project
npm install
npm run seed
npm run dev
```

Default account:

```text
Username: admin
Password: Admin@123
```

5. Install and run the frontend:

```bash
cd frontend-project
npm install
npm run dev
```

6. Open the frontend URL printed by Vite, usually `http://localhost:5173`.

## Main Rules Covered

- Insert is available on Car, Services, ServiceRecord, and Payment forms.
- ServiceRecord supports retrieve, update, and delete operations.
- Passwords are validated for strength and encrypted with bcrypt.
- The frontend communicates with the backend using Axios.
- The Payment page generates a printable bill showing the receiver of payment.
- The Reports page generates a daily report with offered services and amount paid for each car.

## MySQL Schema

The full MySQL schema is provided in:

```text
backend-project/database-schema.sql
```
