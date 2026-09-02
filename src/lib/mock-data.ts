import type {
  AppNotification,
  Appointment,
  AIConfig,
  AIBehavior,
  AuditLog,
  Call,
  ConversationFlow,
  Customer,
  Invoice,
  Integration,
  KnowledgeDoc,
  Location,
  PermissionMatrixRow,
  PhoneNumber,
  Plan,
  Reservation,
  Service,
  SystemServiceStatus,
  TeamMember,
  Tenant,
  Tool,
} from "@/types";

export const mockTenant: Tenant = {
  id: "t1",
  name: "Grand Meridian",
  subtitle: "Hotel · Restaurant · Suites",
  defaultCurrency: "₦",
  timezone: "Africa/Lagos",
  plan: "Professional",
};

export const mockLocations: Location[] = [
  { id: "l1", name: "Main Branch", address: "12 Adeola Odeku, Victoria Island, Lagos", phone: "+234 803 000 1122", timezone: "WAT", status: "active", calls: 1284, bookings: 186, revenue: 4820000 },
  { id: "l2", name: "Hotel", address: "5B Admiralty Way, Lekki Phase 1, Lagos", phone: "+234 901 000 2233", timezone: "WAT", status: "active", calls: 862, bookings: 114, revenue: 2840000 },
  { id: "l3", name: "Downtown Café", address: "27 Ahmadu Bello Way, Victoria Island, Lagos", phone: "+234 705 000 3344", timezone: "WAT", status: "active", calls: 540, bookings: 92, revenue: 1210000 },
];

