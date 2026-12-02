# EventHive -- Event & Ticket Booking Platform

A modular, role-based backend API for managing community events,
reserving tickets, tracking seat availability, and managing bookings.

This project is developed for **Assignment 2** and follows the provided
EventHive requirements specification.

## Features

### Authentication and user management

-   User registration and login.
-   Password hashing using `bcrypt`.
-   JWT-based authentication using `jsonwebtoken`.
-   JWT payload contains the authenticated user's `id` and `role`.
-   Supports two roles: `attendee` and `organizer`.
-   Registration defaults to the `attendee` role when no role is
    provided.
-   Protected routes accept both `Authorization: Bearer <token>` and
    `Authorization: <token>` headers.
-   Passwords are never included in API responses.

### Event management

-   Organizers can create events.
-   All events are publicly accessible; no draft or published state is
    used.
-   Public event listing, with optional case-insensitive search across
    event titles and descriptions.
-   Public retrieval of an individual event, including organizer
    information.
-   Organizers can update and delete only their own events.
-   Event creation initializes `available_seats` to `total_seats`.
-   Event updates support partial updates.
-   When `total_seats` changes, available seats are recalculated using
    the number of confirmed tickets already sold.
-   An event cannot be updated to a capacity lower than the number of
    confirmed tickets sold.
-   Price changes apply to future bookings; existing booking totals
    remain unchanged.
-   An event cannot be deleted while it has confirmed bookings.
-   When an eligible event is deleted, its remaining cancelled bookings
    are deleted through the configured cascading foreign-key
    relationship.

### Ticket booking

-   Authenticated attendees and organizers can book tickets, subject to
    the ownership rule.
-   Organizers cannot book tickets for their own events.
-   Booking is rejected if the event does not exist, has already
    started, or has insufficient available seats.
-   The booking total is calculated from the event's ticket price and
    requested ticket quantity.
-   A successful booking creates a `confirmed` booking and decreases the
    event's available seat count.

### Booking history and cancellation

-   Authenticated users can retrieve their own booking history.
-   Booking history is returned newest first and includes the relevant
    event information.
-   Users can cancel only bookings that belong to them.
-   A booking cannot be cancelled if it is already cancelled or if its
    event has already started.
-   Successful cancellation changes the booking status to `cancelled`
    and restores the booked seats to the event.

## Technology Stack

-   **Runtime:** Node.js (LTS)
-   **Language:** TypeScript (`strict` mode)
-   **Backend framework:** Express.js 5
-   **Database:** PostgreSQL
-   **Database driver:** Native `pg` Pool (no ORM)
-   **Authentication:** JSON Web Token (`jsonwebtoken`)
-   **Password security:** `bcrypt`
-   **Validation:** Zod
-   **Error handling:** Custom `AppError` and centralized error-handling
    middleware

## Architecture

The application follows a feature-based, layered architecture:

`Route → Controller → Service`

Database operations use parameterized SQL queries through the native PostgreSQL
driver.

A typical project structure:

``` text
├── README.md
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts
    ├── server.ts
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    ├── middleware/
    │   ├── auth.middleware.ts
    │   └── error.middleware.ts
    ├── utils/
    └── modules/
        ├── auth/
        ├── event/
        └── booking/

        With Other extra folder and slight modification..
```

Each feature module contains its related routes, controllers, services,
validation schemas, interfaces, and database/repository logic as needed.

## Database Design

The application uses three relational tables.

### `users`

Stores user account and authentication information.

-   `id` -- primary key
-   `name` -- required user name
-   `email` -- required and unique email address
-   `password` -- required hashed password
-   `role` -- `attendee` or `organizer`; defaults to `attendee`
-   `created_at` -- creation timestamp
-   `updated_at` -- last update timestamp

### `events`

Stores event details and seat inventory.

-   `id` -- primary key
-   `title`, `description`, `category`, `date`, `location`
-   `total_seats` -- event capacity; must be greater than zero
-   `available_seats` -- remaining seats; cannot be negative or exceed
    total capacity
-   `price` -- ticket price; zero or greater, with two decimal places
-   `organizer_id` -- foreign key referencing `users.id`
-   `created_at`, `updated_at` -- timestamps

### `bookings`

Stores ticket reservations.

