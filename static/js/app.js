let allVehicles = [];
let currentFilter = 'ALL';
let currentHeroIndex = 0;

function switchHeroCar(index) {
    if (!allVehicles.length) return;
    const showcaseList = allVehicles.slice(0, 3);
    if (!showcaseList[index]) return;

    currentHeroIndex = index;
    const car = showcaseList[index];
    const nextCar = showcaseList[(index + 1) % showcaseList.length];
    const imgEl = document.getElementById('heroCarImage');

    imgEl.style.opacity = '0.25';
    setTimeout(() => {
        document.getElementById('heroVinTag').textContent = `${car.vin} • ${car.status.toUpperCase()}`;
        document.getElementById('heroCarTitle').textContent = car.name;
        document.getElementById('heroCarHp').textContent = car.horsepower;
        document.getElementById('heroCarZeroSixty').textContent = car.zero_to_sixty;
        document.getElementById('heroCarPrice').textContent = `$${Number(car.price).toLocaleString()}`;
        imgEl.src = car.image_url;
        if (nextCar) {
            document.getElementById('heroThumbImage').src = nextCar.image_url;
        }
        imgEl.style.opacity = '1';
    }, 200);

    [0, 1, 2].forEach(i => {
        const el = document.getElementById(`slideNum${i}`);
        if (el) {
            el.className = i === index
                ? "text-crimson font-bold cursor-pointer"
                : "hover:text-white cursor-pointer transition text-gray-400";
        }
    });
}

function nextHeroCar() {
    const count = Math.min(allVehicles.length, 3);
    if (count > 0) {
        switchHeroCar((currentHeroIndex + 1) % count);
    }
}

async function fetchVehicles() {
    const query = document.getElementById('searchInput').value;
    const params = new URLSearchParams({
        status: currentFilter,
        q: query
    });

    try {
        const res = await fetch(`/api/vehicles?${params.toString()}`);
        const vehicles = await res.json();
        if (currentFilter === 'ALL' && !query) {
            allVehicles = vehicles;
            switchHeroCar(currentHeroIndex);
            populateBookingDropdown(vehicles);
        }
        renderInventory(vehicles);
    } catch (err) {
        console.error('Error loading SQL inventory:', err);
    }
}

async function fetchStats() {
    try {
        const res = await fetch('/api/stats');
        const stats = await res.json();
        document.getElementById('kpiTotalValue').textContent = `$${Number(stats.total_value).toLocaleString()}`;
        document.getElementById('kpiTotalUnits').textContent = `${stats.total_units} Vehicles`;
        document.getElementById('kpiAvailableText').textContent = `${stats.available} Available • ${stats.reserved} Reserved • ${stats.sold} Sold`;
        document.getElementById('kpiBookingsCount').textContent = `${stats.bookings_count} Active`;
        document.getElementById('leadBadge').textContent = stats.bookings_count;
    } catch (err) {
        console.error('Error loading stats:', err);
    }
}

async function fetchBookings() {
    try {
        const res = await fetch('/api/bookings');
        const bookings = await res.json();
        renderBookingsList(bookings);
    } catch (err) {
        console.error('Error loading bookings:', err);
    }
}

function setFilter(status) {
    currentFilter = status;
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.className = "filter-btn text-gray-400 hover:text-white px-3 py-1.5 rounded transition";
    });
    document.getElementById(`filter-${status}`).className = "filter-btn bg-crimson text-white px-3 py-1.5 rounded transition";
    fetchVehicles();
}

