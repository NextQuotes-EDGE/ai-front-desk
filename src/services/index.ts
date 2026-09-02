import type {
  Appointment,
  AIConfig,
  AIBehavior,
  AnalyticsData,
  AuditLog,
  Call,
  Customer,
  Integration,
  Invoice,
  KnowledgeDoc,
  KnowledgeVersion,
  Location,
  NotificationType,
  PermissionMatrixRow,
  PhoneNumber,
  Plan,
  Reservation,
  Service,
  SystemServiceStatus,
  TeamMember,
  Tool,
} from "@/types";

// Simulated latency + typed interfaces so these can later map 1:1 to the Fastify API.
const delay = (ms = 200) => new Promise((r) => setTimeout(r, ms));

export async function fetchCalls(): Promise<Call[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockCalls;
}

export async function fetchReservations(): Promise<Reservation[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockReservations;
}

export async function fetchAppointments(): Promise<Appointment[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockAppointments;
}

export async function fetchCustomers(): Promise<Customer[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockCustomers;
}

export async function fetchServices(): Promise<Service[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockServices;
}

export async function fetchLocations(): Promise<Location[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockLocations;
}

export async function fetchAIConfig(): Promise<AIConfig> {
  await delay();
  return (await import("@/lib/mock-data")).mockAIConfig;
}

export async function fetchAIBehavior(): Promise<AIBehavior> {
  await delay();
  return (await import("@/lib/mock-data")).mockAIBehavior;
}

export async function fetchKnowledge(): Promise<KnowledgeDoc[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockKnowledge;
}

export async function fetchKnowledgeVersions(): Promise<KnowledgeVersion[]> {
  await delay(100);
  return [
    { version: 3, updatedAt: "2 days ago", by: "Eleanor", note: "Updated FAQs" },
    { version: 2, updatedAt: "1 week ago", by: "David", note: "Added menu items" },
    { version: 1, updatedAt: "1 month ago", by: "Eleanor", note: "Initial creation" },
  ];
}

export async function fetchTools(): Promise<Tool[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockTools;
}

export async function fetchIntegrations(): Promise<Integration[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockIntegrations;
}

export async function fetchPhoneNumbers(): Promise<PhoneNumber[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockPhoneNumbers;
}

export async function fetchTeam(): Promise<TeamMember[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockTeam;
}

export async function fetchPermissionMatrix(): Promise<PermissionMatrixRow[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockPermissionMatrix;
}

export async function fetchPlan(): Promise<Plan> {
  await delay();
  return (await import("@/lib/mock-data")).mockPlan;
}

export async function fetchInvoices(): Promise<Invoice[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockInvoices;
}

export async function fetchAuditLogs(): Promise<AuditLog[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockAuditLogs;
}

export async function fetchSystemStatus(): Promise<SystemServiceStatus[]> {
  await delay();
  return (await import("@/lib/mock-data")).mockSystemStatus;
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  await delay();
  return (await import("@/lib/mock-analytics")).mockAnalytics;
}

export async function fetchEscalationRules() {
  await delay();
  return (await import("@/lib/mock-data")).escalationRules;
}

export async function fetchNotifications() {
  await delay(150);
  return (await import("@/lib/mock-data")).mockNotifications;
}

export const notificationService = {
  async list() {
    return fetchNotifications();
  },
  async markAllRead() {
    await delay(100);
    return { ok: true };
  },
  async preferences() {
    await delay(100);
    return {
      booking: true,
      "failed-booking": true,
      escalation: true,
      "missed-call": true,
      outage: true,
      "low-confidence": true,
      "usage-threshold": true,
      payment: true,
    } as Record<NotificationType, boolean>;
  },
};
