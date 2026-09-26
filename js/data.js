/**
 * RestSync Memorial Services - Data Store
 * Phase 1, Phase 2, Phase 3, & Phase 4: Full System Data Models
 */

const MEMORIAL_PACKAGES = [
  {
    id: 'pkg-essential',
    name: 'Essential Package',
    tier: 'Essential',
    price: 35000,
    shortDesc: 'A modest and respectful package providing fundamental funeral necessities with dignity.',
    viewingDays: 3,
    activeBookingsCount: 1,
    inclusions: [
      'Standard wooden casket (polished mahogany finish)',
      'Standard embalming, sanitization & mortuary care',
      'Standard viewing chapel accommodation (up to 3 days)',
      'Standard funeral hearse transport (single trip to cemetery)',
      'Basic registry guest book & stand'
    ],
    detailedInclusions: [
      { title: 'Standard Wooden Casket', desc: 'Crafted with fine local mahogany and classic brass handles.' },
      { title: 'Embalming & Sanitization', desc: 'Standard clinical mortuary sanitation and basic styling.' },
      { title: 'Viewing Chapel (3 Days)', desc: 'Standard air-conditioned vigil space with basic seating.' },
      { title: 'Hearse Transport', desc: 'Single-trip transport from chapel to cemetery.' }
    ]
  },
  {
    id: 'pkg-traditional',
    name: 'Traditional Package',
    tier: 'Traditional',
    price: 55000,
    recommended: true,
    activeBookingsCount: 3,
    shortDesc: 'Our complete traditional service balancing comfort, space, and comprehensive care.',
    viewingDays: 4,
    inclusions: [
      'Premium casket with velvet interior & viewing glass',
      'Comprehensive embalming, cosmetics & dressing',
      'Air-conditioned Chapel Suite (up to 4 days)',
      'Basic fresh floral arrangement (2 standing sprays)',
      'Dedicated funeral vehicle & interment cortege escort',
      'Memorial guest logbook & memorial cards (50 pcs)'
    ],
    detailedInclusions: [
      { title: 'Chapel Service & Viewing Facility', desc: 'Air-conditioned chapel suite with standard seating and sound system.' },
      { title: 'Premium Casket', desc: 'Elegantly finished hardwood casket with padded interior and glass viewing window.' },
      { title: 'Professional Embalming & Restorative Care', desc: 'Licensed mortician preparation, sanitization, and cosmetic styling.' },
      { title: 'Viewing Arrangement & Vigil Setup', desc: 'Vigil stands, crucifix/cross/neutral emblem, register pedestal, and lighting.' },
      { title: 'Funeral Vehicle & Escort', desc: 'Modern hearse for transfer from place of passing to chapel, and to interment site.' },
      { title: 'Basic Floral Arrangement', desc: 'Two standing flower arrangements of fresh white chrysanthemums and lilies.' }
    ]
  },
  {
    id: 'pkg-premium',
    name: 'Premium Package',
    tier: 'Premium',
    price: 75000,
    recommended: false,
    activeBookingsCount: 1,
    shortDesc: 'An all-inclusive memorial with premier casket options, extended viewing, and floral tribute.',
    viewingDays: 5,
    inclusions: [
      'Luxury imported hardwood / metal sealed casket',
      'Specialist preservation, restorative cosmetics & dressing',
      'Grand Premier Chapel Suite with family lounge (5 days)',
      'Full floral arch, 4 standing tributes & casket spray',
      '2 Deluxe funeral vehicles & family transport van',
      'Personalized memorial cards (100 pcs) & framed portrait'
    ],
    detailedInclusions: [
      { title: 'Grand Premier Chapel Suite', desc: 'Spacious suite with private family room, kitchenette, and dedicated restroom.' },
      { title: 'Luxury Imported Casket', desc: 'Hermetically sealed steel or solid oak casket with custom interior.' },
      { title: 'Specialist Mortician Restoration', desc: 'Advanced cosmetic care, preservation, and hair dressing.' },
      { title: 'Grand Floral Tribute', desc: 'Full floral arch, casket spray, and 4 premium standing arrangements.' },
      { title: 'Deluxe Vehicle Fleet', desc: 'Luxury hearse plus 12-seater passenger van for immediate family.' }
    ]
  }
];

