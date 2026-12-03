document.addEventListener("DOMContentLoaded", () => {
  const list = document.getElementById("room-list");
  const search = document.getElementById("search");
  const typeFilter = document.getElementById("type-filter");
  const priceFilter = document.getElementById("price-filter");
  const resultCount = document.getElementById("result-count");

  if (!list) {
    return;
  }

  let allRooms = [];

  function getFilteredRooms() {
    const query = search.value.toLowerCase().trim();
    const selectedType = typeFilter.value;
    const maxPrice = Number(priceFilter.value) || Infinity;
    const filtered = [];

    for (let i = 0; i < allRooms.length; i++) {
      const room = allRooms[i];
      const nameMatch = room.name.toLowerCase().includes(query);
      const typeMatch = room.type.toLowerCase().includes(query);
      const matchesSearch = query === "" || nameMatch || typeMatch;
      const matchesType = selectedType === "all" || room.type === selectedType;
      const matchesPrice = room.price <= maxPrice;

      if (matchesSearch && matchesType && matchesPrice) {
        filtered.push(room);
      }
    }

    return filtered;
  }

  function showRooms() {
    const rooms = getFilteredRooms();

    if (resultCount) {
      resultCount.textContent = rooms.length + " room(s) found";
    }

    if (rooms.length === 0) {
      list.innerHTML = '<p class="empty-state">No rooms match your search. Try another filter.</p>';
      return;
    }

    let html = "";
    for (let i = 0; i < rooms.length; i++) {
      html = html + roomCardHTML(rooms[i]);
    }
    list.innerHTML = html;
  }

  async function loadRooms() {
    list.innerHTML = '<p class="empty-state">Loading rooms...</p>';
    if (resultCount) {
      resultCount.textContent = "";
    }

    try {
      const response = await fetch(API_BASE + "/api/rooms");
      if (!response.ok) {
        throw new Error("Could not load rooms");
      }
      allRooms = await response.json();
      showRooms();
    } catch (error) {
      list.innerHTML =
        '<p class="empty-state">Could not load rooms from the server. Start the app with npm run dev and open http://localhost:5000/rooms.html</p>';
    }
  }

  search.addEventListener("input", showRooms);
  typeFilter.addEventListener("change", showRooms);
  priceFilter.addEventListener("change", showRooms);

  loadRooms();
});