export const mockCalls: Call[] = [
  {
    id: "c1",
    callerNumber: "+234 803 123 4221",
    callerName: "Adaeze Okonkwo",
    intent: "reservation",
    locationId: "l1",
    locationName: "Main Branch",
    status: "handling",
    outcome: "booked",
    duration: "02:14",
    durationSeconds: 134,
    aiOrHuman: "AI",
    revenue: 48500,
    date: new Date().toISOString(),
    sentiment: "positive",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0.94,
    transcript: [
      { id: "t1", speaker: "ai", text: "Good afternoon, thank you for calling Grand Meridian. How may I assist you today?", timestamp: "09:14:02", confidence: 0.99 },
      { id: "t2", speaker: "caller", text: "Hi, I'd like to make a reservation for dinner tonight for four people.", timestamp: "09:14:08", intent: "reservation", confidence: 0.95 },
      { id: "t3", speaker: "ai", text: "Certainly. We have availability at 7:30 PM in the Main Dining Room for four guests. Shall I confirm that for you?", timestamp: "09:14:15", toolCall: "check_availability", confidence: 0.92 },
      { id: "t4", speaker: "caller", text: "Yes that works. My name is Adaeze Okonkwo.", timestamp: "09:14:22", confidence: 0.98 },
      { id: "t5", speaker: "ai", text: "Perfect. I've booked your table for tonight at 7:30 PM for four guests under Adaeze Okonkwo. You'll receive an SMS confirmation.", timestamp: "09:14:30", toolCall: "create_reservation", confidence: 0.96 },
    ],
    entities: [{ key: "party_size", value: "4" }, { key: "date", value: "tonight 7:30 PM" }, { key: "name", value: "Adaeze Okonkwo" }],
    toolsUsed: ["check_availability", "create_reservation"],
    events: [
      { id: "e1", type: "started", label: "Call connected", timestamp: "09:14:01" },
      { id: "e2", type: "intent", label: "Intent: Reservation (94%)", timestamp: "09:14:09" },
      { id: "e3", type: "tool", label: "Checked availability", timestamp: "09:14:15" },
      { id: "e4", type: "tool", label: "Reservation created", timestamp: "09:14:30" },
    ],
    summary: "Caller booked a table for 4 tonight at 7:30 PM in Main Dining Room.",
  },
  {
    id: "c2",
    callerNumber: "+234 901 555 1887",
    intent: "complaint",
    locationId: "l1",
    locationName: "Main Branch",
    status: "escalating",
    outcome: "escalated",
    duration: "04:32",
    durationSeconds: 272,
    aiOrHuman: "Human",
    revenue: 0,
    date: new Date().toISOString(),
    sentiment: "negative",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0.61,
    transcript: [
      { id: "t1", speaker: "ai", text: "Good afternoon, thanks for reaching Grand Meridian. How can I help?", timestamp: "09:30:02", confidence: 0.99 },
      { id: "t2", speaker: "caller", text: "I'm very unhappy. I booked a suite and it wasn't ready when I arrived.", timestamp: "09:30:10", intent: "complaint", confidence: 0.97 },
      { id: "t3", speaker: "ai", text: "I sincerely apologize for the inconvenience. I want to get this resolved for you right away. Let me escalate you to our on-duty manager.", timestamp: "09:30:22", toolCall: "transfer_call", confidence: 0.7 },
    ],
    entities: [{ key: "issue", value: "suite not ready" }],
    toolsUsed: ["transfer_call"],
    events: [
      { id: "e1", type: "started", label: "Call connected", timestamp: "09:30:01" },
      { id: "e2", type: "sentiment", label: "Negative sentiment detected", timestamp: "09:30:12" },
      { id: "e3", type: "tool", label: "Transferred to manager", timestamp: "09:30:24" },
    ],
    summary: "Caller escalated to manager regarding suite readiness on arrival.",
  },
  {
    id: "c3",
    callerNumber: "+234 705 888 2450",
    intent: "question",
    locationId: "l2",
    locationName: "Hotel",
    status: "handling",
    outcome: "answered",
    duration: "01:08",
    durationSeconds: 68,
    aiOrHuman: "AI",
    revenue: 0,
    date: new Date().toISOString(),
    sentiment: "positive",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0.97,
    transcript: [
      { id: "t1", speaker: "ai", text: "Welcome to Grand Meridian Hotel. How can I assist you?", timestamp: "11:02:01", confidence: 0.99 },
      { id: "t2", speaker: "caller", text: "What time is checkout?", timestamp: "11:02:05", intent: "question", confidence: 0.99 },
      { id: "t3", speaker: "ai", text: "Standard checkout is at 12:00 PM. Would you like a late checkout?", timestamp: "11:02:12", confidence: 0.98 },
    ],
    entities: [],
    toolsUsed: [],
    events: [
      { id: "e1", type: "started", label: "Call connected", timestamp: "11:02:01" },
      { id: "e2", type: "intent", label: "Intent: Question (99%)", timestamp: "11:02:06" },
    ],
    summary: "Caller asked about checkout time and received a clear answer.",
  },
  {
    id: "c4",
    callerNumber: "+234 813 456 7332",
    intent: "appointment",
    locationId: "l1",
    locationName: "Main Branch",
    status: "completed",
    outcome: "scheduled",
    duration: "03:18",
    durationSeconds: 198,
    aiOrHuman: "AI",
    revenue: 36000,
    date: new Date(Date.now() - 86400000).toISOString(),
    sentiment: "positive",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0.93,
    transcript: [],
    entities: [],
    toolsUsed: ["check_availability", "create_appointment"],
    events: [],
    summary: "Scheduled a spa appointment for tomorrow 3 PM.",
  },
  {
    id: "c5",
    callerNumber: "+234 802 111 9910",
    intent: "cancellation",
    locationId: "l1",
    locationName: "Main Branch",
    status: "completed",
    outcome: "cancelled",
    duration: "00:59",
    durationSeconds: 59,
    aiOrHuman: "AI",
    revenue: -24000,
    date: new Date(Date.now() - 86400000).toISOString(),
    sentiment: "neutral",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0.9,
    transcript: [],
    entities: [],
    toolsUsed: ["cancel_reservation"],
    events: [],
    summary: "Caller cancelled a table reservation for tonight.",
  },
  {
    id: "c6",
    callerNumber: "+234 709 321 5544",
    intent: "pricing",
    locationId: "l3",
    locationName: "Downtown Café",
    status: "missed",
    outcome: "callback",
    duration: "00:00",
    durationSeconds: 0,
    aiOrHuman: "AI",
    revenue: 0,
    date: new Date(Date.now() - 3600000).toISOString(),
    sentiment: "neutral",
    language: "English",
    agent: "Amara (AI)",
    confidence: 0,
    transcript: [],
    entities: [],
    toolsUsed: ["create_callback"],
    events: [ { id: "e1", type: "missed", label: "Missed call recovered", timestamp: "" } ],
    summary: "Missed call; callback scheduled.",
  },
];