const INITIAL_ADDONS = [
  {
    id: 'addon-flowers',
    name: 'Premium Floral Arrangement',
    category: 'Florals & Decor',
    price: 8000,
    desc: 'Standing tribute arrangement of fresh white Ecuadorian roses, Casablanca lilies, and seasonal greenery.',
    stock: 12,
    initialQty: 1,
    status: 'available'
  },
  {
    id: 'addon-viewing-day',
    name: 'Additional Viewing Day',
    category: 'Chapel Services',
    price: 5000,
    desc: '24-hour chapel extension with air-conditioning, utilities, and daily room maintenance.',
    stock: 6,
    initialQty: 1,
    status: 'available'
  },
  {
    id: 'addon-vehicle',
    name: 'Additional Vehicle (Family Van)',
    category: 'Fleet & Logistics',
    price: 3500,
    desc: 'Air-conditioned 12-passenger van for cortege convoy to cemetery or columbarium.',
    stock: 2,
    initialQty: 0,
    status: 'low_stock'
  },
  {
    id: 'addon-tarpaulin',
    name: 'Memorial Tarpaulin & Stand (4x6 ft)',
    category: 'Printing & Memorabilia',
    price: 1500,
    desc: 'Customized high-resolution portrait banner with metal stand for chapel entrance.',
    stock: 18,
    initialQty: 0,
    status: 'available'
  },
  {
    id: 'addon-chairs',
    name: 'Additional Chairs (Set of 10)',
    category: 'Equipment',
    price: 500,
    desc: 'Padded folding chairs for large family gatherings during evening vigil masses.',
    stock: 40,
    initialQty: 0,
    status: 'available'
  },
  {
    id: 'addon-livestream',
    name: 'Private Memorial Live-Streaming Setup',
    category: 'Audio-Visual',
    price: 4500,
    desc: 'High-definition 1080p broadcast camera and private encrypted link for overseas relatives.',
    stock: 0,
    initialQty: 0,
    status: 'unavailable'
  },
  {
    id: 'addon-catering',
    name: 'Coffee & Refreshment Station (50 pax)',
    category: 'Hospitality',
    price: 6500,
    desc: 'Hot brewed coffee dispenser, tea, biscuits, disposable cups, and station refill helper.',
    stock: 1,
    initialQty: 0,
    status: 'low_stock'
  }
];

const CHAPELS_DATA = [
  {
    id: 'chapel-a',
    name: 'Chapel A (Peace)',
    capacity: '60-80 guests',
    location: 'Main Level',
    status: 'available',
    bookedSlots: ['1:00 PM']
  },
  {
    id: 'chapel-b',
    name: 'Chapel B (Serenity)',
    capacity: '40-50 guests',
    location: 'North Wing',
    status: 'fully_booked',
    bookedSlots: ['10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM']
  },
  {
    id: 'chapel-c',
    name: 'Chapel C (Grace)',
    capacity: '100-120 guests',
    location: 'Grand Suite',
    status: 'available',
    bookedSlots: []
  }
];

// Phase 2: Remote Family Collaboration Data
const INITIAL_FAMILY_MEMBERS = [
  {
    id: 'fam-1',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    role: 'Primary Arranger',
    relationship: 'Daughter',
    location: 'Quezon City, Philippines',
    status: 'Active',
    avatar: 'MS',
    canEdit: true,
    approvalStatus: 'Approved'
  },
  {
    id: 'fam-2',
    name: 'Roberto Dela Cruz',
    email: 'roberto.dc@email.com',
    role: 'Co-Arranger',
    relationship: 'Son (Overseas)',
    location: 'San Francisco, CA, USA',
    status: 'Active',
    avatar: 'RD',
    canEdit: true,
    approvalStatus: 'Approved'
  },
  {
    id: 'fam-3',
    name: 'Elena Santos-Reyes',
    email: 'elena.reyes@email.com',
    role: 'Family Reviewer',
    relationship: 'Sister',
    location: 'Cebu City, Philippines',
    status: 'Invited',
    avatar: 'ER',
    canEdit: false,
    approvalStatus: 'Pending Review'
  },
  {
    id: 'fam-4',
    name: 'Gabriel Dela Cruz',
    email: 'gab.delacruz@email.com',
    role: 'Family Reviewer',
    relationship: 'Grandson',
    location: 'Quezon City, Philippines',
    status: 'Active',
    avatar: 'GD',
    canEdit: false,
    approvalStatus: 'Approved'
  }
];

