export type ID = string;

// ============ TENANT / ORGANIZATION ============
export interface Tenant {
  id: ID;
  name: string;
  subtitle: string;
  logoUrl?: string;
  defaultCurrency: string;
  timezone: string;
  plan: string;
}

export interface Location {
  id: ID;
  name: string;
  address: string;
  phone: string;
  timezone: string;
  status: "active" | "inactive";
  calls: number;
  bookings: number;
  revenue: number;
}

// ============ BUSINESS HOURS ============
export type DayOfWeek =
  | "monday" | "tuesday" | "wednesday" | "thursday" | "friday" | "saturday" | "sunday";

export interface HoursSegment {
  open: string;
  close: string;
}

export interface DayHours {
  day: DayOfWeek;
  open: boolean;
  segments: HoursSegment[];
  note?: string;
}

// ============ CALLS ============
export type CallStatus =
  | "handling" | "waiting" | "escalating" | "transferring" | "completed" | "failed" | "missed" | "recovered";

export type CallIntent =
  | "reservation" | "pricing" | "availability" | "directions" | "cancellation"
  | "complaint" | "appointment" | "question" | "callback" | "other";

export type CallOutcome =
  | "booked" | "scheduled" | "answered" | "escalated" | "cancelled" | "callback" | "unresolved";

export interface TranscriptSegment {
  id: ID;
  speaker: "ai" | "caller";
  text: string;
  timestamp: string;
  confidence?: number;
  toolCall?: string;
  intent?: CallIntent;
}

export interface CallEvent {
  id: ID;
  type: string;
  label: string;
  timestamp: string;
}

export interface Call {
  id: ID;
  callerNumber: string;
  callerName?: string;
  intent: CallIntent;
  locationId: ID;
  locationName: string;
  status: CallStatus;
  outcome?: CallOutcome;
  duration: string;
  durationSeconds: number;
  aiOrHuman: "AI" | "Human";
  revenue: number;
  date: string;
  sentiment?: "positive" | "neutral" | "negative";
  language: string;
  agent: string;
  confidence: number;
  transcript: TranscriptSegment[];
  entities: { key: string; value: string }[];
  toolsUsed: string[];
  events: CallEvent[];
  summary?: string;
}

// ============ RESERVATIONS / BOOKINGS ============
export type BookingStatus = "confirmed" | "pending" | "cancelled" | "completed" | "waitlisted";

export type BookingSource = "ai" | "phone" | "walk-in" | "online";

export interface Reservation {
  id: ID;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  guests: number;
  location: string;
  area?: string;
  status: BookingStatus;
  source: BookingSource;
  aiAssisted: boolean;
  revenue: number;
  notes?: string;
}

export interface Appointment {
  id: ID;
  customerName: string;
  service: string;
  staff: string;
  date: string;
  time: string;
  duration: number;
  status: BookingStatus;
}

// ============ CUSTOMERS ============
export interface Customer {
  id: ID;
  name: string;
  phone: string;
  email?: string;
  bookings: number;
  lastInteraction: string;
  totalValue: number;
  status: "active" | "vip" | "new" | "churned";
  tags: string[];
  preferences?: string;
  consentSms: boolean;
  consentEmail: boolean;
  notes?: string;
}

// ============ SERVICES ============
export type ServiceType = "table" | "room" | "appointment" | "event" | "package" | "addon";

export interface Service {
  id: ID;
  name: string;
  description: string;
  type: ServiceType;
  price: number;
  duration: number;
  availability: string;
  locationId: ID;
  bookingRules: string;
  aiVisible: boolean;
}

// ============ AI ============
export type Tone = "warm" | "professional" | "friendly" | "concise" | "luxury" | "casual";

export interface AIConfig {
  assistantName: string;
  voice: string;
  language: string;
  accent: string;
  tone: Tone;
  speakingSpeed: number;
  pitch: number;
  greeting: string;
  closingMessage: string;
  personality: string;
}

export interface AIBehavior {
  responseStyle: string;
  confirmationRules: string[];
  uncertaintyHandling: string;
  escalationThreshold: string;
  customerRecognition: boolean;
  memory: boolean;
  upsellBehavior: boolean;
  requireConfirmation: string[];
}

export type KnowledgeStatus = "draft" | "processing" | "published" | "archived";

export interface KnowledgeDoc {
  id: ID;
  title: string;
  category: string;
  type: string;
  version: number;
  lastUpdated: string;
  createdBy: string;
  status: KnowledgeStatus;
  usedByAI: boolean;
  content: string;
}

export interface KnowledgeVersion {
  version: number;
  updatedAt: string;
  by: string;
  note: string;
}

// ============ FLOWS ============
export interface FlowNode {
  id: ID;
  type: string;
  label: string;
  x: number;
  y: number;
}

export interface FlowEdge {
  id: ID;
  source: ID;
  target: ID;
}

export interface ConversationFlow {
  id: ID;
  name: string;
  version: number;
  status: "draft" | "published" | "archived";
  nodes: FlowNode[];
  edges: FlowEdge[];
  updatedAt: string;
}