export const mockReservations: Reservation[] = [
  { id: "r1", customerName: "John Doe", customerPhone: "+234 803 000 0001", date: "Today", time: "7:30 PM", guests: 4, location: "Main Dining Room", status: "confirmed", source: "ai", aiAssisted: true, revenue: 48500 },
  { id: "r2", customerName: "Alice Johnson", customerPhone: "+234 901 000 0002", date: "Today", time: "8:00 PM", guests: 2, location: "Private Lounge", status: "pending", source: "ai", aiAssisted: true, revenue: 32000 },
  { id: "r3", customerName: "Mark Davis", customerPhone: "+234 705 000 0003", date: "Tomorrow", time: "7:00 PM", guests: 6, location: "Main Dining Room", status: "confirmed", source: "phone", aiAssisted: false, revenue: 72000 },
  { id: "r4", customerName: "Emma Watson", customerPhone: "+234 813 000 0004", date: "Tomorrow", time: "6:30 PM", guests: 3, location: "Terrace", status: "confirmed", source: "ai", aiAssisted: true, revenue: 41500 },
  { id: "r5", customerName: "Tunde Bakare", customerPhone: "+234 802 000 0005", date: "Yesterday", time: "9:00 PM", guests: 5, location: "Main Dining Room", status: "completed", source: "ai", aiAssisted: true, revenue: 68000 },
  { id: "r6", customerName: "Fatima Bello", customerPhone: "+234 709 000 0006", date: "Yesterday", time: "12:30 PM", guests: 8, location: "Private Lounge", status: "cancelled", source: "online", aiAssisted: false, revenue: -50000 },
  { id: "r7", customerName: "Chidi Nwosu", customerPhone: "+234 906 000 0007", date: "Today", time: "7:45 PM", guests: 2, location: "Terrace", status: "waitlisted", source: "ai", aiAssisted: true, revenue: 0 },
];

export const mockAppointments: Appointment[] = [
  { id: "a1", customerName: "Grace Okafor", service: "Spa - Full Body Massage", staff: "Ngozi", date: "Today", time: "10:00 AM", duration: 60, status: "confirmed" },
  { id: "a2", customerName: "Ibrahim Musa", service: "Haircut & Styling", staff: "Emeka", date: "Today", time: "11:30 AM", duration: 45, status: "pending" },
  { id: "a3", customerName: "Linda Adeyemi", service: "Manicure & Pedicure", staff: "Funke", date: "Tomorrow", time: "2:00 PM", duration: 75, status: "confirmed" },
  { id: "a4", customerName: "Samuel Eze", service: "Spa - Deep Tissue", staff: "Ngozi", date: "Tomorrow", time: "4:00 PM", duration: 60, status: "confirmed" },
];