// Phase 2: Live Tracking Timeline Stages
const INITIAL_TRACKING_TIMELINE = [
  {
    id: 'tr-1',
    step: 1,
    title: 'Intake & Documentation Clearance',
    status: 'completed',
    date: 'Sept 10, 2026 • 09:30 AM',
    note: 'Initial arrangement registered. Death certificate and transfer permits verified by Counselor Francis.',
    location: 'RestSync Administrative Office'
  },
  {
    id: 'tr-2',
    step: 2,
    title: 'Mortuary Care & Restorative Preparation',
    status: 'completed',
    date: 'Sept 11, 2026 • 02:15 PM',
    note: 'Embalming, cosmetic care, and requested suit dressing completed with utmost reverence.',
    location: 'RestSync Mortuary Laboratory'
  },
  {
    id: 'tr-3',
    step: 3,
    title: 'Chapel Setup & Floral Placement',
    status: 'in_progress',
    date: 'Sept 11, 2026 • 07:00 PM',
    note: 'Chapel A (Peace) prepared with 2 standing floral sprays, vigil stands, and guest registry.',
    location: 'Chapel A (Peace), Main Level'
  },
  {
    id: 'tr-4',
    step: 4,
    title: 'Memorial Viewing Vigil (4 Days)',
    status: 'upcoming',
    date: 'Sept 12, 2026 (10:00 AM) - Sept 15, 2026',
    note: 'Chapel open 24 hours for family vigils and evening prayer masses.',
    location: 'Chapel A (Peace)'
  },
  {
    id: 'tr-5',
    step: 5,
    title: 'Necrological Service & Final Tribute',
    status: 'upcoming',
    date: 'Sept 16, 2026 • 09:00 AM',
    note: 'Closing vigil mass and family final viewing rites before departure.',
    location: 'Chapel A Main Altar'
  },
  {
    id: 'tr-6',
    step: 6,
    title: 'Cortege Escort & Final Interment',
    status: 'upcoming',
    date: 'Sept 16, 2026 • 11:30 AM',
    note: 'Hearse convoy and family vehicle proceeding to Loyola Memorial Park, Marikina City.',
    location: 'Loyola Memorial Park'
  }
];

// Phase 2: Booking History Records
const BOOKING_HISTORY_DATA = [
  {
    bookingRef: 'RSY-2026-0912-88',
    deceasedName: 'Juan Dela Cruz',
    serviceDate: 'Sept 12 - 15, 2026',
    chapel: 'Chapel A (Peace)',
    packageTier: 'Traditional Package',
    totalAmount: 68000,
    status: 'Active (Review / Signed)',
    cemetery: 'Loyola Memorial Park, Marikina City',
    isCurrent: true
  },
  {
    bookingRef: 'RSY-2024-1102-14',
    deceasedName: 'Carmela Santos Dela Cruz',
    serviceDate: 'Nov 02 - 06, 2024',
    chapel: 'Chapel C (Grace)',
    packageTier: 'Traditional Package',
    totalAmount: 62500,
    status: 'Completed',
    cemetery: 'Loyola Memorial Park, Marikina City',
    isCurrent: false
  },
  {
    bookingRef: 'RSY-2022-0518-09',
    deceasedName: 'Antonio Dela Cruz',
    serviceDate: 'May 18 - 21, 2022',
    chapel: 'Chapel B (Serenity)',
    packageTier: 'Essential Package',
    totalAmount: 38500,
    status: 'Completed',
    cemetery: 'Manila Memorial Park, Sucat',
    isCurrent: false
  }
];

// Phase 2: Notifications List
const NOTIFICATIONS_DATA = [
  {
    id: 'notif-1',
    type: 'signoff',
    title: 'Digital Sign-off Recorded',
    desc: 'Formal authorization recorded by Maria Santos for Juan Dela Cruz arrangements.',
    time: '10 minutes ago',
    isUnread: true
  },
  {
    id: 'notif-2',
    type: 'collaboration',
    title: 'Overseas Family Member Approved',
    desc: 'Roberto Dela Cruz (San Francisco) reviewed and signed off on the Traditional Package.',
    time: '2 hours ago',
    isUnread: true
  },
  {
    id: 'notif-3',
    type: 'schedule',
    title: 'Chapel A Reserved',
    desc: 'Sanitization and vigil arrangement confirmed for September 12, 2026 at 10:00 AM.',
    time: 'Today, 8:45 AM',
    isUnread: false
  },
  {
    id: 'notif-4',
    type: 'documents',
    title: 'Intake Documents Verified',
    desc: 'Memorial Counselor Francis verified the certified true copy of the death certificate.',
    time: 'Yesterday, 4:30 PM',
    isUnread: false
  }
];

