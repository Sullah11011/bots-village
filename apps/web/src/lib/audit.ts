import { prisma } from "@/lib/db";

export async function audit(params: {
  userId?: string | null; action: string; entity?: string; entityId?: string;
  meta?: Record<string, string | number | boolean | null>; ip?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: { userId: params.userId ?? null, action: params.action, entity: params.entity,
              entityId: params.entityId, meta: params.meta ?? {}, ip: params.ip },
    });
  } catch (e) {
    // Auditing must never break the request, but failures should be visible.
    console.error("audit log write failed", e);
  }
}