export const mockCustomers: Customer[] = [
  { id: "cu1", name: "Adaeze Okonkwo", phone: "+234 803 123 4221", email: "adaeze.okonkwo@gmail.com", bookings: 12, lastInteraction: "Today, 09:14", totalValue: 485000, status: "vip", tags: ["Dinner", "VIP"], preferences: "Prefers window tables", consentSms: true, consentEmail: true, notes: "Loyal dinner guest. Anniversaries." },
  { id: "cu2", name: "John Doe", phone: "+234 803 000 0001", email: "john.doe@example.com", bookings: 3, lastInteraction: "Today", totalValue: 96500, status: "active", tags: ["Hotel"], preferences: "", consentSms: true, consentEmail: false },
  { id: "cu3", name: "Alice Johnson", phone: "+234 901 000 0002", email: "alice.j@example.com", bookings: 1, lastInteraction: "Today", totalValue: 32000, status: "new", tags: [], preferences: "", consentSms: true, consentEmail: true },
  { id: "cu4", name: "Mark Davis", phone: "+234 705 000 0003", email: "mark.davis@example.com", bookings: 8, lastInteraction: "Yesterday", totalValue: 512000, status: "vip", tags: ["Business"], preferences: "Quiet area", consentSms: true, consentEmail: true },
  { id: "cu5", name: "Emma Watson", phone: "+234 813 000 0004", email: "", bookings: 2, lastInteraction: "Yesterday", totalValue: 83000, status: "active", tags: [], preferences: "", consentSms: false, consentEmail: false },
  { id: "cu6", name: "Tunde Bakare", phone: "+234 802 000 0005", email: "", bookings: 5, lastInteraction: "Yesterday", totalValue: 210000, status: "active", tags: ["Events"], preferences: "", consentSms: true, consentEmail: false },
  { id: "cu7", name: "Fatima Bello", phone: "+234 709 000 0006", email: "fatima@example.com", bookings: 0, lastInteraction: "Yesterday", totalValue: 0, status: "churned", tags: [], preferences: "", consentSms: false, consentEmail: false },
];

export const mockServices: Service[] = [
  { id: "s1", name: "Main Dining Room - Table", description: "Dinner table in main dining area", type: "table", price: 0, duration: 120, availability: "Mon-Sun", locationId: "l1", bookingRules: "Reserve for groups >6 by phone", aiVisible: true },
  { id: "s2", name: "Deluxe Hotel Room", description: "Deluxe room with city view", type: "room", price: 65000, duration: 1440, availability: "Mon-Sun", locationId: "l2", bookingRules: "Check-in after 3 PM", aiVisible: true },
  { id: "s3", name: "Full Body Massage", description: "60 min full body massage", type: "appointment", price: 36000, duration: 60, availability: "Tue-Sat", locationId: "l1", bookingRules: "Requires 24h notice", aiVisible: true },
  { id: "s4", name: "Private Event Package", description: "Private lounge hire for events", type: "event", price: 250000, duration: 240, availability: "By arrangement", locationId: "l1", bookingRules: "Deposit required", aiVisible: true },
  { id: "s5", name: "Weekend Brunch Add-on", description: "Add-on for weekend brunch", type: "addon", price: 8500, duration: 0, availability: "Sat-Sun", locationId: "l3", bookingRules: "", aiVisible: true },
  { id: "s6", name: "Executive Suite", description: "Executive suite with lounge access", type: "room", price: 120000, duration: 1440, availability: "Mon-Sun", locationId: "l2", bookingRules: "Check-in after 3 PM", aiVisible: true },
];

export const mockAIConfig: AIConfig = {
  assistantName: "Amara",
  voice: "Aria",
  language: "English (Nigeria)",
  accent: "Nigerian",
  tone: "warm",
  speakingSpeed: 1,
  pitch: 1,
  greeting: "Good [time of day], thank you for calling [Business]. This is Amara, your AI receptionist. How may I assist you today?",
  closingMessage: "Thank you for calling [Business]. Have a wonderful day!",
  personality: "Warm, professional and helpful, reflecting genuine Nigerian hospitality.",
};

