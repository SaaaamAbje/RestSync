/**
 * RestSync Memorial Services - Main Application Logic
 * Full System: Phase 1, Phase 2, Phase 3, & Phase 4 Management
 */

// Application Runtime State
let appState = JSON.parse(JSON.stringify(DEFAULT_ARRANGEMENT_STATE));
let addonsList = JSON.parse(JSON.stringify(INITIAL_ADDONS));
let adminBookings = JSON.parse(JSON.stringify(ADMIN_BOOKINGS_DATA));
let adminInventory = JSON.parse(JSON.stringify(ADMIN_INVENTORY_DATA));
let adminClients = JSON.parse(JSON.stringify(ADMIN_CLIENTS_DATA));
let packagesList = JSON.parse(JSON.stringify(MEMORIAL_PACKAGES));
let parlorSettings = JSON.parse(JSON.stringify(PARLOR_SETTINGS_DATA));

let activeBookingFilter = 'all';
let activeInvFilter = 'all';
let activeBillFilter = 'all';
let isDrawing = false;
let sigCanvas, sigCtx;

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initCalendar();
  renderAddons();
  updateCalculationSummary();
  updateDashboardUI();
  updateHeaderAuthState();
  initSignatureCanvas();
  renderFamilyMembers();
  renderBookingSummary();
  renderBillingTable();
  renderTrackingTimeline();
  renderBookingHistory();
  renderNotificationsList();
  renderAdminDashboard();
  renderAdminBookingsTable();
  loadAdminBookingDossier(appState.selectedAdminBookingRef);
  renderAdminInventory();
  renderAdminPackages();
  renderAdminClients();
  renderAdminBilling();
  initEventListeners();
});

/* ==========================================================================
   NAVIGATION & SCREEN MANAGEMENT
   ========================================================================== */

function navigateToScreen(screenId) {
  // Manage Navigation Headers (Hide header completely on Login screens for realistic webapp feel)
  const appHeader = document.getElementById('appHeader');
  const adminHeader = document.getElementById('adminHeader');
  const isAuthScreen = (screenId === 'login' || screenId === 'admin-login');

  if (appHeader) {
    if (isAuthScreen) {
      appHeader.classList.add('hidden');
    } else {
      appHeader.classList.remove('hidden');
    }
  }

  if (adminHeader) {
    if (screenId === 'admin-login') {
      adminHeader.classList.add('hidden');
    } else {
      adminHeader.classList.remove('hidden');
    }
  }

  // Update view visibility
  document.querySelectorAll('.screen-view').forEach(view => {
    view.classList.remove('active');
  });

  const targetView = document.getElementById(`screen-${screenId}`);
  if (targetView) {
    targetView.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Update top prototype helper bar buttons
  document.querySelectorAll('.proto-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-screen') === screenId);
  });

  // Update main header nav link active states
  document.querySelectorAll('.nav-link').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-screen') === screenId);
  });

  // Update admin top nav active items
  document.querySelectorAll('.admin-nav-item').forEach(item => {
    item.classList.toggle('active', item.getAttribute('data-screen') === screenId);
  });

  // Manage Admin Sub-Nav visibility
  const adminTopNav = document.getElementById('adminTopNav');
  const isAdminScreen = screenId.startsWith('admin-');
  if (adminTopNav) {
    if (isAdminScreen && screenId !== 'admin-login') {
      adminTopNav.classList.remove('hidden');
    } else {
      adminTopNav.classList.add('hidden');
    }
  }

  // Manage Stepper Progress Bar visibility (Client Arrangement Flow)
  const flowBar = document.getElementById('flowProgressBar');
  const inFlowScreens = [
    'packages', 'package-details', 'customize', 'schedule', 
    'arrangement-details', 'family-members', 'booking-summary', 
    'billing', 'digital-signoff'
  ];
  
  if (inFlowScreens.includes(screenId)) {
    flowBar.classList.remove('hidden');
    updateStepperProgress(screenId);
  } else {
    flowBar.classList.add('hidden');
  }

  // Hook screen-specific re-renders
  if (screenId === 'booking-summary') renderBookingSummary();
  if (screenId === 'billing') renderBillingTable();
  if (screenId === 'arrangement-tracking') renderTrackingTimeline();
  if (screenId === 'booking-history') renderBookingHistory();
  if (screenId === 'notifications') renderNotificationsList();
  if (screenId === 'family-members') renderFamilyMembers();
  if (screenId === 'admin-dashboard') renderAdminDashboard();
  if (screenId === 'admin-bookings') renderAdminBookingsTable();
  if (screenId === 'admin-booking-details') loadAdminBookingDossier(appState.selectedAdminBookingRef);
  if (screenId === 'admin-inventory') renderAdminInventory();
  if (screenId === 'admin-packages') renderAdminPackages();
  if (screenId === 'admin-clients') renderAdminClients();
  if (screenId === 'admin-billing') renderAdminBilling();

  // Close mobile drawer if open
  const drawer = document.getElementById('mobileDrawer');
  if (drawer) drawer.classList.remove('open');
}

function updateStepperProgress(currentScreen) {
  const steps = {
    'packages': 1,
    'package-details': 1,
    'customize': 2,
    'schedule': 3,
    'arrangement-details': 4,
    'family-members': 5,
    'booking-summary': 6,
    'billing': 6,
    'digital-signoff': 7
  };

  const currentStepNum = steps[currentScreen] || 1;
  const pkg = getSelectedPackage();
  const pkgNameEl = document.getElementById('stepperPkgName');
  if (pkgNameEl && pkg) pkgNameEl.textContent = pkg.tier;

  document.querySelectorAll('.step-item').forEach(item => {
    const stepVal = parseInt(item.getAttribute('data-step'), 10);
    item.classList.remove('active', 'completed');
    if (stepVal < currentStepNum) item.classList.add('completed');
    else if (stepVal === currentStepNum) item.classList.add('active');
  });

  const lines = [
    document.getElementById('line-1-2'),
    document.getElementById('line-2-3'),
    document.getElementById('line-3-4'),
    document.getElementById('line-4-5'),
    document.getElementById('line-5-6'),
    document.getElementById('line-6-7')
  ];

  lines.forEach((line, idx) => {
    if (line) line.classList.toggle('completed', currentStepNum > (idx + 1));
  });
}

function initNavigation() {
  document.querySelectorAll('.proto-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateToScreen(btn.getAttribute('data-screen'));
    });
  });

  document.querySelectorAll('[data-screen]').forEach(el => {
    if (!el.classList.contains('proto-btn')) {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        navigateToScreen(el.getAttribute('data-screen'));
      });
    }
  });

  const btnReset = document.getElementById('btnResetDemo');
  if (btnReset) btnReset.addEventListener('click', resetDemoData);

  const mobileToggle = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerCloseBtn');

  if (mobileToggle && mobileDrawer) {
    mobileToggle.addEventListener('click', () => mobileDrawer.classList.add('open'));
  }
  if (drawerClose && mobileDrawer) {
    drawerClose.addEventListener('click', () => mobileDrawer.classList.remove('open'));
  }
}

/* ==========================================================================
   AUTHENTICATION & USER STATE
   ========================================================================== */

function handleLogin() {
  appState.isLoggedIn = true;
  updateHeaderAuthState();
  showToast('Logged in successfully as Maria Santos');
  navigateToScreen('dashboard');
}

function handleLogout() {
  appState.isLoggedIn = false;
  updateHeaderAuthState();
  showToast('Logged out of arrangement portal');
  navigateToScreen('landing');
}

function handleAdminLogin() {
  appState.isAdminLoggedIn = true;
  showToast('Signed in as Senior Memorial Director Francis Carreon');
  navigateToScreen('admin-dashboard');
}

function updateHeaderAuthState() {
  const guestActions = document.getElementById('guestActions');
  const authActions = document.getElementById('authActions');
  if (appState.isLoggedIn) {
    guestActions.classList.add('hidden');
    authActions.classList.remove('hidden');
  } else {
    guestActions.classList.remove('hidden');
    authActions.classList.add('hidden');
  }
}

