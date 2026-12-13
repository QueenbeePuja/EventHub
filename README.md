# Event Ticket Booking System (EventHub)

A full-stack web application where users browse upcoming events, book tickets and manage their bookings, and admins create and manage events. It was built for the Incubyte TDD kata, with the backend developed test-first (red, green, refactor).

## Features

**Users**

- Register and log in (JWT authentication)
- Browse upcoming events, search by name, venue, category, price range and date range
- Book several tickets for an event, with the total shown before confirming
- "My Bookings" page with a cancel button for bookings that can still be cancelled

**Admins**

- Create, edit and delete events
- Add seats to an event
- Admin-only access is enforced by the API, not just hidden in the UI

## Tech stack

| Layer          | Technology                                                 |
| -------------- | ---------------------------------------------------------- |
| Backend        | Python 3.12, FastAPI, SQLAlchemy 2, Pydantic 2             |
| Database       | SQLite (a file, `backend/app.db`)                          |
| Authentication | JWT (python-jose), bcrypt password hashing                 |
| Backend tests  | pytest, pytest-cov, FastAPI TestClient                     |
| Frontend       | React (Vite), Tailwind CSS, React Router, plain JavaScript |

## Screenshots

| Login                                | Register                                   |
| ------------------------------------ | ------------------------------------------ |
| ![Login](docs/screenshots/login.JPG) | ![Register](docs/screenshots/register.JPG) |

| Events dashboard                        | Events: search and filters                                |
| --------------------------------------- | --------------------------------------------------------- |
| ![Events](docs/screenshots/Events1.JPG) | ![Colour-coded event cards](docs/screenshots/Events2.JPG) |

| My bookings                                     | Admin: manage events                                |
| ----------------------------------------------- | --------------------------------------------------- |
| ![My bookings](docs/screenshots/MyBookings.JPG) | ![Manage events](docs/screenshots/ManageEvents.JPG) |

| Admin: create event                               |
| ------------------------------------------------- |
| ![Create event](docs/screenshots/CreateEvent.JPG) |

| Booking tickets                                       |
| ----------------------------------------------------- |
| ![Booking window](docs/screenshots/BookingWindow.JPG) |

## Project structure

```
event-booking/
├── backend/
│   ├── app/
│   │   ├── main.py            # app setup, CORS, routers
│   │   ├── database.py        # engine and per-request session
│   │   ├── models.py          # SQLAlchemy tables: User, Event, Booking
│   │   ├── schemas.py         # Pydantic request/response models and validation
│   │   ├── security.py        # password hashing and JWT creation
│   │   ├── dependencies.py    # get_current_user and require_admin
│   │   ├── timeutils.py       # UTC helper
│   │   ├── seed.py            # creates the admin account and sample events
│   │   └── routers/           # auth.py, events.py, bookings.py
│   ├── tests/                 # pytest suite (77 tests)
│   ├── pytest.ini
│   └── requirements.txt
├── frontend/
│   └── src/
│       ├── pages/             # Login, Register, Events, MyBookings, AdminEvents
│       ├── components/        # Layout, route guards, EventCard, modals
│       ├── api.js             # all calls to the backend, token handling
│       └── AuthContext.jsx    # who is logged in
├── docs/                      # screenshots and test report
├── prompts/                   # AI chat history
└── README.md
```

## Getting started

### Prerequisites

- Python 3.11 or newer
- Node.js 18 or newer

### 1. Backend

Run these from the `backend` folder.

```bash
cd backend

# create and activate a virtual environment
python -m venv venv
venv\Scripts\activate          # Windows (Command Prompt)
# source venv/bin/activate     # macOS / Linux

pip install -r requirements.txt

# create the admin account and sample events (safe to run more than once)
python -m app.seed

# start the API on http://localhost:8000
uvicorn app.main:app --reload
```

The interactive API documentation is at http://localhost:8000/docs.

Always start the seed script and the server from the `backend` folder. The SQLite file `app.db` is created in the folder you run them from, so running them from different folders gives you two different databases.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Default admin account

| Email               | Password      |
| ------------------- | ------------- |
| `admin@example.com` | `Admin@12345` |