export const mockAIBehavior: AIBehavior = {
  responseStyle: "Clear, concise and warm.",
  confirmationRules: ["Read back booking details", "Confirm cancellation", "Confirm payment or deposit"],
  uncertaintyHandling: "Ask a clarifying question; if still unsure, offer human transfer.",
  escalationThreshold: "Escalate to human when risk, anger, or repeated confusion is detected.",
  customerRecognition: true,
  memory: true,
  upsellBehavior: true,
  requireConfirmation: ["Create reservation", "Cancel reservation", "Take payment", "Modify booking"],
};

export const mockKnowledge: KnowledgeDoc[] = [
  { id: "k1", title: "FAQs - General", category: "FAQs", type: "faq", version: 3, lastUpdated: "2 days ago", createdBy: "Eleanor", status: "published", usedByAI: true, content: "Answers to common guest questions about location, parking, and contact details." },
  { id: "k2", title: "Dinner Menu", category: "Menus", type: "menu", version: 7, lastUpdated: "1 week ago", createdBy: "Chef Team", status: "published", usedByAI: true, content: "Current dinner menu with prices and descriptions for Main Dining Room." },
  { id: "k3", title: "Room Rates 2025", category: "Pricing", type: "pricing", version: 2, lastUpdated: "3 days ago", createdBy: "Revenue Team", status: "published", usedByAI: true, content: "Current room rates by category including corporate and promotional rates." },
  { id: "k4", title: "Cancellation Policy", category: "Policies", type: "policy", version: 5, lastUpdated: "1 month ago", createdBy: "Legal", status: "published", usedByAI: true, content: "Cancellation windows, fees, and exceptions." },
  { id: "k5", title: "Spa Services Guide", category: "Services", type: "service", version: 1, lastUpdated: "4 days ago", createdBy: "Spa Manager", status: "draft", usedByAI: false, content: "Descriptions of all spa treatments and packages." },
  { id: "k6", title: "Event Spaces Brochure", category: "Events", type: "brochure", version: 1, lastUpdated: "1 day ago", createdBy: "Events Team", status: "processing", usedByAI: false, content: "Capabilities and pricing for event spaces." },
];

export const mockFlows: ConversationFlow[] = [
  {
    id: "f1",
    name: "Default Booking Flow",
    version: 4,
    status: "published",
    updatedAt: "1 week ago",
    nodes: [
      { id: "n1", type: "start", label: "Incoming Call", x: 0, y: 0 },
      { id: "n2", type: "intent", label: "Identify Intent", x: 0, y: 120 },
      { id: "n3", type: "question", label: "FAQ", x: 0, y: 240 },
      { id: "n4", type: "tool", label: "Booking", x: 0, y: 240 },
      { id: "n5", type: "transfer", label: "Complaint → Human", x: 0, y: 240 },
    ],
    edges: [
      { id: "e1", source: "n1", target: "n2" },
      { id: "e2", source: "n2", target: "n3" },
      { id: "e3", source: "n2", target: "n4" },
      { id: "e4", source: "n2", target: "n5" },
    ],
  },
];

