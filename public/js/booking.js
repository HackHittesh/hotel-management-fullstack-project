document.addEventListener("DOMContentLoaded", () => {
  const detailsBox = document.getElementById("room-details");
  if (detailsBox) {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    async function showRoomDetails() {
      detailsBox.innerHTML = '<p class="empty-state">Loading room...</p>';
      try {
        const response = await fetch(API_BASE + "/api/rooms/" + id);
        if (!response.ok) {
          throw new Error("Room not found");
        }
        const room = await response.json();
        const roomId = getRoomId(room);
        const amenities = Array.isArray(room.amenities) ? room.amenities : [];
        const canBook = room.status === "available";
        const bookButton = canBook
          ? `<a class="btn btn-primary" href="booking.html?roomId=${roomId}">Book Now</a>`
          : `<span class="btn btn-disabled">Not available</span>`;

        detailsBox.innerHTML = `
          <div class="details-layout">
            <div class="details-media">
              <img src="${room.image}" alt="${room.name}">
            </div>
            <div>
              <p class="room-type">${room.type} · Room ${room.roomNumber}</p>
              <h2>${room.name}</h2>
              <p>${room.description}</p>
              <p class="price" style="margin: 16px 0;">${formatINR(room.price)} <span>/ night</span></p>
              <p><strong>Capacity:</strong> ${room.capacity} guests</p>
              <p><strong>Availability:</strong> <span class="status status-${room.status}">${room.status}</span></p>
              <div class="amenity-list">
                ${amenities.map((item) => `<span>${item}</span>`).join("")}
              </div>
              ${bookButton}
            </div>
          </div>
        `;
      } catch (error) {
        detailsBox.innerHTML =
          '<p class="empty-state">Could not load this room. Go back to Rooms and try again.</p>';
      }
    }

    showRoomDetails();
    return;
  }

  const form = document.getElementById("booking-form");
  const confirmation = document.getElementById("confirmation");

  if (confirmation) {
    const booking = JSON.parse(localStorage.getItem("lastBooking") || "null");
    if (!booking) {
      confirmation.innerHTML = '<p class="empty-state">No booking found. Please complete the booking form first.</p>';
      return;
    }
    confirmation.innerHTML = `
      <div class="confirm-card">
        <div class="success-banner">Your stay at GrandStay has been reserved.</div>
        <p><strong>Booking ID:</strong> ${booking.id}</p>
        <h3>Guest information</h3>
        <p>${booking.guestName}<br>${booking.email}<br>${booking.phone}</p>
        <h3>Room</h3>
        <p>${booking.roomName} (Room ${booking.roomNumber})</p>
        <h3>Dates</h3>
        <p>Check-in: ${booking.checkIn}<br>Check-out: ${booking.checkOut}<br>${booking.nights} night(s)</p>
        <h3>Total amount</h3>
        <p class="price">${formatINR(booking.totalAmount)}</p>
        <a class="btn btn-primary" href="index.html">Back to Home</a>
      </div>
    `;
    return;
  }

  if (!form) return;

  const roomSelect = document.getElementById("selected-room");
  const nightsEl = document.getElementById("total-nights");
  const amountEl = document.getElementById("total-amount");
  const params = new URLSearchParams(window.location.search);
  const preselected = params.get("roomId");
  let apiRooms = [];

  function findSelectedRoom() {
    const selectedId = roomSelect.value;
    return apiRooms.find((room) => String(getRoomId(room)) === String(selectedId));
  }

  function updateSummary() {
    const room = findSelectedRoom();
    const nights = nightsBetween(
      document.getElementById("check-in").value,
      document.getElementById("check-out").value
    );
    const total = room ? nights * room.price : 0;
    nightsEl.textContent = nights;
    amountEl.textContent = formatINR(total);
    return { room, nights, total };
  }

  async function loadBookingRooms() {
    try {
      const response = await fetch(API_BASE + "/api/rooms");
      if (!response.ok) {
        throw new Error("Could not load rooms");
      }
      apiRooms = await response.json();
      apiRooms = apiRooms.filter((room) => room.status === "available");
      roomSelect.innerHTML = apiRooms
        .map((room) => {
          const id = getRoomId(room);
          return `<option value="${id}">${room.name} — ${formatINR(room.price)}/night</option>`;
        })
        .join("");

      if (preselected) {
        roomSelect.value = preselected;
      }
      if (!roomSelect.value && apiRooms.length) roomSelect.value = getRoomId(apiRooms[0]);
      updateSummary();
    } catch (error) {
      roomSelect.innerHTML = "<option>Could not load rooms</option>";
    }
  }

  form.addEventListener("input", updateSummary);

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const { room, nights, total } = updateSummary();
    if (!room) {
      alert("Please select a room.");
      return;
    }
    if (!nights) {
      alert("Please choose a valid check-out date after check-in.");
      return;
    }
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.textContent = "Saving booking...";
    try {
      const response = await fetch(API_BASE + "/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guestName: document.getElementById("guest-name").value.trim(),
          email: document.getElementById("email").value.trim(),
          phone: document.getElementById("phone").value.trim(),
          guests: Number(document.getElementById("guests").value),
          checkIn: document.getElementById("check-in").value,
          checkOut: document.getElementById("check-out").value,
          roomId: getRoomId(room)
        })
      });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.message || "Could not save booking");
      const booking = {
        id: saved._id,
      guestName: document.getElementById("guest-name").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      guests: document.getElementById("guests").value,
      checkIn: document.getElementById("check-in").value,
      checkOut: document.getElementById("check-out").value,
      roomName: room.name,
      roomNumber: room.roomNumber,
      nights,
        totalAmount: saved.totalAmount
      };
      localStorage.setItem("lastBooking", JSON.stringify(booking));
      window.location.href = "confirmation.html";
    } catch (error) {
      alert(error.message);
      submitButton.disabled = false;
      submitButton.textContent = "Confirm Booking";
    }
  });

  loadBookingRooms();
});