// ==========================================================================
// PHASE 3: ADMIN DATA MODELS (Funeral Parlor Management & Scheduling)
// ==========================================================================

const ADMIN_STAFF_DATA = [
  {
    id: 'staff-1',
    name: 'Francis Carreon',
    email: 'admin@restsyncmemorial.ph',
    role: 'Senior Memorial Director',
    license: 'MP-2018-9128',
    phone: '+63 917 123 4567',
    avatar: 'FC',
    activeArrangements: 3
  },
  {
    id: 'staff-2',
    name: 'Alyssa Tan',
    email: 'alyssa.tan@restsyncmemorial.ph',
    role: 'Mortuary Care & Vigil Lead',
    license: 'MP-2020-4102',
    phone: '+63 918 888 2211',
    avatar: 'AT',
    activeArrangements: 2
  },
  {
    id: 'staff-3',
    name: 'Danilo Soriano',
    email: 'danilo.s@restsyncmemorial.ph',
    role: 'Fleet & Cemetery Logistics Lead',
    license: 'LT-2015-8910',
    phone: '+63 920 444 3322',
    avatar: 'DS',
    activeArrangements: 4
  }
];

const ADMIN_BOOKINGS_DATA = [
  {
    ref: 'RSY-2026-0912-88',
    invoiceRef: 'INV-2026-0912-88',
    deceasedName: 'Juan Dela Cruz',
    dob: '1952-04-15',
    dop: '2026-08-16',
    arrangerName: 'Maria Santos',
    arrangerPhone: '+63 917 555 1234',
    arrangerEmail: 'maria.santos@email.com',
    relationship: 'Daughter',
    packageTier: 'Traditional Package',
    basePrice: 55000,
    addons: [
      { name: 'Premium Floral Arrangement', qty: 1, price: 8000 },
      { name: 'Additional Viewing Day', qty: 1, price: 5000 }
    ],
    totalAmount: 68000,
    depositPaid: 20400, // 30% deposit
    balanceDue: 47600,
    chapelId: 'chapel-a',
    chapelName: 'Chapel A (Peace)',
    serviceStartDate: '2026-09-12',
    serviceStartTime: '10:00 AM',
    viewingDuration: '4 Days (Sept 12 - 15, 2026)',
    intermentDate: '2026-09-16',
    intermentTime: '11:30 AM',
    cemetery: 'Loyola Memorial Park, Marikina City',
    assignedStaff: 'Francis Carreon',
    status: 'In Progress (Chapel Setup)',
    signoffStatus: 'Signed & Authorized',
    paymentStatus: 'Partially Paid (Deposit Received)',
    documents: {
      deathCertificate: 'Verified (Certified True Copy)',
      burialPermit: 'Issued / Cleared',
      transferPermit: 'Approved'
    },
    specialRequests: 'White floral tones; evening Catholic novena vigil mass at 7:00 PM.',
    isPrimaryDemo: true
  },
  {
    ref: 'RSY-2026-0911-04',
    invoiceRef: 'INV-2026-0911-04',
    deceasedName: 'Estrella Mendoza-Lim',
    dob: '1948-11-20',
    dop: '2026-08-15',
    arrangerName: 'Carlos Lim',
    arrangerPhone: '+63 917 222 9900',
    arrangerEmail: 'carlos.lim@gmail.com',
    relationship: 'Spouse',
    packageTier: 'Premium Package',
    basePrice: 75000,
    addons: [
      { name: 'Additional Vehicle (Family Van)', qty: 1, price: 3500 },
      { name: 'Coffee & Refreshment Station', qty: 1, price: 6500 }
    ],
    totalAmount: 85000,
    depositPaid: 85000,
    balanceDue: 0,
    chapelId: 'chapel-b',
    chapelName: 'Chapel B (Serenity)',
    serviceStartDate: '2026-09-11',
    serviceStartTime: '09:00 AM',
    viewingDuration: '4 Days (Sept 11 - 14, 2026)',
    intermentDate: '2026-09-15',
    intermentTime: '10:00 AM',
    cemetery: 'Heritage Memorial Park, Taguig City',
    assignedStaff: 'Alyssa Tan',
    status: 'Active Viewing Vigil',
    signoffStatus: 'Signed & Authorized',
    paymentStatus: 'Fully Settled',
    documents: {
      deathCertificate: 'Verified',
      burialPermit: 'Issued / Cleared',
      transferPermit: 'Approved'
    },
    specialRequests: 'Classical string background music; Buddhist memorial rites on day 2.'
  },
  {
    ref: 'RSY-2026-0913-19',
    invoiceRef: 'INV-2026-0913-19',
    deceasedName: 'Vicente Ramos',
    dob: '1960-03-08',
    dop: '2026-08-17',
    arrangerName: 'Teresa Ramos',
    arrangerPhone: '+63 928 333 1122',
    arrangerEmail: 'teresa.ramos@yahoo.com',
    relationship: 'Sister',
    packageTier: 'Essential Package',
    basePrice: 35000,
    addons: [],
    totalAmount: 35000,
    depositPaid: 10500,
    balanceDue: 24500,
    chapelId: 'chapel-c',
    chapelName: 'Chapel C (Grace)',
    serviceStartDate: '2026-09-13',
    serviceStartTime: '01:00 PM',
    viewingDuration: '3 Days (Sept 13 - 15, 2026)',
    intermentDate: '2026-09-16',
    intermentTime: '02:00 PM',
    cemetery: 'Manila Memorial Park, Parañaque',
    assignedStaff: 'Francis Carreon',
    status: 'Pending Documentation',
    signoffStatus: 'Pending Arranger Sign-off',
    paymentStatus: 'Partially Paid (Deposit Received)',
    documents: {
      deathCertificate: 'Pending Submission',
      burialPermit: 'In Process',
      transferPermit: 'Not Required'
    },
    specialRequests: 'Modest setup; Protestant pastor prayer service on final night.'
  },
  {
    ref: 'RSY-2026-0916-22',
    invoiceRef: 'INV-2026-0916-22',
    deceasedName: 'Corazon Aquino-Dizon',
    dob: '1945-09-02',
    dop: '2026-08-17',
    arrangerName: 'Rafael Dizon',
    arrangerPhone: '+63 917 888 7766',
    arrangerEmail: 'rafael.dizon@dizoncorp.ph',
    relationship: 'Son',
    packageTier: 'Traditional Package',
    basePrice: 55000,
    addons: [
      { name: 'Memorial Tarpaulin & Stand', qty: 1, price: 1500 },
      { name: 'Additional Chairs (Set of 10)', qty: 2, price: 1000 }
    ],
    totalAmount: 57500,
    depositPaid: 20000,
    balanceDue: 37500,
    chapelId: 'chapel-a',
    chapelName: 'Chapel A (Peace)',
    serviceStartDate: '2026-09-16',
    serviceStartTime: '02:00 PM',
    viewingDuration: '4 Days (Sept 16 - 19, 2026)',
    intermentDate: '2026-09-20',
    intermentTime: '10:30 AM',
    cemetery: 'Loyola Memorial Park, Marikina City',
    assignedStaff: 'Danilo Soriano',
    status: 'Scheduled (Intake Clearance)',
    signoffStatus: 'Signed & Authorized',
    paymentStatus: 'Partially Paid (Deposit Received)',
    documents: {
      deathCertificate: 'Verified',
      burialPermit: 'Issued',
      transferPermit: 'Approved'
    },
    specialRequests: 'Extended vigil hours for high-capacity attendance; floral stands along walkway.'
  },
  {
    ref: 'RSY-2026-0908-01',
    invoiceRef: 'INV-2026-0908-01',
    deceasedName: 'Gerardo Fernandez',
    dob: '1939-01-14',
    dop: '2026-08-10',
    arrangerName: 'Lourdes Fernandez',
    arrangerPhone: '+63 918 555 4321',
    arrangerEmail: 'lourdes.f@gmail.com',
    relationship: 'Spouse',
    packageTier: 'Traditional Package',
    basePrice: 55000,
    addons: [],
    totalAmount: 55000,
    depositPaid: 55000,
    balanceDue: 0,
    chapelId: 'chapel-c',
    chapelName: 'Chapel C (Grace)',
    serviceStartDate: '2026-09-08',
    serviceStartTime: '10:00 AM',
    viewingDuration: '4 Days (Sept 8 - 11, 2026)',
    intermentDate: '2026-09-11',
    intermentTime: '01:30 PM',
    cemetery: 'Holy Cross Memorial Park, QC',
    assignedStaff: 'Alyssa Tan',
    status: 'Completed & Interred',
    signoffStatus: 'Signed & Authorized',
    paymentStatus: 'Fully Settled',
    documents: {
      deathCertificate: 'Archived',
      burialPermit: 'Archived',
      transferPermit: 'Archived'
    },
    specialRequests: 'Military honors cortege and flag draping.'
  }
];