Anyone who registers through the app is a normal user. Admins cannot be created through the API, only by the seed script.

### Optional configuration

The defaults work for local development. These are read from environment variables:

| Variable                        | Used by              | Default                                           |
| ------------------------------- | -------------------- | ------------------------------------------------- |
| `SECRET_KEY`                    | backend (signs JWTs) | a development-only value, change it in production |
| `CORS_ORIGINS`                  | backend              | `http://localhost:5173,http://127.0.0.1:5173`     |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | seed script          | `admin@example.com`, `Admin@12345`                |
| `VITE_API_URL`                  | frontend             | `http://localhost:8000`                           |

## API overview

All endpoints except register, login and health need the header `Authorization: Bearer <token>`.

| Method and path                   | Who    | Purpose                                                                                 |
| --------------------------------- | ------ | --------------------------------------------------------------------------------------- |
| `POST /api/auth/register`         | anyone | Create an account                                                                       |
| `POST /api/auth/login`            | anyone | Get a JWT                                                                               |
| `GET /api/auth/me`                | user   | Current user                                                                            |
| `GET /api/events`                 | user   | Upcoming events, soonest first                                                          |
| `GET /api/events/search`          | user   | Filter by `name`, `venue`, `category`, `min_price`, `max_price`, `from_date`, `to_date` |
| `POST /api/events`                | admin  | Create an event                                                                         |
| `PUT /api/events/{id}`            | admin  | Update an event                                                                         |
| `DELETE /api/events/{id}`         | admin  | Delete an event                                                                         |
| `POST /api/events/{id}/add-seats` | admin  | Add seats, body `{ "seats": 50 }`                                                       |
| `POST /api/events/{id}/book`      | user   | Book tickets, body `{ "tickets": 2 }`                                                   |
| `GET /api/bookings/me`            | user   | My bookings, newest first, with event details                                           |
| `POST /api/bookings/{id}/cancel`  | owner  | Cancel a booking                                                                        |
| `GET /api/health`                 | anyone | Health check                                                                            |

## Business rules and how they are enforced

| Rule                 | Behaviour                                                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unique event code    | Creating or updating to a code used by another event returns `409`. An event can keep its own code.                                                                         |
| Ticket count         | Must be a whole number of at least 1 (`0`, `-1`, `1.5` and `"two"` return `422`) and cannot exceed the seats left (`409`). Seats never change on a rejected request.        |
| No past events       | Booking an event that has started returns `400`.                                                                                                                            |
| Booking record       | Stores user, event, tickets, **total price (price at booking time x tickets)**, booking time (UTC) and status. Changing the event price later does not change old bookings. |
| Cancellation         | Only the owner (`403` otherwise), only before the event starts (`400`), never twice (`409`). Cancelling returns the seats.                                                  |
| Admin-only endpoints | `403` for normal users, `401` without a valid token.                                                                                                                        |
| Deleting events      | An event that has any booking cannot be deleted (`409`), so booking history is never orphaned.                                                                              |

## Testing

The backend was built test-first. The commit history shows the pattern: a `test:` commit with failing tests, then a `feat:` commit that makes them pass, then `refactor:` where cleanup was needed.

```bash
cd backend
pytest                                          # run all tests
pytest --cov=app --cov-report=term-missing      # with coverage
```

Each test uses a fresh temporary SQLite database, so tests never touch `app.db` and never affect each other.

### Test report

- **77 tests, all passing**
- **98% line coverage** of the backend code
- The uncovered lines are the real `get_db` function (tests replace it with a temporary-database version), one branch for a token whose user was deleted, and the race-condition branch of cancellation
- Full output: [`docs/test-report.txt`](docs/test-report.txt) and [`docs/test-results.xml`](docs/test-results.xml)

| Test file                                                              | What it covers                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------- |
| `test_auth.py`, `test_current_user.py`                                 | registration, login, JWT, expired and invalid tokens          |
| `test_admin.py`                                                        | admin guard, no privilege escalation at registration          |
| `test_events.py`, `test_event_management.py`, `test_event_deletion.py` | create, update, delete, add seats, unique code                |
| `test_event_listing.py`                                                | upcoming events, search filters                               |
| `test_booking.py`, `test_my_bookings.py`, `test_cancel_booking.py`     | booking rules, ownership, price at booking time, cancellation |
| `test_seed.py`, `test_cors.py`, `test_health.py`                       | seed script, CORS, health check                               |

