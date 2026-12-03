document.addEventListener("DOMContentLoaded", () => {
  const loginPanel = document.getElementById("admin-login");
  const dashboard = document.getElementById("admin-dashboard");
  const loginForm = document.getElementById("login-form");
  const roomForm = document.getElementById("room-form");
  let rooms = [];

  async function request(url, options) {
    const response = await fetch(API_BASE + url, options);
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Request failed");
    return data;
  }

  function renderRooms() {
    document.getElementById("rooms-table-body").innerHTML = rooms.map((room) => `<tr><td>${room.roomNumber}</td><td>${room.name}</td><td>${room.type}</td><td>${formatINR(room.price)}</td><td>${room.capacity}</td><td><span class="status status-${room.status}">${room.status}</span></td><td><button class="btn btn-outline btn-sm edit-room" data-id="${room._id}">Edit</button> <button class="btn btn-sm delete-room" data-id="${room._id}">Delete</button></td></tr>`).join("");
  }

  function renderBookings(bookings) {
    document.getElementById("bookings-table-body").innerHTML = bookings.length ? bookings.map((booking) => {
      const room = booking.roomId || {};
      const dates = `${new Date(booking.checkIn).toLocaleDateString("en-IN")} – ${new Date(booking.checkOut).toLocaleDateString("en-IN")}`;
      const choices = ["pending", "confirmed", "cancelled", "completed"].map((status) => `<option ${status === booking.status ? "selected" : ""}>${status}</option>`).join("");
      return `<tr><td>${booking._id.slice(-6).toUpperCase()}</td><td>${booking.guestName}<br><small>${booking.email}</small></td><td>${room.name || "Deleted room"}<br><small>Room ${room.roomNumber || "—"}</small></td><td>${dates}</td><td>${formatINR(booking.totalAmount)}</td><td><span class="status status-${booking.status}">${booking.status}</span></td><td><select class="booking-status" data-id="${booking._id}">${choices}</select></td></tr>`;
    }).join("") : '<tr><td colspan="7" class="empty-state">No bookings yet. Make a booking from the website to see it here.</td></tr>';
  }

  async function loadDashboard() {
    try {
      const [stats, roomData, bookings] = await Promise.all([request("/api/bookings/stats"), request("/api/rooms"), request("/api/bookings")]);
      rooms = roomData;
      document.getElementById("stat-rooms").textContent = stats.totalRooms;
      document.getElementById("stat-available").textContent = stats.availableRooms;
      document.getElementById("stat-bookings").textContent = stats.totalBookings;
      document.getElementById("stat-revenue").textContent = formatINR(stats.revenue);
      renderRooms(); renderBookings(bookings);
    } catch (error) { alert("Could not load dashboard: " + error.message); }
  }

  function showDashboard() { loginPanel.hidden = true; dashboard.hidden = false; loadDashboard(); }
  if (sessionStorage.getItem("grandstayAdmin") === "true") showDashboard();
  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (document.getElementById("admin-email").value.trim().toLowerCase() === "admin@grandstay.com" && document.getElementById("admin-password").value === "admin123") { sessionStorage.setItem("grandstayAdmin", "true"); showDashboard(); }
    else document.getElementById("login-message").textContent = "Incorrect demo email or password.";
  });

  document.getElementById("new-room-button").addEventListener("click", () => { roomForm.reset(); document.getElementById("edit-room-id").value = ""; document.getElementById("room-form-title").textContent = "Add room"; roomForm.hidden = false; });
  document.getElementById("cancel-room-button").addEventListener("click", () => roomForm.hidden = true);
  document.getElementById("rooms-table-body").addEventListener("click", (event) => {
    const id = event.target.dataset.id; if (!id) return;
    const room = rooms.find((item) => item._id === id);
    if (event.target.classList.contains("edit-room")) {
      document.getElementById("edit-room-id").value = id; document.getElementById("room-form-title").textContent = "Edit room";
      document.getElementById("room-number").value = room.roomNumber; document.getElementById("room-name").value = room.name; document.getElementById("room-type").value = room.type; document.getElementById("room-price").value = room.price; document.getElementById("room-capacity").value = room.capacity; document.getElementById("room-status").value = room.status; document.getElementById("room-description").value = room.description || ""; document.getElementById("room-image").value = room.image || ""; document.getElementById("room-amenities").value = (room.amenities || []).join(", "); roomForm.hidden = false;
    }
    if (event.target.classList.contains("delete-room") && confirm(`Delete room ${room.roomNumber}?`)) request("/api/rooms/" + id, { method: "DELETE" }).then(loadDashboard).catch((error) => alert(error.message));
  });
  roomForm.addEventListener("submit", async (event) => {
    event.preventDefault(); const id = document.getElementById("edit-room-id").value;
    const body = { roomNumber: document.getElementById("room-number").value.trim(), name: document.getElementById("room-name").value.trim(), type: document.getElementById("room-type").value, price: Number(document.getElementById("room-price").value), capacity: Number(document.getElementById("room-capacity").value), status: document.getElementById("room-status").value, description: document.getElementById("room-description").value.trim(), image: document.getElementById("room-image").value.trim(), amenities: document.getElementById("room-amenities").value.split(",").map((item) => item.trim()).filter(Boolean) };
    try { await request("/api/rooms" + (id ? "/" + id : ""), { method: id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); roomForm.hidden = true; loadDashboard(); } catch (error) { document.getElementById("room-message").textContent = error.message; }
  });
  document.getElementById("bookings-table-body").addEventListener("change", (event) => {
    if (!event.target.classList.contains("booking-status")) return;
    request("/api/bookings/" + event.target.dataset.id + "/status", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: event.target.value }) }).then(loadDashboard).catch((error) => alert(error.message));
  });
});