// ==========================================================================
// PHASE 4: ADMIN MANAGEMENT DATA MODELS
// ==========================================================================

// Screen 23: Inventory Master Data
const ADMIN_INVENTORY_DATA = [
  {
    id: 'inv-cask-1',
    sku: 'CSK-MAH-01',
    name: 'Standard Wooden Casket (Mahogany)',
    category: 'Caskets & Mortuary',
    unitPrice: 18000,
    stock: 8,
    allocated: 2,
    minThreshold: 3,
    status: 'In Stock'
  },
  {
    id: 'inv-cask-2',
    sku: 'CSK-HRD-02',
    name: 'Premium Velvet Hardwood Casket',
    category: 'Caskets & Mortuary',
    unitPrice: 28000,
    stock: 5,
    allocated: 3,
    minThreshold: 2,
    status: 'In Stock'
  },
  {
    id: 'inv-cask-3',
    sku: 'CSK-STL-03',
    name: 'Imported Hermetic Steel Casket',
    category: 'Caskets & Mortuary',
    unitPrice: 45000,
    stock: 2,
    allocated: 1,
    minThreshold: 2,
    status: 'Low Stock'
  },
  {
    id: 'inv-flw-1',
    sku: 'FLW-ECL-01',
    name: 'Standing Tribute Spray (White Roses & Lilies)',
    category: 'Florals & Decor',
    unitPrice: 4000,
    stock: 12,
    allocated: 4,
    minThreshold: 4,
    status: 'In Stock'
  },
  {
    id: 'inv-van-1',
    sku: 'FLT-VAN-01',
    name: '12-Passenger Escort Van (HiAce)',
    category: 'Fleet & Logistics',
    unitPrice: 3500,
    stock: 2,
    allocated: 1,
    minThreshold: 2,
    status: 'Low Stock'
  },
  {
    id: 'inv-tarp-1',
    sku: 'PRN-TRP-01',
    name: 'Memorial Tarpaulin & Metal Stand (4x6 ft)',
    category: 'Printing & Memorabilia',
    unitPrice: 1500,
    stock: 18,
    allocated: 2,
    minThreshold: 5,
    status: 'In Stock'
  },
  {
    id: 'inv-chr-1',
    sku: 'EQP-CHR-01',
    name: 'Padded Folding Chairs (Set of 10)',
    category: 'Equipment',
    unitPrice: 500,
    stock: 40,
    allocated: 10,
    minThreshold: 10,
    status: 'In Stock'
  },
  {
    id: 'inv-str-1',
    sku: 'AV-STR-01',
    name: 'Live-Streaming Camera & Broadcaster Unit',
    category: 'Audio-Visual',
    unitPrice: 4500,
    stock: 0,
    allocated: 0,
    minThreshold: 1,
    status: 'Out of Stock'
  },
  {
    id: 'inv-cof-1',
    sku: 'HSP-COF-01',
    name: 'Brewed Coffee & Refreshment Station (50 pax)',
    category: 'Hospitality',
    unitPrice: 6500,
    stock: 1,
    allocated: 1,
    minThreshold: 2,
    status: 'Low Stock'
  }
];

