const flightList = document.getElementById('flightList');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const airlineFilter = document.getElementById('airlineFilter');
const statusFilter = document.getElementById('statusFilter');
const quickSearchButton = document.getElementById('quickSearchButton');
const interestedFlight = document.getElementById('interestedFlight');
const consultForm = document.getElementById('consultForm');
const successMessage = document.getElementById('successMessage');
const phone = document.getElementById('phone');
const fullName = document.getElementById('fullName');
const note = document.getElementById('note');
const statusLabels = {
  on_time: 'On time',
  delayed: 'Delayed',
  soldout: 'Sold out',
};

let flights = [];

const formatFare = (value) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value).replace(/\s₫$/, ' VND');
}

const renderAirlineOptions = (items) => {
  const airlines = [...new Set(items.map((flight) => flight.airline))];
  airlineFilter.innerHTML = '<option value="all">All</option>';
  airlines.forEach((airline) => {
    const option = document.createElement('option');
    option.value = airline;
    option.textContent = airline;
    airlineFilter.append(option);
  });
}

const renderConsultOptions = (items) => {
  interestedFlight.innerHTML = '<option value="">Choose a flight</option>';
  items.forEach((flight) => {
    const option = document.createElement('option');
    option.value = flight.id;
    option.textContent = `${flight.airline} ${flight.flightNo}: ${flight.from} -> ${flight.to}`;
    interestedFlight.append(option);
  });
}

const createFlightCard = (flight) => {
  const article = document.createElement('article');
  article.className = 'flight-card';
  article.innerHTML = `
    <div class="flight-image-wrap">
      <img src="${flight.image}" alt="${flight.airline} ${flight.flightNo}" loading="lazy" />
    </div>
    <div class="flight-body">
      <h3 class="flight-title">${flight.airline} ${flight.flightNo}</h3>
      <p class="route">${flight.from} -> ${flight.to}</p>
      <span class="status-badge ${flight.status}">${statusLabels[flight.status] || flight.status}</span>
      <div class="card-footer">
        <span class="price">${formatFare(flight.fare)}</span>
        <button class="detail-button" type="button" id="${flight.id}">Detail</button>
      </div>
    </div>
  `;

  article.querySelector('.detail-button').addEventListener('click', () => {
    interestedFlight.value = flight.id;
    showFieldError(interestedFlight, '');
    history.pushState(null, '', '#consult');
    document.getElementById('consult').scrollIntoView({ behavior: 'smooth' });
  });

  return article;
}

const getFilteredFlights = () => {
  const keyword = searchInput.value.trim().toLowerCase();
  const airline = airlineFilter.value;
  const status = statusFilter.value;

  return flights.filter((flight) => {
    const matchesKeyword =
      !keyword ||
      flight.airline.toLowerCase().includes(keyword) ||
      flight.from.toLowerCase().includes(keyword) ||
      flight.to.toLowerCase().includes(keyword);
    const matchesAirline = airline === 'all' || flight.airline === airline;
    const matchesStatus = status === 'all' || flight.status === status;

    return matchesKeyword && matchesAirline && matchesStatus;
  });
}

const renderFlights = () => {
  const filteredFlights = getFilteredFlights();
  flightList.innerHTML = '';
  filteredFlights.forEach((flight) => {
    flightList.append(createFlightCard(flight));
  });
  emptyState.hidden = filteredFlights.length > 0;
}

const showFieldError = (field, message) => {
  const label = field.closest('label');
  label.classList.toggle('field-error', !!message);
  label.querySelector('.error-message').textContent = message;
}

const clearFieldErrorOnEdit = (field) => {
  const eventName = field.tagName === 'SELECT' ? 'change' : 'input';
  field.addEventListener(eventName, () => {
    showFieldError(field, '');
    successMessage.hidden = true;
  });
}

const keepPhoneDigitsOnly = () => {
  phone.addEventListener('beforeinput', (event) => {
    if (event.data && /\D/.test(event.data)) {
      event.preventDefault();
    }
  });

  phone.addEventListener('input', () => {
    phone.value = phone.value.replace(/\D/g, '').slice(0, 11);
  });
}

const validateConsultForm = () => {
  let isValid = true;
  const requiredFields = [
    { field: fullName, message: 'Please enter your full name.' },
    { field: phone, message: 'Please enter your phone number.' },
    { field: interestedFlight, message: 'Please choose a flight.' },
    { field: note, message: 'Please enter your note.' },
  ];

  requiredFields.forEach(({ field, message }) => {
    const hasValue = field.value.trim().length > 0;
    showFieldError(field, hasValue ? '' : message);
    if (!hasValue) isValid = false;
  });
  const digitsOnly = phone.value.replace(/\D/g, '');
  if (phone.value.trim() && !/^\d{9,11}$/.test(digitsOnly)) {
    showFieldError(phone, 'Phone number must contain 9-11 digits.');
    isValid = false;
  }

  return isValid;
}

const bindEvents = () => {
  [searchInput, airlineFilter, statusFilter].forEach((control) => {
    control.addEventListener('input', renderFlights);
    control.addEventListener('change', renderFlights);
  });

  [fullName, phone, interestedFlight, note].forEach(clearFieldErrorOnEdit);
  keepPhoneDigitsOnly();

  quickSearchButton.addEventListener('click', () => {
    document.getElementById('flights').scrollIntoView({ behavior: 'smooth' });
    searchInput.focus();
  });

  consultForm.addEventListener('submit', (event) => {
    event.preventDefault();
    successMessage.hidden = true;

    if (!validateConsultForm()) return;

    consultForm.reset();
    successMessage.hidden = false;
  });
}

const init = async () => {
  try {
    const response = await fetch('data/flights.json');
    if (!response.ok) throw new Error('Cannot load flight data');
    flights = await response.json();
    renderAirlineOptions(flights);
    renderConsultOptions(flights);
    renderFlights();
    bindEvents();
  } catch (error) {
    flightList.innerHTML = '';
    emptyState.hidden = false;
    emptyState.textContent = 'Unable to load flight data.';
  }
}

init();
