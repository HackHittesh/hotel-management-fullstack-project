const sampleRooms = [
  {
    id: "r1",
    roomNumber: "101",
    name: "Standard Twin Room",
    type: "Standard",
    price: 2800,
    capacity: 2,
    description: "Comfortable twin beds, clean modern interiors, and essential amenities at a value price.",
    amenities: ["Wi-Fi", "AC", "Twin Beds", "TV"],
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  },
  {
    id: "r2",
    roomNumber: "104",
    name: "Standard Queen Room",
    type: "Standard",
    price: 3200,
    capacity: 2,
    description: "A quiet queen room for short city stays, with a work corner and blackout curtains.",
    amenities: ["Wi-Fi", "AC", "Queen Bed", "Work Desk"],
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80",
    status: "occupied"
  },
  {
    id: "r3",
    roomNumber: "201",
    name: "Deluxe King Room",
    type: "Deluxe",
    price: 4500,
    capacity: 2,
    description: "A spacious king room with warm lighting, a work desk, and a city view.",
    amenities: ["Wi-Fi", "AC", "King Bed", "TV", "Mini Fridge"],
    image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  },
  {
    id: "r4",
    roomNumber: "308",
    name: "Deluxe Ocean View",
    type: "Deluxe",
    price: 7600,
    capacity: 2,
    description: "Floor-to-ceiling windows, ocean-facing seating, and a rainfall shower.",
    amenities: ["Wi-Fi", "Ocean View", "Rain Shower", "Breakfast"],
    image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  },
  {
    id: "r5",
    roomNumber: "110",
    name: "Family Garden Room",
    type: "Family",
    price: 6200,
    capacity: 4,
    description: "Two queen beds and a garden-facing balcony. Extra space for families travelling together.",
    amenities: ["Wi-Fi", "Balcony", "2 Queen Beds", "Kids Kit"],
    image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  },
  {
    id: "r6",
    roomNumber: "112",
    name: "Family Connecting Rooms",
    type: "Family",
    price: 7800,
    capacity: 5,
    description: "Two connected rooms with a shared lounge. Suitable for parents travelling with children.",
    amenities: ["Wi-Fi", "Connecting Door", "Sofa Bed", "AC"],
    image: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=1200&q=80",
    status: "maintenance"
  },
  {
    id: "r7",
    roomNumber: "205",
    name: "Executive Suite",
    type: "Suite",
    price: 8900,
    capacity: 3,
    description: "Separate living area, premium furnishings, and lounge access for longer stays.",
    amenities: ["Wi-Fi", "Lounge", "Bathtub", "Coffee Maker"],
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  },
  {
    id: "r8",
    roomNumber: "501",
    name: "Presidential Suite",
    type: "Suite",
    price: 15000,
    capacity: 4,
    description: "Flagship suite with a dining area, private lounge, and butler service on request.",
    amenities: ["Wi-Fi", "Butler", "Dining Area", "Jacuzzi"],
    image: "https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80",
    status: "available"
  }
];

function formatINR(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

const API_BASE = "http://localhost:5000";

function getRoomById(id) {
  return sampleRooms.find((room) => room.id === id);
}

function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const diff = (end - start) / (1000 * 60 * 60 * 24);
  return diff > 0 ? diff : 0;
}

function getRoomId(room) {
  return room._id || room.id;
}

function roomCardHTML(room) {
  const id = getRoomId(room);
  const amenities = Array.isArray(room.amenities) ? room.amenities : [];
  const canBook = room.status === "available";
  const bookButton = canBook
    ? `<a class="btn btn-primary btn-sm" href="booking.html?roomId=${id}">Book Now</a>`
    : `<span class="btn btn-sm btn-disabled">Not available</span>`;

  return `
    <article class="room-card">
      <div class="room-card-image">
        <img src="${room.image}" alt="${room.name}">
        <span class="status status-${room.status}">${room.status}</span>
      </div>
      <div class="room-card-body">
        <p class="room-type">${room.type} · Room ${room.roomNumber}</p>
        <h3>${room.name}</h3>
        <p class="price">${formatINR(room.price)} <span>/ night</span></p>
        <p>Capacity: ${room.capacity} guests</p>
        <p class="amenities">${amenities.join(" · ")}</p>
        <div class="card-actions">
          <a class="btn btn-outline btn-sm" href="room-details.html?id=${id}">View Details</a>
          ${bookButton}
        </div>
      </div>
    </article>
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => links.classList.toggle("open"));
  }

  const featured = document.getElementById("featured-rooms");
  if (featured) {
    fetch(API_BASE + "/api/rooms")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Could not load rooms");
        }
        return response.json();
      })
      .then((rooms) => {
        featured.innerHTML = rooms.slice(0, 3).map(roomCardHTML).join("");
      })
      .catch(() => {
        featured.innerHTML = sampleRooms.slice(0, 3).map(roomCardHTML).join("");
      });
  }
});
