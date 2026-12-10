import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { getAuditLogsQuerySchema } from "./audit-logs.validation.js";

type GetQuery = z.infer<typeof getAuditLogsQuerySchema>;

export async function getAuditLogs(query: GetQuery) {
  const { page, limit, actorUserId, parcelId, actionType } = query;
  const skip = (page - 1) * limit;

  const where = {
    ...(actorUserId && { actorUserId }),
    ...(parcelId && { parcelId }),
    ...(actionType && { actionType }),
  };

  const [logs, total] = await Promise.all([
    prisma.operationsAuditLogs.findMany({
      where,
      skip,
      take: limit,
      include: {
        actor: { select: { id: true, name: true, email: true } },
        parcel: { select: { id: true, trackingId: true, currentStatus: true } },
        courierProvider: { select: { id: true, name: true } },
      },
      orderBy: { timestamp: "desc" },
    }),
    prisma.operationsAuditLogs.count({ where }),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