-   `id` -- primary key
-   `event_id` -- foreign key referencing `events.id`
-   `attendee_id` -- foreign key referencing `users.id`
-   `tickets_booked` -- number of tickets; must be greater than zero
-   `total_price` -- calculated booking amount
-   `status` -- `confirmed` or `cancelled`; defaults to `confirmed`
-   `created_at`, `updated_at` -- timestamps

Database-level constraints are used for data integrity, including
primary keys, foreign keys, `NOT NULL`, `UNIQUE`, and `CHECK`
constraints. The `bookings.event_id` foreign key supports cascading
deletion of bookings when an eligible event is deleted.

## API Endpoints

Base path: `/api/v1`

  -------------------------------------------------------------------------------------
  \#             Method         Endpoint                 Access          Description
  -------------- -------------- ------------------------ --------------- --------------
  1              `POST`         `/auth/signup`           Public          Register a
                                                                         user

  2              `POST`         `/auth/login`            Public          Log in and
                                                                         receive a JWT

  3              `POST`         `/events`                Organizer       Create an
                                                                         event

  4              `GET`          `/events`                Public          Retrieve all
                                                                         events;
                                                                         supports
                                                                         optional
                                                                         `?search=`

  5              `GET`          `/events/:id`            Public          Retrieve one
                                                                         event with
                                                                         organizer
                                                                         details

  6              `PATCH`        `/events/:id`            Event owner     Partially
                                                         (organizer)     update an
                                                                         event

  7              `DELETE`       `/events/:id`            Event owner     Delete an
                                                         (organizer)     event if it
                                                                         has no
                                                                         confirmed
                                                                         bookings

  8              `POST`         `/bookings`              Authenticated   Book event
                                                         user            tickets

  9              `GET`          `/bookings`              Authenticated   Retrieve the
                                                         user            current user's
                                                                         bookings

  10             `PATCH`        `/bookings/:id/cancel`   Booking owner   Cancel a
                                                                         booking
  -------------------------------------------------------------------------------------

### Request and response conventions

-   Request body fields use `snake_case`, as required by the assignment.
-   Successful responses follow the structure:

``` json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

-   Error responses follow the assignment's standard error structure and
    do not expose stack traces or raw SQL errors.
-   Empty event and booking lists return `200 OK` with an empty `data`
    array.

## Authorization and HTTP Status Handling

-   `401 Unauthorized` -- missing, malformed, expired, or invalid JWT.
-   `403 Forbidden` -- authenticated user lacks the required role or
    does not own the requested resource.
-   `404 Not Found` -- requested event, booking, or user does not exist.
-   `409 Conflict` -- duplicate email or an attempt to cancel an
    already-cancelled booking.
-   `400 Bad Request` -- validation failure or a business-rule
    violation, such as insufficient seats, an event that has already
    started, or deletion of an event with confirmed bookings.
-   `500 Internal Server Error` -- unexpected server or database error.

For resource-specific authorization, the resource is checked for
existence before ownership or permission is checked.

## Environment Variables

Create a `.env` file in the project root and configure the following
variables:

``` env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
```

Do not commit real credentials or secrets to a public repository. Use an
`.env.example` file with placeholder values when sharing the project.

## Installation and Setup

1.  Clone the repository:

    ``` bash
    git clone <repository-url>
    ```

2.  Move into the project directory:

    ``` bash
    cd <project-directory>
    ```

3.  Install dependencies:

    ``` bash
    npm install
    ```

4.  Create and configure the `.env` file using the environment variables
    listed above.

5.  Start the application using the scripts configured in
    `package.json`.

> The exact development and production commands depend on the scripts
> defined in this project's `package.json`.

## Validation and Error Handling

-   Request data is validated with Zod schemas and custom validation
    middleware.
-   A custom `AppError` class represents expected application errors.
-   Centralized error-handling middleware formats errors consistently.
-   PostgreSQL operations use parameterized queries to avoid SQL
    injection.
-   Database constraints provide an additional layer of data integrity.

## Notes

-   All events are publicly visible.
-   Only organizers can create events.
-   Organizers can manage only events they created.
-   Organizers cannot book their own events.
-   Users can view and cancel only their own bookings.
-   Confirmed bookings prevent event deletion.
-   Cancelled bookings are removed when their parent event is deleted.
-   Booking totals are stored at booking time, so later event price
    changes do not alter existing bookings.

------------------------------------------------------------------------

**Project:** EventHive -- Assignment 2\
**Type:** Event & Ticket Booking Platform (Backend API)
