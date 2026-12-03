# GrandStay Hotel Management System

Beginner-friendly college project using HTML, CSS, Vanilla JavaScript, Node.js, Express, MongoDB, and Mongoose.

## Run it

1. Create a `.env` file in this folder with `MONGO_URI=your_mongodb_connection_string` and optionally `PORT=5000`.
2. Run `npm install` once.
3. Run `npm run seed` to add the eight sample rooms (this replaces existing rooms only).
4. Run `npm start` and open `http://localhost:5000`.

## Demo flow

1. Open **Rooms**, filter rooms, then choose an available room.
2. Click **Book Now**, enter guest information and valid dates, then confirm. The booking is saved in MongoDB and the confirmation page is shown.
3. Open **Admin**. Demo login: `admin@grandstay.com` / `admin123`.
4. Use the dashboard to view live statistics, add/edit/delete rooms, and update booking status.



## Useful API routes

- `GET/POST /api/rooms`, `GET/PUT/DELETE /api/rooms/:id`
- `GET/POST /api/bookings`, `PATCH /api/bookings/:id/status`
- `GET /api/bookings/stats`