export const mockTools: Tool[] = [
  { id: "t1", name: "Check Availability", description: "Checks availability of tables/rooms/services", enabled: true, requiresConfirmation: false, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t2", name: "Create Reservation", description: "Creates a new reservation", enabled: true, requiresConfirmation: true, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t3", name: "Modify Reservation", description: "Modifies an existing reservation", enabled: true, requiresConfirmation: true, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t4", name: "Cancel Reservation", description: "Cancels a reservation", enabled: true, requiresConfirmation: true, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t5", name: "Lookup Customer", description: "Looks up customer profile by phone", enabled: true, requiresConfirmation: false, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t6", name: "Send Message", description: "Sends SMS/WhatsApp to customer", enabled: true, requiresConfirmation: false, allowedRoles: ["owner", "admin", "manager"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t7", name: "Transfer Call", description: "Transfers call to a human agent", enabled: true, requiresConfirmation: false, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t8", name: "Create Callback", description: "Schedules a callback for missed call", enabled: true, requiresConfirmation: false, allowedRoles: ["owner", "admin", "manager", "staff"], allowedLocations: ["l1", "l2", "l3"] },
  { id: "t9", name: "Create Payment Link", description: "Creates a payment link for deposit", enabled: true, requiresConfirmation: true, allowedRoles: ["owner", "admin", "manager"], allowedLocations: ["l1", "l2", "l3"] },
];

export const mockIntegrations: Integration[] = [
  { id: "i1", name: "Twilio Voice", category: "telephony", connected: true, lastSync: "Just now", health: "excellent" },
  { id: "i2", name: "VodaPay", category: "payments", connected: true, lastSync: "2 min ago", health: "good" },
  { id: "i3", name: "Google Calendar", category: "calendar", connected: true, lastSync: "5 min ago", health: "excellent" },
  { id: "i4", name: "Seven Rooms", category: "restaurant", connected: true, lastSync: "10 min ago", health: "good" },
  { id: "i5", name: "Hotel PMS Cloud", category: "hotel-pms", connected: false, health: undefined },
  { id: "i6", name: "HubSpot CRM", category: "crm", connected: false, health: undefined },
  { id: "i7", name: "WhatsApp Business", category: "messaging", connected: true, lastSync: "3 min ago", health: "excellent" },
];

export const mockPhoneNumbers: PhoneNumber[] = [
  { id: "p1", number: "+234 803 000 1122", locationId: "l1", provider: "Twilio", status: "active", calls: 1284, forwarding: "AI Receptionist" },
  { id: "p2", number: "+234 901 000 2233", locationId: "l2", provider: "Twilio", status: "active", calls: 862, forwarding: "AI Receptionist" },
  { id: "p3", number: "+234 705 000 3344", locationId: "l3", provider: "Twilio", status: "active", calls: 540, forwarding: "AI Receptionist" },
  { id: "p4", number: "+234 811 000 4455", locationId: "l1", provider: "VodaTalk", status: "paused", calls: 0, forwarding: "None" },
];

export const mockTeam: TeamMember[] = [
  { id: "m1", name: "Eleanor Adeyemi", email: "eleanor@grandmeridian.ng", role: "owner", location: "All", status: "active", lastActive: "Just now" },
  { id: "m2", name: "David Okafor", email: "david@grandmeridian.ng", role: "admin", location: "Main Branch", status: "active", lastActive: "5 min ago" },
  { id: "m3", name: "Sarah Johnson", email: "sarah@grandmeridian.ng", role: "manager", location: "Hotel", status: "active", lastActive: "20 min ago" },
  { id: "m4", name: "Michael Obi", email: "michael@grandmeridian.ng", role: "staff", location: "Main Branch", status: "active", lastActive: "1 hr ago" },
  { id: "m5", name: "Linda Ade", email: "linda@grandmeridian.ng", role: "manager", location: "Downtown Café", status: "invited", lastActive: "—" },
];

export const mockPermissionMatrix: PermissionMatrixRow[] = [
  { resource: "Calls", permissions: { owner: true, admin: true, manager: true, staff: true } },
  { resource: "Bookings", permissions: { owner: true, admin: true, manager: true, staff: true } },
  { resource: "AI Settings", permissions: { owner: true, admin: true, manager: true, staff: false } },
  { resource: "Billing", permissions: { owner: true, admin: true, manager: false, staff: false } },
  { resource: "Audit Logs", permissions: { owner: true, admin: true, manager: false, staff: false } },
  { resource: "Knowledge Base", permissions: { owner: true, admin: true, manager: true, staff: false } },
  { resource: "Team Management", permissions: { owner: true, admin: true, manager: false, staff: false } },
];

export const mockPlan: Plan = {
  id: "pl1",
  name: "Professional",
  monthlyCost: 120000,
  aiMinutes: 1000,
  aiMinutesUsed: 742,
  callsIncluded: 5000,
  callsUsed: 3840,
  messagingCredits: 2500,
};

export const mockInvoices: Invoice[] = [
  { id: "inv1", period: "August 2025", amount: 120000, status: "paid", date: "Sep 1, 2025" },
  { id: "inv2", period: "July 2025", amount: 120000, status: "paid", date: "Aug 1, 2025" },
  { id: "inv3", period: "June 2025", amount: 96000, status: "paid", date: "Jul 1, 2025" },
  { id: "inv4", period: "September 2025", amount: 132000, status: "pending", date: "Oct 1, 2025" },
];

export const mockAuditLogs: AuditLog[] = [
  { id: "al1", timestamp: "Today, 09:00", user: "Eleanor Adeyemi", action: "AI configuration changed", resource: "AI Receptionist", location: "Main Branch", ip: "102.89.45.12", result: "success" },
  { id: "al2", timestamp: "Today, 08:42", user: "David Okafor", action: "Reservation cancelled", resource: "Reservation #R6", location: "Main Branch", ip: "102.89.45.13", result: "success" },
  { id: "al3", timestamp: "Yesterday, 23:10", user: "System", action: "Prompt published", resource: "Conversation Flow v4", location: "—", ip: "—", result: "success" },
  { id: "al4", timestamp: "Yesterday, 21:05", user: "Sarah Johnson", action: "User invited", resource: "Team Member", location: "Hotel", ip: "102.89.45.20", result: "success" },
  { id: "al5", timestamp: "Yesterday, 18:30", user: "Eleanor Adeyemi", action: "Integration connected", resource: "WhatsApp Business", location: "All", ip: "102.89.45.12", result: "success" },
  { id: "al6", timestamp: "Yesterday, 15:22", user: "David Okafor", action: "Phone number modified", resource: "+234 803 000 1122", location: "Main Branch", ip: "102.89.45.13", result: "success" },
  { id: "al7", timestamp: "Yesterday, 11:40", user: "Michael Obi", action: "Login denied (invalid creds)", resource: "Session", location: "Main Branch", ip: "41.58.200.11", result: "denied" },
];

export const mockSystemStatus: SystemServiceStatus[] = [
  { name: "AI Engine", status: "operational", uptime: "99.99%", latency: 240, incidents: 0 },
  { name: "Telephony", status: "operational", uptime: "99.96%", latency: 120, incidents: 0 },
  { name: "Database", status: "operational", uptime: "100%", latency: 14, incidents: 0 },
  { name: "Booking Engine", status: "operational", uptime: "99.98%", latency: 85, incidents: 0 },
  { name: "Messaging", status: "operational", uptime: "99.91%", latency: 180, incidents: 1 },
  { name: "Payments", status: "operational", uptime: "99.95%", latency: 210, incidents: 0 },
];

export const mockNotifications: AppNotification[] = [
  { id: "n1", type: "booking", title: "New AI booking", body: "Adaeze Okonkwo booked a table for 4 tonight.", timestamp: "2 min ago", read: false },
  { id: "n2", type: "escalation", title: "Human escalation", body: "Complaint call escalated to manager.", timestamp: "8 min ago", read: false },
  { id: "n3", type: "missed-call", title: "Missed call recovered", body: "A missed call from +234 709 *** was recovered.", timestamp: "1 hr ago", read: false },
  { id: "n4", type: "usage-threshold", title: "AI minutes usage", body: "You've used 74% of your AI minutes.", timestamp: "3 hrs ago", read: true },
  { id: "n5", type: "payment", title: "Payment failed", body: "A payment link expired for reservation R6.", timestamp: "Yesterday", read: true },
];

export const escalationRules = [
  { id: "er1", condition: "Customer is angry", action: "Transfer to Manager" },
  { id: "er2", condition: "Emergency detected", action: "Human escalation immediately" },
  { id: "er3", condition: "AI confidence low", action: "Ask a clarifying question" },
  { id: "er4", condition: "Staff unavailable", action: "Schedule a callback" },
  { id: "er5", condition: "VIP customer", action: "Priority routing to manager" },
];