function renderInventory(vehicles) {
    const grid = document.getElementById('inventoryGrid');
    if (!vehicles.length) {
        grid.innerHTML = `<div class="col-span-full text-center py-12 font-mono text-sm text-gray-400">No matching vehicles found in SQL database.</div>`;
        return;
    }

    const statusColors = {
        'Available': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        'Reserved': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        'Sold': 'bg-crimson/30 text-red-300 border-crimson/50'
    };

    grid.innerHTML = vehicles.map(car => `
        <div class="glass-panel rounded-xl overflow-hidden group hover:border-crimson/60 transition-all duration-300 flex flex-col justify-between">
            <div>
                <div class="relative h-52 overflow-hidden">
                    <img src="${car.image_url}" alt="${car.name}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                    <div class="absolute inset-0 bg-gradient-to-t from-charcoal via-transparent to-transparent"></div>
                    <span class="absolute top-3 left-3 font-mono text-[10px] bg-charcoal/85 text-gray-300 px-2.5 py-1 rounded border border-white/10">
                        ${car.vin}
                    </span>
                    <span class="absolute top-3 right-3 font-mono text-[10px] px-2.5 py-1 rounded border ${statusColors[car.status] || ''}">
                        ${car.status.toUpperCase()}
                    </span>
                </div>

                <div class="p-6">
                    <div class="flex items-center justify-between text-[11px] font-mono text-gray-400">
                        <span>${car.brand.toUpperCase()} • ${car.model_year}</span>
                        <span>${car.mileage}</span>
                    </div>
                    <h3 class="font-semibold text-lg text-white group-hover:text-crimsonGlow transition mt-1">${car.name}</h3>
                    <p class="font-mono text-xl font-bold text-white mt-1">$${Number(car.price).toLocaleString()}</p>

                    <div class="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-white/10 font-mono text-xs text-gray-400">
                        <div>OUTPUT: <span class="text-white">${car.horsepower}</span></div>
                        <div>0-60 MPH: <span class="text-white">${car.zero_to_sixty}</span></div>
                    </div>
                </div>
            </div>

            <div class="px-6 pb-6 flex items-center justify-between gap-2">
                <button onclick="openBookingForCar(${car.id})" ${car.status === 'Sold' ? 'disabled' : ''} 
                        class="flex-1 bg-forest hover:bg-crimson disabled:opacity-40 disabled:hover:bg-forest border border-white/15 text-white font-mono text-[11px] uppercase tracking-wider py-2.5 rounded-lg transition">
                    ${car.status === 'Sold' ? 'Unit Sold' : 'Book / Reserve'}
                </button>
                <button onclick="cycleCarStatus(${car.id}, '${car.status}')" title="Update SQL Status" 
                        class="px-3 py-2.5 bg-charcoal hover:bg-white/10 border border-white/15 rounded-lg text-gray-300 transition">
                    <i data-lucide="refresh-cw" class="w-4 h-4"></i>
                </button>
                <button onclick="deleteCar(${car.id}, '${car.name.replace(/'/g, "\\'")}')" title="Delete Unit from SQL DB" 
                        class="px-3 py-2.5 bg-charcoal hover:bg-crimson/30 border border-white/15 rounded-lg text-gray-400 hover:text-crimsonGlow transition">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        </div>
    `).join('');

    lucide.createIcons();
}