// ============ TOOLS ============
export interface Tool {
  id: ID;
  name: string;
  description: string;
  enabled: boolean;
  requiresConfirmation: boolean;
  allowedRoles: string[];
  allowedLocations: ID[];
}

// ============ INTEGRATIONS ============
export type IntegrationCategory =
  | "telephony" | "hotel-pms" | "restaurant" | "calendar" | "crm" | "messaging" | "payments";

export interface Integration {
  id: ID;
  name: string;
  category: IntegrationCategory;
  connected: boolean;
  lastSync?: string;
  health?: "excellent" | "good" | "degraded" | "offline";
}

export interface PhoneNumber {
  id: ID;
  number: string;
  locationId: ID;
  provider: string;
  status: "active" | "paused" | "failed";
  calls: number;
  forwarding: string;
}

// ============ TEAM / ROLES ============
export type RoleName = "owner" | "admin" | "manager" | "staff";

export interface TeamMember {
  id: ID;
  name: string;
  email: string;
  role: RoleName;
  location: string;
  status: "active" | "invited" | "suspended";
  lastActive: string;
}

export interface PermissionMatrixRow {
  resource: string;
  permissions: Record<RoleName, boolean>;
}

// ============ BILLING ============
export interface Plan {
  id: ID;
  name: string;
  monthlyCost: number;
  aiMinutes: number;
  aiMinutesUsed: number;
  callsIncluded: number;
  callsUsed: number;
  messagingCredits: number;
}

export interface Invoice {
  id: ID;
  period: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  date: string;
}

// ============ AUDIT ============
export interface AuditLog {
  id: ID;
  timestamp: string;
  user: string;
  action: string;
  resource: string;
  location: string;
  ip: string;
  result: "success" | "failed" | "denied";
}

// ============ SYSTEM STATUS ============
export type SystemServiceName =
  | "AI Engine" | "Telephony" | "Database" | "Booking Engine" | "Messaging" | "Payments";

export interface SystemServiceStatus {
  name: SystemServiceName;
  status: "operational" | "degraded" | "outage";
  uptime: string;
  latency: number;
  incidents: number;
}

// ============ NOTIFICATIONS ============
export type NotificationType =
  | "booking" | "failed-booking" | "escalation" | "missed-call"
  | "outage" | "low-confidence" | "usage-threshold" | "payment";

export interface AppNotification {
  id: ID;
  type: NotificationType;
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

// ============ ANALYTICS ============
export interface Kpi {
  label: string;
  value: string;
  delta: string;
  deltaTrend: "up" | "down";
  icon: string;
}

export interface SeriesPoint {
  label: string;
  incoming: number;
  answered: number;
  missed: number;
  transferred: number;
  recovered: number;
}

export interface OutcomeSlice {
  name: string;
  value: number;
  color: string;
}

export interface IntentRank {
  name: string;
  value: number;
}

export interface FunnelStage {
  label: string;
  value: string;
  raw: number;
  /** Count used to size the funnel bar (e.g. number of calls/bookings), NOT the monetary value. */
  count: number;
  /** Stage-to-previous conversion rate (%), when applicable. */
  conversionPct?: number;
  /** Monetary value attributed at this stage, if applicable. */
  amount?: number;
  /** How many units dropped off entering/leaving this stage. */
  dropoff?: number;
  /** Brand-ish accent for the funnel layer. */
  color?: string;
  /** Additional descriptive line. */
  detail?: string;
}

// ============ CALL -> REVENUE ATTRIBUTION ============
export interface RevenueSource {
  source: string;
  value: number;
  sharePct: number;
  color: string;
}

export interface RevenueByIntent {
  intent: string;
  count: number;
  value: number;
  color: string;
}

export interface HandlerAttribution {
  handler: "AI" | "Human";
  calls: number;
  bookings: number;
  revenue: number;
  conversionPct: number;
  color: string;
}

export interface TimeToValueBucket {
  label: string;
  bookings: number;
  value: number;
}

export interface RevenueAttribution {
  funnel: FunnelStage[];
  bySource: RevenueSource[];
  byIntent: RevenueByIntent[];
  byHandler: HandlerAttribution[];
  timeToValue: TimeToValueBucket[];
  headline: {
    period: string;
    previousTotal: number;
    total: number;
    conversionPct: number;
    avgBookingValue: number;
    upsellRevenue: number;
    recoveredRevenue: number;
  };
}

export interface TargetMetric {
  label: string;
  actual: string;
  actualValue: number;
  target: string;
  onTrack: boolean;
  unit?: string;
}

export interface QualityScore {
  total: number;
  max: number;
  breakdown: { label: string; score: number }[];
}

export interface AnalyticsData {
  kpis: Kpi[];
  callsOverTime: SeriesPoint[];
  outcomes: OutcomeSlice[];
  topIntents: IntentRank[];
  funnel: FunnelStage[];
  aiPerformance: TargetMetric[];
  peakHours: { hour: string; calls: number }[];
  quality: QualityScore;
  attribution?: RevenueAttribution;
}