/* ==========================================================================
   PACKAGE & CUSTOMIZATION LOGIC (CLIENT)
   ========================================================================== */

function getSelectedPackage() {
  return packagesList.find(p => p.id === appState.selectedPackageId) || packagesList[1];
}

function navigateToPackageDetails(pkgId) {
  appState.selectedPackageId = pkgId;
  const pkg = getSelectedPackage();
  document.getElementById('detailPkgName').textContent = pkg.name;
  document.getElementById('detailPkgDesc').textContent = pkg.shortDesc;
  document.getElementById('detailPkgPrice').textContent = formatCurrency(pkg.price);

  const inclusionsContainer = document.getElementById('detailInclusionsList');
  if (inclusionsContainer) {
    inclusionsContainer.innerHTML = pkg.detailedInclusions.map(inc => `
      <div class="detail-inclusion-item">
        <div class="inclusion-dot"></div>
        <div>
          <strong>${inc.title}</strong>
          <p class="text-muted text-sm">${inc.desc}</p>
        </div>
      </div>
    `).join('');
  }
  navigateToScreen('package-details');
}

function startCustomizingPackage(pkgId) {
  appState.selectedPackageId = pkgId;
  const pkg = getSelectedPackage();
  document.getElementById('customizerHeading').textContent = `Customize ${pkg.tier} Package`;
  document.getElementById('calcBasePkgTitle').textContent = pkg.name;
  document.getElementById('calcBasePkgPrice').textContent = formatCurrency(pkg.price);
  renderAddons();
  updateCalculationSummary();
  navigateToScreen('customize');
}