The frontend was checked manually in the browser (login, search, booking, cancelling, all admin actions and the admin-only redirect). It has no automated tests.

## Design decisions

- **No overselling.** Seats are taken with a single atomic statement: `UPDATE events SET seats_available = seats_available - n WHERE id = ? AND seats_available >= n`. If no row changes, the request is rejected. Cancelling uses a conditional update too, so seats can only be returned once.
- **UTC everywhere.** Dates are stored in UTC and shown in the viewer's timezone in the browser.
- **Price stored on the booking.** The total is calculated once at booking time.
- **Same error for wrong password and unknown email**, so attackers cannot discover which emails are registered.
- **`403` for cancelling someone else's booking**, to say clearly that it is not allowed (a `404` would hide that the booking exists).
- **Schemas separate from models.** The API never returns the password hash, because responses go through output schemas.

## Known limitations and future improvements

- Business logic lives in the routers. A service layer would separate it better and make it easier to reuse.
- Prices use floating point. A production payment system should use decimals or integer minor units.
- The JWT is stored in `localStorage`. An httpOnly cookie would be safer against script injection.
- The admin page lists upcoming events only, because that is what the API returns.
- No pagination, soft-delete or automated frontend tests yet.
- Not deployed.

## My AI Usage

### Tools

I used **Claude** (by Anthropic) in the Claude app throughout this assessment. [EDIT: keep this sentence only if it is true, and add any other AI tool you used.] The complete chat history is in the [`prompts/`](prompts/) folder.

### How I used it

- **Planning.** I asked Claude to pick a stack I could finish in a weekend. I had only built Spring Boot applications before, so it explained FastAPI and React by comparing them with Spring concepts (a FastAPI dependency works like a security filter, a Pydantic schema like a DTO, and so on). It also turned the assessment into a build order and a time plan.
- **Backend, test-first.** For each feature Claude drafted the failing tests and then the code to pass them, and suggested edge cases such as booking exactly the remaining seats, double cancellation, and an event keeping its own code on update. I ran every test, watched it fail, committed the red step, made it pass, and committed the green step.
- **Frontend.** Claude generated the functional React code: the API helper, login state, route guards, event search, booking window, My Bookings and the admin page. **The visual design is mine**: the layout, colour palette, per-category card colours, photos and navbar.
- **Debugging.** Claude helped me fix a broken Python environment on Windows (a virtual environment created by the wrong Python), PowerShell versus Command Prompt differences, a missing model class, and Vite import errors.
- **Review.** I shared my restyled frontend and Claude reviewed it. It found that my background images would disappear in a production build, and that the error text and a link had too little contrast on my pastel background. I fixed both.

### What I did myself

I set up and ran everything on my machine, made every commit, tested each feature in the browser, designed the user interface, chose the colours and photos, and fixed the problems above. I corrected one commit message that understated how much the code in it came from Claude.

### Where the AI was wrong or needed correcting

- It once miscounted the number of tests it said I should see.
- Some of its Windows commands did not fit my terminal (for example `cd /d` in PowerShell).
- Its first login page design was generic, so I redesigned it myself.
- Its first version of the image styles did not work in a production build.

### Reflection

[EDIT: write this in your own words. Some points you can use if they are true for you:]

- AI let me build a full-stack application in two days with frameworks I had never used, and because it explained things in Spring Boot terms, I understood the structure instead of only copying it.
- The test-first workflow gave me a way to check the AI's code: each test told me whether a piece worked, and I did not need to trust it blindly.
- The risk is committing code I cannot explain, so my rule was to read each file before committing and to be able to say what it does.
- Next time I would write more of the tests myself first, and compare them with the AI's suggestions.

## Credits

Background photographs from Unsplash. [EDIT: add the photographers' names and links for both images. One filename suggests Pavel Okrema.]