async function cycleCarStatus(id, currentStatus) {
    const order = ['Available', 'Reserved', 'Sold'];
    const nextStatus = order[(order.indexOf(currentStatus) + 1) % order.length];

    const res = await fetch(`/api/vehicles/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
    });

    if (res.ok) {
        showToast(`SQL Updated: Vehicle marked as ${nextStatus}`);
        refreshAll();
    }
}

async function deleteCar(id, name) {
    if (!confirm(`Delete ${name} from the SQL database?`)) return;
    const res = await fetch(`/api/vehicles/${id}`, { method: 'DELETE' });
    if (res.ok) {
        showToast(`${name} deleted from SQL database`);
        refreshAll();
    }
}

function populateBookingDropdown(vehicles) {
    const select = document.getElementById('bookingCarSelect');
    select.innerHTML = vehicles
        .filter(c => c.status !== 'Sold')
        .map(c => `<option value="${c.id}">${c.name} [${c.vin}] ($${Number(c.price).toLocaleString()})</option>`)
        .join('');
}

function openBookingForCar(vehicleId) {
    const select = document.getElementById('bookingCarSelect');
    if (vehicleId) select.value = vehicleId;
    document.getElementById('bookings').scrollIntoView({ behavior: 'smooth' });
}

function openBookingForCurrentHero() {
    if (allVehicles[currentHeroIndex]) {
        openBookingForCar(allVehicles[currentHeroIndex].id);
    }
}

async function handleBookingSubmit(e) {
    e.preventDefault();
    const payload = {
        client_name: document.getElementById('clientName').value,
        client_contact: document.getElementById('clientContact').value,
        vehicle_id: document.getElementById('bookingCarSelect').value,
        preferred_date: document.getElementById('bookingDate').value,
        inquiry_type: document.querySelector('input[name="inquiryType"]:checked').value
    };

    const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        e.target.reset();
        showToast(`Saved to SQL: Appointment confirmed for ${payload.client_name}`);
        refreshAll();
    } else {
        showToast(data.error || 'Failed to save appointment');
    }
}

function renderBookingsList(bookings) {
    const container = document.getElementById('bookingsList');
    if (!bookings.length) {
        container.innerHTML = `<p class="text-xs font-mono text-gray-500">No active appointments in SQL database.</p>`;
        return;
    }

    container.innerHTML = bookings.map(b => `
        <div class="bg-forest/70 border border-white/10 p-4 rounded-xl relative">
            <div class="flex justify-between items-start">
                <span class="font-mono text-[10px] bg-crimson/20 text-crimsonGlow border border-crimson/40 px-2 py-0.5 rounded uppercase">${b.inquiry_type}</span>
                <button onclick="deleteBooking(${b.id})" class="text-gray-500 hover:text-crimson text-xs font-mono">Remove</button>
            </div>
            <h4 class="font-semibold text-white text-sm mt-2">${b.client_name}</h4>
            <p class="text-xs text-gray-400 font-mono">${b.client_contact}</p>
            <div class="mt-3 pt-2 border-t border-white/10 text-xs font-mono text-gray-300 flex justify-between">
                <span>${b.vehicle_name}</span>
                <span class="text-emerald-400">${b.preferred_date}</span>
            </div>
        </div>
    `).join('');
}

async function deleteBooking(id) {
    const res = await fetch(`/api/bookings/${id}`, { method: 'DELETE' });
    if (res.ok) {
        showToast('Booking removed from SQL database');
        refreshAll();
    }
}

function openAddCarModal() {
    document.getElementById('addCarModal').classList.remove('hidden');
}

function closeAddCarModal() {
    document.getElementById('addCarModal').classList.add('hidden');
}

async function handleAddCar(e) {
    e.preventDefault();
    const payload = {
        name: document.getElementById('newCarName').value,
        brand: document.getElementById('newCarBrand').value || 'Performance',
        model_year: document.getElementById('newCarYear').value || 2026,
        price: document.getElementById('newCarPrice').value,
        vin: document.getElementById('newCarVin').value,
        horsepower: document.getElementById('newCarHp').value,
        zero_to_sixty: document.getElementById('newCarSpeed').value,
        status: document.getElementById('newCarStatus').value,
        image_url: document.getElementById('newCarImg').value
    };

    const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (res.ok) {
        closeAddCarModal();
        e.target.reset();
        showToast(`${payload.name} inserted into SQL database`);
        refreshAll();
    } else {
        alert(data.error || 'Error adding vehicle');
    }
}

function toggleBookingsDrawer() {
    document.getElementById('bookingsDrawer').classList.toggle('hidden');
}

function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = msg;
    toast.classList.remove('translate-y-24', 'opacity-0');
    setTimeout(() => {
        toast.classList.add('translate-y-24', 'opacity-0');
    }, 3200);
}

async function resetDemoData() {
    if (!confirm('Reset database back to default showroom vehicles?')) return;
    const res = await fetch('/api/reset', { method: 'POST' });
    if (res.ok) {
        showToast('Database reset and re-seeded');
        refreshAll();
    }
}

function refreshAll() {
    fetchVehicles();
    fetchStats();
    fetchBookings();
}

document.addEventListener('DOMContentLoaded', () => {
    lucide.createIcons();
    refreshAll();
});