// Screen 25: Client / Arranger Directory Data
const ADMIN_CLIENTS_DATA = [
  {
    id: 'cli-1',
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    phone: '+63 917 555 1234',
    location: 'Quezon City, Metro Manila',
    idStatus: 'PhilID Verified',
    idNumber: '4820-9182-3847-1928',
    activeArrangement: 'Juan Dela Cruz (RSY-2026-0912-88)',
    totalSpend: 130500,
    bookingsCount: 2,
    outstandingBalance: 47600
  },
  {
    id: 'cli-2',
    name: 'Carlos Lim',
    email: 'carlos.lim@gmail.com',
    phone: '+63 917 222 9900',
    location: 'Taguig City, Metro Manila',
    idStatus: 'Passport Verified',
    idNumber: 'P8920194A',
    activeArrangement: 'Estrella Mendoza-Lim (RSY-2026-0911-04)',
    totalSpend: 85000,
    bookingsCount: 1,
    outstandingBalance: 0
  },
  {
    id: 'cli-3',
    name: 'Teresa Ramos',
    email: 'teresa.ramos@yahoo.com',
    phone: '+63 928 333 1122',
    location: 'Parañaque City',
    idStatus: 'Pending Verification',
    idNumber: 'Not Submitted',
    activeArrangement: 'Vicente Ramos (RSY-2026-0913-19)',
    totalSpend: 35000,
    bookingsCount: 1,
    outstandingBalance: 24500
  },
  {
    id: 'cli-4',
    name: 'Rafael Dizon',
    email: 'rafael.dizon@dizoncorp.ph',
    phone: '+63 917 888 7766',
    location: 'Marikina City',
    idStatus: 'PhilID Verified',
    idNumber: '9920-1849-2918-4411',
    activeArrangement: 'Corazon Aquino-Dizon (RSY-2026-0916-22)',
    totalSpend: 57500,
    bookingsCount: 1,
    outstandingBalance: 37500
  },
  {
    id: 'cli-5',
    name: 'Lourdes Fernandez',
    email: 'lourdes.f@gmail.com',
    phone: '+63 918 555 4321',
    location: 'Quezon City',
    idStatus: 'PhilID Verified',
    idNumber: '1102-8849-1920-3388',
    activeArrangement: 'None (Completed)',
    totalSpend: 55000,
    bookingsCount: 1,
    outstandingBalance: 0
  }
];