function renderAddons() {
  const container = document.getElementById('addonsCardsContainer');
  if (!container) return;

  container.innerHTML = addonsList.map(addon => {
    const qty = appState.selectedAddons[addon.id] || 0;
    const isSelected = qty > 0;
    const isUnavailable = addon.stock <= 0 || addon.status === 'unavailable';
    const isLowStock = addon.status === 'low_stock' && addon.stock > 0;

    let badgeHtml = '';
    if (isUnavailable) {
      badgeHtml = `<span class="status-chip status-chip-unavailable">Unavailable (Out of Stock)</span>`;
    } else if (isLowStock) {
      badgeHtml = `<span class="status-chip status-chip-low">Low Stock (${addon.stock} left)</span>`;
    } else {
      badgeHtml = `<span class="status-chip status-chip-available">Available (${addon.stock} remaining)</span>`;
    }

    return `
      <div class="addon-card ${isSelected ? 'selected' : ''} ${isUnavailable ? 'disabled-addon' : ''}" id="addon-row-${addon.id}">
        <div class="addon-info-block">
          <div class="addon-name-row">
            <h3 class="addon-name">${addon.name}</h3>
            <span class="addon-price-tag">${formatCurrency(addon.price)}</span>
            ${badgeHtml}
          </div>
          <p class="addon-desc">${addon.desc}</p>
        </div>
        <div class="addon-controls-block">
          <div class="quantity-stepper">
            <button type="button" class="qty-btn" onclick="updateAddonQty('${addon.id}', -1)" ${qty === 0 ? 'disabled' : ''}>-</button>
            <span class="qty-value" id="qty-val-${addon.id}">${qty}</span>
            <button type="button" class="qty-btn" onclick="updateAddonQty('${addon.id}', 1)" ${(isUnavailable || qty >= addon.stock) ? 'disabled' : ''}>+</button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function updateAddonQty(addonId, delta) {
  const addon = addonsList.find(a => a.id === addonId);
  if (!addon) return;

  let currentQty = appState.selectedAddons[addonId] || 0;
  let newQty = currentQty + delta;

  if (newQty < 0) newQty = 0;
  if (newQty > addon.stock) newQty = addon.stock;

  if (newQty === 0) {
    delete appState.selectedAddons[addonId];
  } else {
    appState.selectedAddons[addonId] = newQty;
  }

  renderAddons();
  updateCalculationSummary();
  updateDashboardUI();
}

function calculateTotal() {
  const pkg = getSelectedPackage();
  let total = pkg.price;

  Object.entries(appState.selectedAddons).forEach(([addonId, qty]) => {
    const addon = addonsList.find(a => a.id === addonId);
    if (addon && qty > 0) {
      total += addon.price * qty;
    }
  });

  return total;
}

function updateCalculationSummary() {
  const pkg = getSelectedPackage();
  const baseEl = document.getElementById('calcBasePkgPrice');
  const baseTitleEl = document.getElementById('calcBasePkgTitle');
  const totalEl = document.getElementById('calcTotalPrice');
  const addonsContainer = document.getElementById('calcAddonsContainer');
  const recapTotalEl = document.getElementById('recapTotalNum');
  const recapAddonsCountEl = document.getElementById('recapAddonsCount');

  if (baseEl) baseEl.textContent = formatCurrency(pkg.price);
  if (baseTitleEl) baseTitleEl.textContent = pkg.name;

  const total = calculateTotal();
  if (totalEl) totalEl.textContent = formatCurrency(total);
  if (recapTotalEl) recapTotalEl.textContent = formatCurrency(total);

  if (addonsContainer) {
    const selectedEntries = Object.entries(appState.selectedAddons).filter(([_, qty]) => qty > 0);
    if (selectedEntries.length === 0) {
      addonsContainer.innerHTML = `<span class="text-xs text-muted">No additional add-ons selected yet.</span>`;
    } else {
      addonsContainer.innerHTML = selectedEntries.map(([addonId, qty]) => {
        const addon = addonsList.find(a => a.id === addonId);
        if (!addon) return '';
        return `
          <div class="calc-addon-line">
            <span class="calc-addon-name">${addon.name} ${qty > 1 ? `(x${qty})` : ''}</span>
            <span class="calc-addon-amt">${formatCurrency(addon.price * qty)}</span>
          </div>
        `;
      }).join('');
    }
  }

  if (recapAddonsCountEl) {
    const count = Object.values(appState.selectedAddons).reduce((a, b) => a + b, 0);
    recapAddonsCountEl.textContent = `${count} ${count === 1 ? 'add-on' : 'add-ons'} selected`;
  }
}

function proceedToSchedule() {
  updateScheduleScreenState();
  navigateToScreen('schedule');
}

/* ==========================================================================
   SCHEDULE & CONFLICT SELECTION LOGIC
   ========================================================================== */

function initCalendar() {
  const daysContainer = document.getElementById('calDaysContainer');
  if (!daysContainer) return;

  let html = '';
  html += `<div class="cal-day-cell disabled-date">30</div>`;
  html += `<div class="cal-day-cell disabled-date">31</div>`;

  for (let i = 1; i <= 30; i++) {
    const isSelected = i === 12;
    const isPast = i < 10;
    html += `
      <button type="button" class="cal-day-cell ${isSelected ? 'active' : ''} ${isPast ? 'disabled-date' : 'has-availability'}" 
              data-day="${i}" 
              onclick="selectCalendarDay(${i}, ${isPast})">
        ${i}
      </button>
    `;
  }

  daysContainer.innerHTML = html;
}

function selectCalendarDay(day, isPast) {
  if (isPast) {
    showToast('Past dates cannot be selected for memorial vigils.');
    return;
  }

  document.querySelectorAll('.cal-day-cell').forEach(cell => {
    cell.classList.remove('active');
    if (parseInt(cell.getAttribute('data-day'), 10) === day) {
      cell.classList.add('active');
    }
  });

  appState.schedule.date = `2026-09-${day < 10 ? '0' + day : day}`;
  appState.schedule.dateDisplay = `September ${day}, 2026`;
  document.getElementById('selectedDateDisplay').textContent = appState.schedule.dateDisplay;
  updateScheduleSummaryText();
  showToast(`Viewing date updated to September ${day}, 2026`);
}

function selectChapel(chapelId) {
  const chapel = CHAPELS_DATA.find(c => c.id === chapelId);
  if (!chapel || chapel.status === 'fully_booked') return;

  appState.schedule.chapelId = chapelId;
  appState.schedule.chapelName = chapel.name;

  document.querySelectorAll('.chapel-card').forEach(card => {
    card.classList.toggle('active', card.getAttribute('data-chapel-id') === chapelId);
  });

  if (chapel.bookedSlots && chapel.bookedSlots.includes(appState.schedule.timeSlot)) {
    showConflictState(chapel.name, appState.schedule.timeSlot);
  } else {
    dismissConflictBanner();
  }

  updateScheduleSummaryText();
}

function handleBookedChapelClick(chapelName) {
  showConflictModal(`${chapelName} is fully reserved for all memorial sessions on ${appState.schedule.dateDisplay}.`);
}

function selectTimeSlot(time, isBooked) {
  if (isBooked) {
    handleBookedSlotClick(time);
    return;
  }

  const chapel = CHAPELS_DATA.find(c => c.id === appState.schedule.chapelId);
  if (chapel && chapel.bookedSlots && chapel.bookedSlots.includes(time)) {
    showConflictState(chapel.name, time);
    return;
  }

  appState.schedule.timeSlot = time;
  document.querySelectorAll('.slot-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-time') === time);
  });

  dismissConflictBanner();
  updateScheduleSummaryText();
}

function handleBookedSlotClick(time) {
  showConflictState(appState.schedule.chapelName, time);
  showConflictModal(`${appState.schedule.chapelName} is already reserved for the ${time} service slot on ${appState.schedule.dateDisplay}.`);
}

function showConflictState(chapelName, time) {
  const banner = document.getElementById('conflictAlertBanner');
  const msg = document.getElementById('conflictMessage');
  if (banner && msg) {
    msg.textContent = `${chapelName} is already reserved for the selected time slot (${time} on ${appState.schedule.dateDisplay}). Please choose an available time slot or alternative chapel.`;
    banner.classList.remove('hidden');
  }
}

function dismissConflictBanner() {
  const banner = document.getElementById('conflictAlertBanner');
  if (banner) banner.classList.add('hidden');
}

function showConflictModal(customText) {
  const modal = document.getElementById('conflictModal');
  const textEl = document.getElementById('modalConflictText');
  if (textEl && customText) textEl.innerHTML = customText;
  if (modal) modal.classList.remove('hidden');
}

function closeConflictModal() {
  const modal = document.getElementById('conflictModal');
  if (modal) modal.classList.add('hidden');
}

function updateScheduleSummaryText() {
  const text = `${appState.schedule.dateDisplay} • ${appState.schedule.timeSlot} • ${appState.schedule.chapelName}`;
  const el = document.getElementById('schedSelectionSummaryText');
  if (el) el.textContent = text;
}

function updateScheduleScreenState() {
  updateScheduleSummaryText();
}

function proceedToArrangementDetails() {
  const pkg = getSelectedPackage();
  document.getElementById('formChapel').value = appState.schedule.chapelName;
  document.getElementById('recapPkg').textContent = `${pkg.tier} (${formatCurrency(pkg.price)})`;
  document.getElementById('recapChapel').textContent = appState.schedule.chapelName;
  document.getElementById('recapDate').textContent = `${appState.schedule.dateDisplay} (${appState.schedule.timeSlot})`;
  navigateToScreen('arrangement-details');
}

/* ==========================================================================
   ARRANGEMENT DETAILS & FORM SUBMISSION (CLIENT)
   ========================================================================== */

function handleArrangementSubmit() {
  const deceasedFullName = document.getElementById('deceasedFullName').value.trim();
  const deceasedDob = document.getElementById('deceasedDob').value;
  const deceasedDop = document.getElementById('deceasedDop').value;
  const relationship = document.getElementById('relationshipToDeceased').value;
  const contactPerson = document.getElementById('contactFullName').value.trim();
  const serviceType = document.getElementById('serviceType').value;
  const funeralLocation = document.getElementById('funeralLocation').value.trim();
  const additionalRequests = document.getElementById('additionalRequests').value.trim();

  if (!deceasedFullName || !contactPerson) {
    alert('Please fill out all required fields marked with *.');
    return;
  }

  appState.deceased.fullName = deceasedFullName;
  appState.deceased.dob = deceasedDob;
  appState.deceased.dop = deceasedDop;
  appState.deceased.relationship = relationship;
  appState.deceased.contactPerson = contactPerson;
  appState.deceased.serviceType = serviceType;
  appState.deceased.cemeteryLocation = funeralLocation;
  appState.deceased.specialRequests = additionalRequests;
  appState.status = 'Arrangement Review';

  const pkg = getSelectedPackage();
  document.getElementById('successDeceased').textContent = deceasedFullName;
  document.getElementById('successPkg').textContent = pkg.name;
  document.getElementById('successSched').textContent = `${appState.schedule.dateDisplay} • ${appState.schedule.timeSlot} • ${appState.schedule.chapelName}`;
  document.getElementById('successTotal').textContent = formatCurrency(calculateTotal());

  const successModal = document.getElementById('successModal');
  if (successModal) successModal.classList.remove('hidden');

  updateDashboardUI();
}

function closeSuccessAndGoToFamily() {
  const successModal = document.getElementById('successModal');
  if (successModal) successModal.classList.add('hidden');
  navigateToScreen('family-members');
}

function resumeActiveArrangement() {
  if (appState.digitalSignoff.isSigned) {
    navigateToScreen('arrangement-tracking');
  } else {
    proceedToArrangementDetails();
  }
}

/* ==========================================================================
   PHASE 2: FAMILY, BILLING, SIGNOFF, TRACKING
   ========================================================================== */

function renderFamilyMembers() {
  const container = document.getElementById('familyMembersList');
  if (!container) return;

  container.innerHTML = appState.familyMembers.map(member => {
    let statusClass = 'status-chip-available';
    if (member.approvalStatus === 'Pending Review') statusClass = 'status-chip-low';
    if (member.approvalStatus === 'Invited') statusClass = 'status-chip-booked';

    return `
      <div class="family-member-card">
        <div class="fam-member-info">
          <div class="fam-avatar">${member.avatar}</div>
          <div class="fam-details">
            <strong>${member.name}</strong>
            <span>${member.relationship} • ${member.location}</span>
            <span class="text-xs text-muted">${member.email}</span>
          </div>
        </div>
        <div class="fam-badge-col">
          <span class="fam-role-badge">${member.role}</span>
          <span class="status-chip ${statusClass}">${member.approvalStatus}</span>
        </div>
      </div>
    `;
  }).join('');
}

function openInviteModal() {
  const modal = document.getElementById('inviteFamilyModal');
  if (modal) modal.classList.remove('hidden');
}

function closeInviteModal() {
  const modal = document.getElementById('inviteFamilyModal');
  if (modal) modal.classList.add('hidden');
}

function handleSendFamilyInvite() {
  const name = document.getElementById('invName').value.trim();
  const email = document.getElementById('invEmail').value.trim();
  const relationship = document.getElementById('invRel').value;
  const role = document.getElementById('invRole').value;

  if (!name || !email) return;
  const initials = name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

  appState.familyMembers.push({
    id: `fam-${Date.now()}`,
    name: name,
    email: email,
    role: role,
    relationship: relationship,
    location: 'Invited via Email',
    status: 'Invited',
    avatar: initials || 'FM',
    canEdit: role === 'Co-Arranger',
    approvalStatus: 'Invited'
  });

  closeInviteModal();
  renderFamilyMembers();
  showToast(`Invitation sent to ${name} (${email})`);
}

function postFamilyComment() {
  const input = document.getElementById('familyCommentInput');
  const val = input ? input.value.trim() : '';
  if (!val) return;

  const stream = document.querySelector('.family-activity-stream');
  if (stream) {
    const newBubble = document.createElement('div');
    newBubble.className = 'activity-bubble';
    newBubble.innerHTML = `
      <div class="activity-sender">
        <strong>Maria Santos (You)</strong>
        <span class="text-xs text-muted">Just now</span>
      </div>
      <p class="activity-msg">"${val}"</p>
    `;
    stream.prepend(newBubble);
    input.value = '';
    showToast('Family note shared with collaborators.');
  }
}

function renderBookingSummary() {
  const pkg = getSelectedPackage();
  const total = calculateTotal();

  const dName = document.getElementById('sumDeceasedName');
  const dDop = document.getElementById('sumDeceasedDop');
  const dContact = document.getElementById('sumContactName');
  const dCemetery = document.getElementById('sumCemetery');

  if (dName) dName.textContent = appState.deceased.fullName;
  if (dDop) dDop.textContent = appState.deceased.dop || 'August 16, 2026';
  if (dContact) dContact.textContent = `${appState.deceased.contactPerson} (${appState.deceased.relationship})`;
  if (dCemetery) dCemetery.textContent = appState.deceased.cemeteryLocation;

  const pName = document.getElementById('sumPkgName');
  const pPrice = document.getElementById('sumPkgPrice');
  const pInclusions = document.getElementById('sumInclusionsList');

  if (pName) pName.textContent = pkg.name;
  if (pPrice) pPrice.textContent = formatCurrency(pkg.price);
  if (pInclusions) {
    pInclusions.innerHTML = pkg.inclusions.map(inc => `
      <li><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> ${inc}</li>
    `).join('');
  }

  const sumAddons = document.getElementById('sumAddonsList');
  let addonsSubtotal = 0;
  if (sumAddons) {
    const selectedEntries = Object.entries(appState.selectedAddons).filter(([_, qty]) => qty > 0);
    if (selectedEntries.length === 0) {
      sumAddons.innerHTML = `<span class="text-xs text-muted">No optional add-ons selected.</span>`;
    } else {
      sumAddons.innerHTML = selectedEntries.map(([addonId, qty]) => {
        const addon = addonsList.find(a => a.id === addonId);
        if (!addon) return '';
        const itemTotal = addon.price * qty;
        addonsSubtotal += itemTotal;
        return `
          <div class="sum-addon-row">
            <div>
              <strong>${addon.name}</strong>
              <span class="text-xs text-muted block">Quantity: ${qty}</span>
            </div>
            <strong class="text-navy">${formatCurrency(itemTotal)}</strong>
          </div>
        `;
      }).join('');
    }
  }

  const sChapel = document.getElementById('sumChapelName');
  const sDate = document.getElementById('sumServiceDate');
  if (sChapel) sChapel.textContent = appState.schedule.chapelName;
  if (sDate) sDate.textContent = `${appState.schedule.dateDisplay} at ${appState.schedule.timeSlot}`;

  const sideBase = document.getElementById('sumSideBase');
  const sideAddons = document.getElementById('sumSideAddons');
  const sideTotal = document.getElementById('sumSideTotal');

  if (sideBase) sideBase.textContent = formatCurrency(pkg.price);
  if (sideAddons) sideAddons.textContent = formatCurrency(addonsSubtotal);
  if (sideTotal) sideTotal.textContent = formatCurrency(total);
}

function renderBillingTable() {
  const pkg = getSelectedPackage();
  const tbody = document.getElementById('billItemsTableBody');
  if (!tbody) return;

  let rowsHtml = '';
  let addonsSum = 0;

  rowsHtml += `
    <tr>
      <td>
        <strong>${pkg.name}</strong>
        <p class="text-xs text-muted">${pkg.shortDesc} (Includes casket & ${pkg.viewingDays} days viewing)</p>
      </td>
      <td><span class="status-chip status-chip-available">Foundation Service</span></td>
      <td class="text-center">1</td>
      <td class="text-right">${formatCurrency(pkg.price)}</td>
      <td class="text-right font-bold text-navy">${formatCurrency(pkg.price)}</td>
    </tr>
  `;

  Object.entries(appState.selectedAddons).forEach(([addonId, qty]) => {
    const addon = addonsList.find(a => a.id === addonId);
    if (addon && qty > 0) {
      const lineTotal = addon.price * qty;
      addonsSum += lineTotal;
      rowsHtml += `
        <tr>
          <td>
            <strong>${addon.name}</strong>
            <p class="text-xs text-muted">${addon.desc}</p>
          </td>
          <td><span class="status-chip status-chip-low">Custom Add-on</span></td>
          <td class="text-center">${qty}</td>
          <td class="text-right">${formatCurrency(addon.price)}</td>
          <td class="text-right font-bold text-navy">${formatCurrency(lineTotal)}</td>
        </tr>
      `;
    }
  });

  tbody.innerHTML = rowsHtml;
  const total = pkg.price + addonsSum;
  document.getElementById('billPkgSubtotal').textContent = formatCurrency(pkg.price);
  document.getElementById('billAddonsSubtotal').textContent = formatCurrency(addonsSum);
  document.getElementById('billGrandTotal').textContent = formatCurrency(total);
  document.getElementById('billDeceasedName').textContent = appState.deceased.fullName;
  document.getElementById('billArrangerName').textContent = appState.user.name;
}

function printBillingStatement() {
  window.print();
}

function initSignatureCanvas() {
  sigCanvas = document.getElementById('signatureCanvas');
  if (!sigCanvas) return;

  sigCtx = sigCanvas.getContext('2d');
  sigCtx.lineWidth = 2.5;
  sigCtx.lineCap = 'round';
  sigCtx.strokeStyle = '#151E27';

  sigCanvas.addEventListener('mousedown', startDrawing);
  sigCanvas.addEventListener('mousemove', draw);
  sigCanvas.addEventListener('mouseup', stopDrawing);
  sigCanvas.addEventListener('mouseleave', stopDrawing);
}

function startDrawing(e) {
  isDrawing = true;
  const rect = sigCanvas.getBoundingClientRect();
  sigCtx.beginPath();
  sigCtx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function draw(e) {
  if (!isDrawing) return;
  const rect = sigCanvas.getBoundingClientRect();
  sigCtx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
  sigCtx.stroke();
}

function stopDrawing() { isDrawing = false; }

function clearSignatureCanvas() {
  if (sigCtx && sigCanvas) sigCtx.clearRect(0, 0, sigCanvas.width, sigCanvas.height);
}

function switchSigTab(mode) {
  const typeTab = document.getElementById('tabTypeSig');
  const drawTab = document.getElementById('tabDrawSig');
  const typeBlock = document.getElementById('sigTypeModeBlock');
  const drawBlock = document.getElementById('sigDrawModeBlock');

  if (mode === 'type') {
    typeTab.classList.add('active');
    drawTab.classList.remove('active');
    typeBlock.classList.remove('hidden');
    drawBlock.classList.add('hidden');
    appState.digitalSignoff.signatureType = 'typed';
  } else {
    drawTab.classList.add('active');
    typeTab.classList.remove('active');
    drawBlock.classList.remove('hidden');
    typeBlock.classList.add('hidden');
    appState.digitalSignoff.signatureType = 'drawn';
  }
}

function updateSignaturePreview(name) {
  const el = document.getElementById('cursiveSigDisplay');
  if (el) el.textContent = name || 'Maria S. Santos';
}

function executeDigitalSignoff() {
  const termsChecked = document.getElementById('agreeTermsCheck').checked;
  if (!termsChecked) {
    alert('Please agree to the arrangement terms and conditions to proceed.');
    return;
  }

  const typedName = document.getElementById('sigTypedInput').value.trim();
  appState.digitalSignoff.isSigned = true;
  appState.digitalSignoff.signedByName = typedName || 'Maria Santos';
  appState.digitalSignoff.signDate = 'September 10, 2026';
  appState.status = 'Confirmed & Locked';

  NOTIFICATIONS_DATA.unshift({
    id: `notif-${Date.now()}`,
    type: 'signoff',
    title: 'Digital Sign-off Completed',
    desc: `Arrangement signed and confirmed by ${appState.digitalSignoff.signedByName}.`,
    time: 'Just now',
    isUnread: true
  });

  updateDashboardUI();
  showToast('Arrangement digitally authorized and locked.');
  navigateToScreen('confirmation');
}

function renderTrackingTimeline() {
  const container = document.getElementById('trackingTimelineContainer');
  if (!container) return;

  container.innerHTML = INITIAL_TRACKING_TIMELINE.map(item => {
    let iconClass = 'track-upcoming';
    let iconContent = `<span>${item.step}</span>`;

    if (item.status === 'completed') {
      iconClass = 'track-completed';
      iconContent = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (item.status === 'in_progress') {
      iconClass = 'track-current';
      iconContent = `<span>${item.step}</span>`;
    }

    return `
      <div class="tracking-step-node">
        <div class="track-node-icon ${iconClass}">${iconContent}</div>
        <div class="track-step-body">
          <div class="flex-between">
            <h4 class="track-step-title">${item.title}</h4>
            <span class="track-step-date">${item.date}</span>
          </div>
          <p class="track-step-note">${item.note}</p>
          <span class="track-step-loc">📍 Location: ${item.location}</span>
        </div>
      </div>
    `;
  }).join('');
}

function renderBookingHistory() {
  const container = document.getElementById('bookingHistoryContainer');
  if (!container) return;

  container.innerHTML = BOOKING_HISTORY_DATA.map(item => {
    const isCur = item.isCurrent;
    return `
      <div class="history-card-item">
        <div class="history-main-info">
          <div class="flex-items-center gap-2 mb-1">
            <span class="badge-ref">${item.bookingRef}</span>
            <span class="status-chip ${isCur ? 'status-chip-available' : 'status-chip-booked'}">${item.status}</span>
          </div>
          <strong>${item.deceasedName}</strong>
          <p>${item.packageTier} • ${item.chapel} • Service: ${item.serviceDate}</p>
          <span class="text-xs text-muted block">Final Resting: ${item.cemetery}</span>
        </div>
        <div class="text-right">
          <span class="text-xs text-muted block">Total Amount:</span>
          <strong class="text-lg font-bold text-navy">${formatCurrency(item.totalAmount)}</strong>
          <div class="mt-2">
            <button class="btn btn-outline-subtle btn-sm" onclick="navigateToScreen('${isCur ? 'arrangement-tracking' : 'billing'}')">
              ${isCur ? 'Track Live Service' : 'View Past Statement'}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderNotificationsList() {
  const container = document.getElementById('notificationsFullList');
  const dashContainer = document.getElementById('dashTimelineList');

  if (container) {
    container.innerHTML = NOTIFICATIONS_DATA.map(notif => `
      <div class="notif-full-item ${notif.isUnread ? 'unread' : ''}">
        <div class="notif-item-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
        </div>
        <div class="notif-item-body">
          <strong>${notif.title}</strong>
          <p>${notif.desc}</p>
          <span class="notif-item-time">${notif.time}</span>
        </div>
      </div>
    `).join('');
  }

  if (dashContainer) {
    dashContainer.innerHTML = NOTIFICATIONS_DATA.slice(0, 3).map(notif => `
      <div class="timeline-item">
        <div class="timeline-dot"></div>
        <div class="timeline-content">
          <p class="timeline-msg"><strong>${notif.title}:</strong> ${notif.desc}</p>
          <span class="timeline-time">${notif.time}</span>
        </div>
      </div>
    `).join('');
  }
}

function markAllNotifsRead() {
  NOTIFICATIONS_DATA.forEach(n => n.isUnread = false);
  renderNotificationsList();
  showToast('All notifications marked as read.');
}

function saveProfileSettings() {
  const name = document.getElementById('profName').value.trim();
  const email = document.getElementById('profEmail').value.trim();
  const phone = document.getElementById('profPhone').value.trim();

  appState.user.name = name;
  appState.user.email = email;
  appState.user.phone = phone;

  document.querySelectorAll('.user-name').forEach(el => el.textContent = name);
  showToast('Client profile updated.');
}

/* ==========================================================================
   PHASE 3: ADMIN PORTAL LOGIC (Dashboard, Bookings, Dossier, Calendar)
   ========================================================================== */

function renderAdminDashboard() {
  const tbody = document.getElementById('adminDashBookingsTbody');
  if (!tbody) return;

  tbody.innerHTML = adminBookings.slice(0, 4).map(b => `
    <tr>
      <td><span class="badge-ref">${b.ref}</span></td>
      <td><strong>${b.deceasedName}</strong></td>
      <td>${b.arrangerName} <span class="text-xs text-muted block">${b.arrangerPhone}</span></td>
      <td>${b.packageTier} <span class="text-xs text-sage block">${b.chapelName}</span></td>
      <td>${b.serviceStartDate}</td>
      <td>
        <strong>${formatCurrency(b.totalAmount)}</strong>
        <span class="status-chip ${b.status.includes('Active') || b.status.includes('Setup') ? 'status-chip-available' : 'status-chip-low'} block mt-1">${b.status}</span>
      </td>
      <td class="text-right">
        <button class="btn btn-outline-subtle btn-sm" onclick="navigateToAdminBookingDetails('${b.ref}')">Dossier</button>
      </td>
    </tr>
  `).join('');
}

function renderAdminBookingsTable() {
  const tbody = document.getElementById('adminFullBookingsTbody');
  if (!tbody) return;

  const searchVal = (document.getElementById('adminBookingSearch')?.value || '').toLowerCase().trim();

  const filtered = adminBookings.filter(b => {
    let matchesPill = true;
    if (activeBookingFilter === 'active') {
      matchesPill = b.status.includes('Active') || b.status.includes('Setup') || b.status.includes('In Progress');
    } else if (activeBookingFilter === 'pending') {
      matchesPill = b.status.includes('Pending') || b.signoffStatus.includes('Pending');
    } else if (activeBookingFilter === 'completed') {
      matchesPill = b.status.includes('Completed');
    }

    const matchesSearch = !searchVal || 
      b.deceasedName.toLowerCase().includes(searchVal) ||
      b.arrangerName.toLowerCase().includes(searchVal) ||
      b.ref.toLowerCase().includes(searchVal) ||
      b.chapelName.toLowerCase().includes(searchVal);

    return matchesPill && matchesSearch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="8" class="text-center text-muted p-4">No matching parlor records found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(b => `
    <tr>
      <td><span class="badge-ref">${b.ref}</span></td>
      <td>
        <strong class="text-navy font-serif text-base">${b.deceasedName}</strong>
        <span class="text-xs text-muted block">Passing: ${b.dop}</span>
      </td>
      <td>
        <strong>${b.arrangerName}</strong>
        <span class="text-xs text-muted block">${b.relationship} • ${b.arrangerPhone}</span>
      </td>
      <td>
        <strong>${b.packageTier}</strong>
        <span class="text-xs text-sage block">${b.chapelName}</span>
      </td>
      <td>
        <span>Vigil: ${b.viewingDuration}</span>
        <span class="text-xs text-muted block">Interment: ${b.intermentDate}</span>
      </td>
      <td>
        <strong>${formatCurrency(b.totalAmount)}</strong>
        <span class="text-xs ${b.balanceDue > 0 ? 'text-gold' : 'text-sage'} block">
          ${b.balanceDue > 0 ? `Bal: ${formatCurrency(b.balanceDue)}` : 'Fully Settled'}
        </span>
      </td>
      <td>
        <span class="status-chip ${b.status.includes('Active') || b.status.includes('Setup') ? 'status-chip-available' : (b.status.includes('Completed') ? 'status-chip-booked' : 'status-chip-low')}">
          ${b.status}
        </span>
      </td>
      <td class="text-right">
        <button class="btn btn-primary btn-sm" onclick="navigateToAdminBookingDetails('${b.ref}')">Inspect</button>
      </td>
    </tr>
  `).join('');
}

function setAdminBookingFilter(filterKey) {
  activeBookingFilter = filterKey;
  document.querySelectorAll('.filter-pill-btn').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-filter') === filterKey);
  });
  renderAdminBookingsTable();
}

function filterAdminBookings() {
  renderAdminBookingsTable();
}

function navigateToAdminBookingDetails(bookingRef) {
  appState.selectedAdminBookingRef = bookingRef;
  loadAdminBookingDossier(bookingRef);
  navigateToScreen('admin-booking-details');
}

function loadAdminBookingDossier(bookingRef) {
  const booking = adminBookings.find(b => b.ref === bookingRef) || adminBookings[0];
  if (!booking) return;

  document.getElementById('dossierRef').textContent = booking.ref;
  document.getElementById('dossierDeceasedName').textContent = booking.deceasedName;
  document.getElementById('dossierDop').textContent = booking.dop;
  document.getElementById('dossierArranger').textContent = `${booking.arrangerName} (${booking.relationship})`;

  const stageSelect = document.getElementById('dossierStageSelect');
  if (stageSelect) {
    if (booking.status.includes('Setup')) stageSelect.value = 'Chapel Setup & Floral Placement (Active)';
    else if (booking.status.includes('Active')) stageSelect.value = 'Memorial Viewing Vigil';
    else if (booking.status.includes('Completed')) stageSelect.value = 'Completed & Interred';
  }

  document.getElementById('dossierChapel').textContent = booking.chapelName;
  document.getElementById('dossierViewingPeriod').textContent = booking.viewingDuration;
  document.getElementById('dossierIntermentTime').textContent = `${booking.intermentDate} at ${booking.intermentTime}`;
  document.getElementById('dossierCemetery').textContent = booking.cemetery;

  const allocList = document.getElementById('dossierAllocatedList');
  if (allocList) {
    let allocHtml = `
      <div class="allocated-item-row">
        <strong>${booking.packageTier} (Base Services & Casket)</strong>
        <span>1 Unit</span>
      </div>
    `;
    if (booking.addons && booking.addons.length > 0) {
      booking.addons.forEach(ad => {
        allocHtml += `
          <div class="allocated-item-row">
            <span>${ad.name}</span>
            <span>${ad.qty} Unit (${formatCurrency(ad.price * ad.qty)})</span>
          </div>
        `;
      });
    }
    allocList.innerHTML = allocHtml;
  }

  document.getElementById('dossierSpecialRequests').textContent = `"${booking.specialRequests}"`;
  document.getElementById('dossierTotal').textContent = formatCurrency(booking.totalAmount);
  document.getElementById('dossierDepositPaid').textContent = formatCurrency(booking.depositPaid);
  document.getElementById('dossierBalanceDue').textContent = formatCurrency(booking.balanceDue);
}

function updateDossierStage() {
  const stage = document.getElementById('dossierStageSelect').value;
  const staff = document.getElementById('dossierAssignedStaff').value;
  const booking = adminBookings.find(b => b.ref === appState.selectedAdminBookingRef);
  
  if (booking) {
    booking.status = stage;
    booking.assignedStaff = staff;
  }

  showToast(`Arrangement stage updated to: ${stage}`);
  renderAdminDashboard();
  renderAdminBookingsTable();
}

function markDepositCollected() {
  const booking = adminBookings.find(b => b.ref === appState.selectedAdminBookingRef);
  if (booking) {
    booking.depositPaid = booking.totalAmount;
    booking.balanceDue = 0;
    booking.paymentStatus = 'Fully Settled';
    loadAdminBookingDossier(booking.ref);
    renderAdminBilling();
    showToast(`Final settlement payment recorded for ${booking.deceasedName}.`);
  }
}

function addCareLogEntry() {
  const input = document.getElementById('newCareLogInput');
  const val = input ? input.value.trim() : '';
  if (!val) return;

  const container = document.querySelector('.care-log-list');
  if (container) {
    const item = document.createElement('div');
    item.className = 'care-log-item mt-3';
    item.innerHTML = `
      <span class="text-xs text-muted block">Today • Memorial Director Francis Carreon</span>
      <p class="text-xs text-secondary mt-1">${val}</p>
    `;
    container.appendChild(item);
    input.value = '';
    showToast('Internal administrative care log added.');
  }
}

function openWalkinModal() {
  const m = document.getElementById('walkinBookingModal');
  if (m) m.classList.remove('hidden');
}

function closeWalkinModal() {
  const m = document.getElementById('walkinBookingModal');
  if (m) m.classList.add('hidden');
}

function handleCreateWalkinBooking() {
  const dec = document.getElementById('walkDeceased').value.trim();
  const arr = document.getElementById('walkArranger').value.trim();
  const pkg = document.getElementById('walkPkg').value;
  const chapel = document.getElementById('walkChapel').value;

  if (!dec || !arr) return;

  const ref = `RSY-2026-0915-${Math.floor(10 + Math.random() * 89)}`;
  const price = pkg.includes('Premium') ? 75000 : (pkg.includes('Traditional') ? 55000 : 35000);

  adminBookings.unshift({
    ref: ref,
    invoiceRef: `INV-2026-0915-${Math.floor(10 + Math.random() * 89)}`,
    deceasedName: dec,
    dob: '1955-06-12',
    dop: '2026-08-17',
    arrangerName: arr,
    arrangerPhone: '+63 917 000 1111',
    arrangerEmail: 'family@email.com',
    relationship: 'Family Member',
    packageTier: pkg,
    basePrice: price,
    addons: [],
    totalAmount: price,
    depositPaid: price * 0.3,
    balanceDue: price * 0.7,
    chapelId: chapel.includes('A') ? 'chapel-a' : 'chapel-c',
    chapelName: chapel,
    serviceStartDate: '2026-09-15',
    serviceStartTime: '10:00 AM',
    viewingDuration: '4 Days (Sept 15 - 18, 2026)',
    intermentDate: '2026-09-19',
    intermentTime: '11:00 AM',
    cemetery: 'Loyola Memorial Park, Marikina City',
    assignedStaff: 'Francis Carreon',
    status: 'In Progress (Intake)',
    signoffStatus: 'Walk-In Verified',
    paymentStatus: 'Partially Paid (Deposit Received)',
    documents: { deathCertificate: 'Submitted', burialPermit: 'In Process', transferPermit: 'Approved' },
    specialRequests: 'Walk-in registration accommodated at QC office.'
  });

  closeWalkinModal();
  renderAdminDashboard();
  renderAdminBookingsTable();
  renderAdminBilling();
  showToast(`Walk-in arrangement registered for ${dec} (${ref}).`);
}

function handleAdminSlotClick(chapelName, dateStr) {
  const modal = document.getElementById('adminCalendarModal');
  const title = document.getElementById('adminCalModalTitle');
  const desc = document.getElementById('adminCalModalDesc');

  if (title) title.textContent = `${chapelName} — ${dateStr}, 2026`;
  if (desc) {
    desc.innerHTML = `
      This facility slot in <strong>${chapelName}</strong> is available with zero conflicting bookings. 
      You may register a new walk-in arrangement or schedule a private family memorial vigil.
    `;
  }
  if (modal) modal.classList.remove('hidden');
}

function openScheduleReservationModal() {
  handleAdminSlotClick('Chapel C (Grace)', 'Sept 15');
}

function closeAdminCalModal() {
  const modal = document.getElementById('adminCalendarModal');
  if (modal) modal.classList.add('hidden');
}

/* ==========================================================================
   PHASE 4: ADMIN MANAGEMENT (Inventory, Packages, Clients, Billing, Settings)
   ========================================================================== */

// Screen 23: Inventory Management
function renderAdminInventory() {
  const tbody = document.getElementById('adminInventoryTbody');
  if (!tbody) return;

  const searchVal = (document.getElementById('inventorySearch')?.value || '').toLowerCase().trim();

  const filtered = adminInventory.filter(item => {
    let matchesPill = true;
    if (activeInvFilter === 'caskets') matchesPill = item.category.includes('Caskets');
    else if (activeInvFilter === 'florals') matchesPill = item.category.includes('Florals');
    else if (activeInvFilter === 'low') matchesPill = item.status === 'Low Stock' || item.status === 'Out of Stock';

    const matchesSearch = !searchVal || 
      item.name.toLowerCase().includes(searchVal) ||
      item.sku.toLowerCase().includes(searchVal) ||
      item.category.toLowerCase().includes(searchVal);

    return matchesPill && matchesSearch;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="text-center text-muted p-4">No matching inventory items found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(item => `
    <tr>
      <td>
        <strong class="text-navy">${item.name}</strong>
        <span class="badge-ref block text-xs mt-1">${item.sku}</span>
      </td>
      <td>${item.category}</td>
      <td class="text-right font-bold">${formatCurrency(item.unitPrice)}</td>
      <td class="text-center"><strong class="text-base">${item.stock}</strong></td>
      <td class="text-center text-muted">${item.allocated} units</td>
      <td>
        <span class="status-chip ${item.status === 'In Stock' ? 'status-chip-available' : (item.status === 'Low Stock' ? 'status-chip-low' : 'status-chip-booked')}">
          ${item.status}
        </span>
      </td>
      <td class="text-right">
        <div class="quantity-stepper" style="display:inline-flex;">
          <button type="button" class="qty-btn" onclick="adjustInventoryStock('${item.id}', -1)">-</button>
          <span class="qty-value">${item.stock}</span>
          <button type="button" class="qty-btn" onclick="adjustInventoryStock('${item.id}', 1)">+</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function adjustInventoryStock(itemId, delta) {
  const item = adminInventory.find(i => i.id === itemId);
  if (!item) return;

  item.stock = Math.max(0, item.stock + delta);
  if (item.stock === 0) item.status = 'Out of Stock';
  else if (item.stock <= item.minThreshold) item.status = 'Low Stock';
  else item.status = 'In Stock';

  renderAdminInventory();
  showToast(`Inventory updated: ${item.name} is now ${item.stock} units (${item.status}).`);
}

function setInventoryFilter(filterKey) {
  activeInvFilter = filterKey;
  document.querySelectorAll('[data-inv-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-inv-filter') === filterKey);
  });
  renderAdminInventory();
}

function filterInventoryTable() {
  renderAdminInventory();
}

function openAddInventoryModal() {
  const m = document.getElementById('addInventoryModal');
  if (m) m.classList.remove('hidden');
}

function closeAddInventoryModal() {
  const m = document.getElementById('addInventoryModal');
  if (m) m.classList.add('hidden');
}

function handleAddInventoryItem() {
  const name = document.getElementById('newInvName').value.trim();
  const cat = document.getElementById('newInvCat').value;
  const price = parseFloat(document.getElementById('newInvPrice').value) || 0;
  const qty = parseInt(document.getElementById('newInvQty').value, 10) || 1;
  const min = parseInt(document.getElementById('newInvMin').value, 10) || 2;

  if (!name || price <= 0) return;

  const sku = `SKU-${cat.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;

  adminInventory.unshift({
    id: `inv-${Date.now()}`,
    sku: sku,
    name: name,
    category: cat,
    unitPrice: price,
    stock: qty,
    allocated: 0,
    minThreshold: min,
    status: qty <= min ? 'Low Stock' : 'In Stock'
  });

  closeAddInventoryModal();
  renderAdminInventory();
  showToast(`New stock item "${name}" registered successfully.`);
}

// Screen 24: Package Management
function renderAdminPackages() {
  const grid = document.getElementById('adminPackagesListGrid');
  if (!grid) return;

  grid.innerHTML = packagesList.map(pkg => `
    <div class="package-admin-card">
      <div class="pkg-admin-header">
        <div>
          <span class="section-tag">${pkg.tier} Tier</span>
          <h3 class="font-serif text-2xl text-navy">${pkg.name}</h3>
        </div>
        <span class="badge-count">${pkg.activeBookingsCount} Active</span>
      </div>

      <div class="form-group">
        <label class="form-label text-xs">Standard Price (PHP ₱)</label>
        <div class="pkg-price-edit-row">
          <input type="number" id="pkg-price-input-${pkg.id}" class="form-control pkg-price-input" value="${pkg.price}">
          <button class="btn btn-secondary btn-sm" onclick="savePackagePrice('${pkg.id}')">Save</button>
        </div>
      </div>

      <div class="form-group mb-2">
        <label class="form-label text-xs">Viewing Duration Included</label>
        <input type="text" class="form-control text-sm" value="${pkg.viewingDays} Days Standard Viewing" readonly>
      </div>

      <div class="mt-3">
        <label class="form-label text-xs font-bold text-muted">Standard Inclusions (${pkg.inclusions.length}):</label>
        <ul class="pkg-inclusions-list text-xs mt-2">
          ${pkg.inclusions.map(inc => `<li><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg> ${inc}</li>`).join('')}
        </ul>
      </div>
    </div>
  `).join('');
}

function savePackagePrice(pkgId) {
  const input = document.getElementById(`pkg-price-input-${pkgId}`);
  const newPrice = parseFloat(input?.value) || 0;
  const pkg = packagesList.find(p => p.id === pkgId);

  if (pkg && newPrice > 0) {
    pkg.price = newPrice;
    renderAdminPackages();
    showToast(`${pkg.name} price updated to ${formatCurrency(newPrice)}.`);
  }
}

// Screen 25: Client Directory
function renderAdminClients() {
  const tbody = document.getElementById('adminClientsTbody');
  if (!tbody) return;

  const searchVal = (document.getElementById('clientSearchInput')?.value || '').toLowerCase().trim();

  const filtered = adminClients.filter(c => {
    return !searchVal ||
      c.name.toLowerCase().includes(searchVal) ||
      c.email.toLowerCase().includes(searchVal) ||
      c.phone.toLowerCase().includes(searchVal) ||
      c.idNumber.toLowerCase().includes(searchVal);
  });

  tbody.innerHTML = filtered.map(c => `
    <tr>
      <td>
        <strong class="text-navy text-base">${c.name}</strong>
        <span class="text-xs text-muted block">${c.bookingsCount} Lifetime Arrangement(s)</span>
      </td>
      <td>
        <span>${c.phone}</span>
        <span class="text-xs text-muted block">${c.email} • ${c.location}</span>
      </td>
      <td>
        <span class="status-chip ${c.idStatus.includes('Verified') ? 'status-chip-available' : 'status-chip-low'}">
          ${c.idStatus}
        </span>
        <span class="text-xs text-muted block mt-1">${c.idNumber}</span>
      </td>
      <td>
        <strong class="text-sage text-xs">${c.activeArrangement}</strong>
      </td>
      <td class="text-right font-bold text-navy">${formatCurrency(c.totalSpend)}</td>
      <td class="text-right font-bold ${c.outstandingBalance > 0 ? 'text-gold' : 'text-sage'}">
        ${c.outstandingBalance > 0 ? formatCurrency(c.outstandingBalance) : '₱0 (Clear)'}
      </td>
      <td class="text-right">
        <button class="btn btn-outline-subtle btn-sm" onclick="showToast('Arranger communication channel opened for ${c.name}.')">Contact</button>
      </td>
    </tr>
  `).join('');
}

function filterAdminClients() {
  renderAdminClients();
}

// Screen 26: Master Billing Ledger
function renderAdminBilling() {
  const tbody = document.getElementById('adminInvoicesTbody');
  if (!tbody) return;

  const filtered = adminBookings.filter(b => {
    if (activeBillFilter === 'partial') return b.balanceDue > 0;
    if (activeBillFilter === 'settled') return b.balanceDue === 0;
    return true;
  });

  tbody.innerHTML = filtered.map(b => `
    <tr>
      <td>
        <span class="badge-ref">${b.invoiceRef || 'INV-2026'}</span>
        <span class="text-xs text-muted block mt-1">Ref: ${b.ref}</span>
      </td>
      <td>
        <strong class="text-navy">${b.deceasedName}</strong>
        <span class="text-xs text-muted block">Billed: ${b.arrangerName} (${b.relationship})</span>
      </td>
      <td><strong>${b.packageTier}</strong></td>
      <td class="text-right font-bold text-navy">${formatCurrency(b.totalAmount)}</td>
      <td class="text-right text-sage font-bold">${formatCurrency(b.depositPaid)}</td>
      <td class="text-right text-gold font-bold">${b.balanceDue > 0 ? formatCurrency(b.balanceDue) : '₱0 (Settled)'}</td>
      <td>
        <span class="status-chip ${b.paymentStatus.includes('Settled') ? 'status-chip-available' : 'status-chip-low'}">
          ${b.paymentStatus}
        </span>
      </td>
      <td class="text-right">
        <button class="btn btn-outline-subtle btn-sm" onclick="printBillingStatement()">Receipt</button>
      </td>
    </tr>
  `).join('');
}

function setAdminBillFilter(filterKey) {
  activeBillFilter = filterKey;
  document.querySelectorAll('[data-bill-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-bill-filter') === filterKey);
  });
  renderAdminBilling();
}

function openPaymentRecordModal() {
  const select = document.getElementById('paySelectBooking');
  if (select) {
    select.innerHTML = adminBookings.map(b => `
      <option value="${b.ref}">${b.deceasedName} (${b.ref}) — Balance Due: ${formatCurrency(b.balanceDue)}</option>
    `).join('');
  }
  updatePayModalFields();
  const m = document.getElementById('paymentRecordModal');
  if (m) m.classList.remove('hidden');
}

function updatePayModalFields() {
  const ref = document.getElementById('paySelectBooking')?.value;
  const booking = adminBookings.find(b => b.ref === ref);
  const input = document.getElementById('payAmountInput');
  if (input && booking) {
    input.value = booking.balanceDue > 0 ? booking.balanceDue : booking.totalAmount;
  }
}

function closePaymentRecordModal() {
  const m = document.getElementById('paymentRecordModal');
  if (m) m.classList.add('hidden');
}

function handleRecordSettlementPayment() {
  const ref = document.getElementById('paySelectBooking').value;
  const amt = parseFloat(document.getElementById('payAmountInput').value) || 0;
  const booking = adminBookings.find(b => b.ref === ref);

  if (booking && amt > 0) {
    booking.depositPaid += amt;
    booking.balanceDue = Math.max(0, booking.totalAmount - booking.depositPaid);
    if (booking.balanceDue === 0) {
      booking.paymentStatus = 'Fully Settled';
    }
    closePaymentRecordModal();
    renderAdminBilling();
    renderAdminDashboard();
    renderAdminBookingsTable();
    showToast(`Payment of ${formatCurrency(amt)} recorded for ${booking.deceasedName}.`);
  }
}

// Screen 28: Settings
function saveParlorSettings() {
  parlorSettings.parlorName = document.getElementById('setParlorName').value.trim();
  parlorSettings.branch = document.getElementById('setBranch').value.trim();
  parlorSettings.address = document.getElementById('setAddress').value.trim();
  parlorSettings.tinNumber = document.getElementById('setTin').value.trim();
  parlorSettings.contactHotline = document.getElementById('setPhone').value.trim();
  parlorSettings.defaultDepositPercentage = parseInt(document.getElementById('setDepositPct').value, 10) || 30;

  showToast('Parlor institutional policies and settings successfully updated.');
}

/* ==========================================================================
   DASHBOARD UI UPDATES
   ========================================================================== */

function updateDashboardUI() {
  const pkg = getSelectedPackage();
  const total = calculateTotal();

  const deceasedNameEl = document.getElementById('dashDeceasedName');
  const serviceDateEl = document.getElementById('dashServiceDate');
  const chapelNameEl = document.getElementById('dashChapelName');
  const pkgTextEl = document.getElementById('dashSelectedPkgText');
  const totalAmountEl = document.getElementById('dashTotalAmount');
  const statusPill = document.getElementById('dashStatusPill');

  if (deceasedNameEl) deceasedNameEl.textContent = appState.deceased.fullName;
  if (serviceDateEl) serviceDateEl.textContent = appState.schedule.dateDisplay;
  if (chapelNameEl) chapelNameEl.textContent = appState.schedule.chapelName;
  if (pkgTextEl) pkgTextEl.textContent = `${pkg.name} (${formatCurrency(pkg.price)})`;
  if (totalAmountEl) totalAmountEl.textContent = formatCurrency(total);

  if (statusPill) {
    statusPill.textContent = appState.status;
    if (appState.digitalSignoff.isSigned) {
      statusPill.className = 'status-pill status-chip-available';
      statusPill.textContent = 'Confirmed & Signed';
    }
  }

  if (appState.digitalSignoff.isSigned) {
    const s3 = document.getElementById('dashStep3Row');
    const s3Badge = document.getElementById('dashStep3Badge');
    const s4 = document.getElementById('dashStep4Row');
    const s4Badge = document.getElementById('dashStep4Badge');

    if (s3) s3.className = 'pstep-row completed';
    if (s3Badge) { s3Badge.className = 'pstep-badge'; s3Badge.textContent = 'Completed'; }
    if (s4) s4.className = 'pstep-row completed';
    if (s4Badge) { s4Badge.className = 'pstep-badge'; s4Badge.textContent = 'Authorized'; }
  }
}

/* ==========================================================================
   HELPERS & UTILITIES
   ========================================================================== */

function formatCurrency(num) {
  return '₱' + Number(num).toLocaleString('en-PH');
}

function showToast(message) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast-message';
  toast.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function resetDemoData() {
  appState = JSON.parse(JSON.stringify(DEFAULT_ARRANGEMENT_STATE));
  addonsList = JSON.parse(JSON.stringify(INITIAL_ADDONS));
  adminBookings = JSON.parse(JSON.stringify(ADMIN_BOOKINGS_DATA));
  adminInventory = JSON.parse(JSON.stringify(ADMIN_INVENTORY_DATA));
  adminClients = JSON.parse(JSON.stringify(ADMIN_CLIENTS_DATA));
  packagesList = JSON.parse(JSON.stringify(MEMORIAL_PACKAGES));
  parlorSettings = JSON.parse(JSON.stringify(PARLOR_SETTINGS_DATA));

  renderAddons();
  updateCalculationSummary();
  updateDashboardUI();
  updateScheduleScreenState();
  initCalendar();
  renderFamilyMembers();
  renderBookingSummary();
  renderBillingTable();
  renderTrackingTimeline();
  renderBookingHistory();
  renderNotificationsList();
  renderAdminDashboard();
  renderAdminBookingsTable();
  loadAdminBookingDossier(appState.selectedAdminBookingRef);
  renderAdminInventory();
  renderAdminPackages();
  renderAdminClients();
  renderAdminBilling();
  showToast('System data restored to default demo state.');
}

function initEventListeners() {
  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', handleLogout);
  }
}


// Helper: Autofill Client Demo Credentials
function fillClientDemoCredentials() {
  const emailInput = document.getElementById('loginEmail');
  const passInput = document.getElementById('loginPassword');
  if (emailInput) emailInput.value = 'maria.santos@email.com';
  if (passInput) passInput.value = 'password123';
  showToast('✓ Loaded Demo Credentials for Maria Santos', 'info');
}

// Helper: Autofill Admin Demo Credentials
function fillAdminDemoCredentials() {
  const emailInput = document.getElementById('adminLoginEmail');
  const passInput = document.getElementById('adminLoginPassword');
  if (emailInput) emailInput.value = 'admin@restsync.ph';
  if (passInput) passInput.value = 'admin123';
  showToast('✓ Loaded Director Credentials for Francis Carreon', 'info');
}