// Screen 28: Parlor Institutional Settings Data
const PARLOR_SETTINGS_DATA = {
  parlorName: 'RestSync Memorial Services & Parlor Inc.',
  branch: 'Quezon City Main Facility',
  address: '128 Memorial Avenue, Diliman, Quezon City, Metro Manila',
  tinNumber: '402-981-120-000',
  contactHotline: '+63 (02) 8920-4000 / +63 917 123 4567',
  contactEmail: 'services@restsyncmemorial.ph',
  defaultDepositPercentage: 30,
  taxVatRate: 12,
  sanitizationWindowHours: 2,
  chapels: [
    { name: 'Chapel A (Peace)', capacity: 80, floor: 'Ground Floor Main' },
    { name: 'Chapel B (Serenity)', capacity: 50, floor: 'North Wing Suite' },
    { name: 'Chapel C (Grace)', capacity: 120, floor: 'Grand Upper Suite' }
  ]
};

// Initial State matching prompt specifications:
const DEFAULT_ARRANGEMENT_STATE = {
  isLoggedIn: true,
  isAdminLoggedIn: true,
  adminUser: {
    name: 'Francis Carreon',
    role: 'Senior Memorial Director',
    license: 'MP-2018-9128',
    email: 'admin@restsyncmemorial.ph'
  },
  bookingReference: 'RSY-2026-0912-88',
  selectedAdminBookingRef: 'RSY-2026-0912-88',
  user: {
    name: 'Maria Santos',
    email: 'maria.santos@email.com',
    phone: '+63 917 555 1234',
    address: 'Unit 402, Acacia Towers, Quezon City, Metro Manila',
    idType: 'Philippine National ID (PhilID)',
    idNumber: '4820-9182-3847-1928',
    isVerified: true
  },
  deceased: {
    fullName: 'Juan Dela Cruz',
    dob: '1952-04-15',
    dop: '2026-08-16',
    relationship: 'Daughter',
    contactPerson: 'Maria Santos',
    serviceType: 'Traditional Burial',
    cemeteryLocation: 'Loyola Memorial Park, Marikina City',
    specialRequests: 'Family requests white floral tones and Catholic vigil prayer service each evening at 7:00 PM.'
  },
  selectedPackageId: 'pkg-traditional',
  selectedAddons: {
    'addon-flowers': 1,
    'addon-viewing-day': 1
  },
  schedule: {
    date: '2026-09-12',
    dateDisplay: 'September 12, 2026',
    timeSlot: '10:00 AM',
    chapelId: 'chapel-a',
    chapelName: 'Chapel A (Peace)'
  },
  status: 'Arrangement Review',
  progressStep: 3,
  digitalSignoff: {
    isSigned: false,
    signedByName: 'Maria Santos',
    signDate: '',
    signatureText: 'Maria S. Santos',
    signatureType: 'typed',
    agreedToTerms: true
  },
  familyMembers: JSON.parse(JSON.stringify(INITIAL_FAMILY_MEMBERS))
};
