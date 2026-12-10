/*
  Warnings:

  - You are about to drop the column `requestedEndAt` on the `RescheduleRequests` table. All the data in the column will be lost.
  - You are about to drop the column `requestedStartAt` on the `RescheduleRequests` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "PolicyNotificationStage" AS ENUM ('DISPATCH', 'OUT_FOR_DELIVERY', 'ATTEMPT_FAILED');

-- CreateEnum
CREATE TYPE "FallbackAction" AS ENUM ('AUTO_RESCHEDULE', 'HOLD_AT_COLLECTION_POINT', 'RETURN_TO_HUB');

-- CreateEnum
CREATE TYPE "AvailabilityRequestStatus" AS ENUM ('PENDING', 'RESPONDED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AvailabilityResponseStatus" AS ENUM ('AVAILABLE_AS_REQUESTED', 'CUSTOM_TIME', 'UNAVAILABLE');

-- CreateEnum
CREATE TYPE "CollectionRequestStatus" AS ENUM ('REQUESTED', 'ACCEPTED', 'PARCEL_RECEIVED', 'READY_FOR_COLLECTION', 'COLLECTED', 'EXPIRED', 'ESCALATED');

-- CreateEnum
CREATE TYPE "AuditActionType" AS ENUM ('PARCEL_CREATED', 'STATUS_CHANGED', 'COLLECTION_POINT_CHANGED', 'ASSIGNMENT_UPDATED', 'RESCHEDULED', 'POLICY_UPDATED');

-- AlterTable
ALTER TABLE "Addresses" ADD COLUMN     "serviceAreaId" TEXT;

-- AlterTable
ALTER TABLE "ConnectedAccounts" ADD COLUMN     "courierProviderId" TEXT;

-- AlterTable
ALTER TABLE "DeliveryAssignments" ADD COLUMN     "deliverySlotId" TEXT,
ADD COLUMN     "isLeadAgent" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Notifications" ADD COLUMN     "availabilityRequestId" TEXT;

-- AlterTable
ALTER TABLE "Parcels" ADD COLUMN     "courierProviderId" TEXT;

-- AlterTable
ALTER TABLE "RescheduleRequests" DROP COLUMN "requestedEndAt",
DROP COLUMN "requestedStartAt",
ADD COLUMN     "confirmedSlotId" TEXT,
ADD COLUMN     "originalSlotId" TEXT,
ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "requestedSlotId" TEXT;

-- CreateTable
CREATE TABLE "ServiceAreas" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincodePrefix" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceAreas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentServiceAreas" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentServiceAreas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CourierProviders" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourierProviders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CourierWorkflowPolicies" (
    "id" TEXT NOT NULL,
    "courierProviderId" TEXT NOT NULL,
    "notificationStage" "PolicyNotificationStage" NOT NULL DEFAULT 'OUT_FOR_DELIVERY',
    "reminderCount" INTEGER NOT NULL DEFAULT 2,
    "reminderIntervalMinutes" INTEGER NOT NULL DEFAULT 120,
    "customerResponseDeadlineHours" INTEGER NOT NULL DEFAULT 24,
    "fallbackAction" "FallbackAction" NOT NULL DEFAULT 'HOLD_AT_COLLECTION_POINT',
    "reschedulingSupported" BOOLEAN NOT NULL DEFAULT true,
    "manualCoordinationRequired" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CourierWorkflowPolicies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AvailabilityRequests" (
    "id" TEXT NOT NULL,
    "parcelId" TEXT NOT NULL,
    "policyId" TEXT NOT NULL,
    "status" "AvailabilityRequestStatus" NOT NULL DEFAULT 'PENDING',
    "deadlineAt" TIMESTAMP(3) NOT NULL,
    "reminderCountSent" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AvailabilityRequests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AvailabilityResponses" (
    "id" TEXT NOT NULL,
    "availabilityRequestId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "responseStatus" "AvailabilityResponseStatus" NOT NULL,
    "preferredStartAt" TIMESTAMP(3),
    "preferredEndAt" TIMESTAMP(3),
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvailabilityResponses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliverySlotTemplates" (
    "id" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,
    "slotName" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliverySlotTemplates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DeliverySlots" (
    "id" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 50,
    "reservedCapacity" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DeliverySlots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AgentAvailability" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,
    "agentProfileUserId" TEXT,
    "status" "AvailabilityStatus" NOT NULL DEFAULT 'ONLINE',
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AgentAvailability_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectionPoints" (
    "id" TEXT NOT NULL,
    "shopName" TEXT NOT NULL,
    "ownerUserId" TEXT NOT NULL,
    "serviceAreaId" TEXT NOT NULL,
    "houseNumber" TEXT NOT NULL,
    "village" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "latitude" DECIMAL(10,8),
    "longitude" DECIMAL(11,8),
    "contactPhone" TEXT NOT NULL,
    "operatingHours" TEXT NOT NULL,
    "holdingCapacity" INTEGER NOT NULL DEFAULT 20,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CollectionPoints_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CollectionPointRequests" (
    "id" TEXT NOT NULL,
    "parcelId" TEXT NOT NULL,
    "collectionPointId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "status" "CollectionRequestStatus" NOT NULL DEFAULT 'REQUESTED',
    "acceptedAt" TIMESTAMP(3),
    "parcelReceivedAt" TIMESTAMP(3),
    "readyForCollectionAt" TIMESTAMP(3),
    "collectedAt" TIMESTAMP(3),
    "holdingExpiryAt" TIMESTAMP(3),
    "adminReassignedBy" TEXT,
    "reassignmentReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CollectionPointRequests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperationsAuditLogs" (
    "id" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "parcelId" TEXT,
    "courierProviderId" TEXT,
    "actionType" "AuditActionType" NOT NULL,
    "previousValues" JSONB,
    "newValues" JSONB,
    "reason" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OperationsAuditLogs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ServiceAreas_district_state_idx" ON "ServiceAreas"("district", "state");

-- CreateIndex
CREATE INDEX "AgentServiceAreas_agentId_idx" ON "AgentServiceAreas"("agentId");

-- CreateIndex
CREATE INDEX "AgentServiceAreas_serviceAreaId_idx" ON "AgentServiceAreas"("serviceAreaId");

-- CreateIndex
CREATE UNIQUE INDEX "AgentServiceAreas_agentId_serviceAreaId_key" ON "AgentServiceAreas"("agentId", "serviceAreaId");

-- CreateIndex
CREATE UNIQUE INDEX "CourierProviders_name_key" ON "CourierProviders"("name");

-- CreateIndex
CREATE UNIQUE INDEX "CourierProviders_code_key" ON "CourierProviders"("code");

-- CreateIndex
CREATE INDEX "CourierProviders_code_idx" ON "CourierProviders"("code");

-- CreateIndex
CREATE INDEX "CourierWorkflowPolicies_courierProviderId_idx" ON "CourierWorkflowPolicies"("courierProviderId");

-- CreateIndex
CREATE INDEX "AvailabilityRequests_parcelId_idx" ON "AvailabilityRequests"("parcelId");

-- CreateIndex
CREATE INDEX "AvailabilityRequests_status_idx" ON "AvailabilityRequests"("status");

-- CreateIndex
CREATE INDEX "AvailabilityResponses_availabilityRequestId_idx" ON "AvailabilityResponses"("availabilityRequestId");

-- CreateIndex
CREATE INDEX "DeliverySlotTemplates_serviceAreaId_idx" ON "DeliverySlotTemplates"("serviceAreaId");

-- CreateIndex
CREATE INDEX "DeliverySlots_serviceAreaId_date_idx" ON "DeliverySlots"("serviceAreaId", "date");

-- CreateIndex
CREATE INDEX "AgentAvailability_agentId_idx" ON "AgentAvailability"("agentId");

-- CreateIndex
CREATE INDEX "AgentAvailability_serviceAreaId_idx" ON "AgentAvailability"("serviceAreaId");

-- CreateIndex
CREATE INDEX "CollectionPoints_serviceAreaId_idx" ON "CollectionPoints"("serviceAreaId");

-- CreateIndex
CREATE INDEX "CollectionPoints_ownerUserId_idx" ON "CollectionPoints"("ownerUserId");

-- CreateIndex
CREATE INDEX "CollectionPointRequests_parcelId_idx" ON "CollectionPointRequests"("parcelId");

-- CreateIndex
CREATE INDEX "CollectionPointRequests_collectionPointId_idx" ON "CollectionPointRequests"("collectionPointId");

-- CreateIndex
CREATE INDEX "CollectionPointRequests_status_idx" ON "CollectionPointRequests"("status");

-- CreateIndex
CREATE INDEX "OperationsAuditLogs_actorUserId_idx" ON "OperationsAuditLogs"("actorUserId");

-- CreateIndex
CREATE INDEX "OperationsAuditLogs_parcelId_idx" ON "OperationsAuditLogs"("parcelId");

-- CreateIndex
CREATE INDEX "OperationsAuditLogs_timestamp_idx" ON "OperationsAuditLogs"("timestamp");

-- CreateIndex
CREATE INDEX "Addresses_serviceAreaId_idx" ON "Addresses"("serviceAreaId");

-- CreateIndex
CREATE INDEX "ConnectedAccounts_courierProviderId_idx" ON "ConnectedAccounts"("courierProviderId");

-- CreateIndex
CREATE INDEX "DeliveryAssignments_deliverySlotId_idx" ON "DeliveryAssignments"("deliverySlotId");

-- CreateIndex
CREATE INDEX "Notifications_availabilityRequestId_idx" ON "Notifications"("availabilityRequestId");

-- CreateIndex
CREATE INDEX "Parcels_courierProviderId_idx" ON "Parcels"("courierProviderId");

-- AddForeignKey
ALTER TABLE "AgentServiceAreas" ADD CONSTRAINT "AgentServiceAreas_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentServiceAreas" ADD CONSTRAINT "AgentServiceAreas_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Addresses" ADD CONSTRAINT "Addresses_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CourierWorkflowPolicies" ADD CONSTRAINT "CourierWorkflowPolicies_courierProviderId_fkey" FOREIGN KEY ("courierProviderId") REFERENCES "CourierProviders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Parcels" ADD CONSTRAINT "Parcels_courierProviderId_fkey" FOREIGN KEY ("courierProviderId") REFERENCES "CourierProviders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConnectedAccounts" ADD CONSTRAINT "ConnectedAccounts_courierProviderId_fkey" FOREIGN KEY ("courierProviderId") REFERENCES "CourierProviders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliveryAssignments" ADD CONSTRAINT "DeliveryAssignments_deliverySlotId_fkey" FOREIGN KEY ("deliverySlotId") REFERENCES "DeliverySlots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvailabilityRequests" ADD CONSTRAINT "AvailabilityRequests_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "Parcels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvailabilityRequests" ADD CONSTRAINT "AvailabilityRequests_policyId_fkey" FOREIGN KEY ("policyId") REFERENCES "CourierWorkflowPolicies"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvailabilityResponses" ADD CONSTRAINT "AvailabilityResponses_availabilityRequestId_fkey" FOREIGN KEY ("availabilityRequestId") REFERENCES "AvailabilityRequests"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvailabilityResponses" ADD CONSTRAINT "AvailabilityResponses_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverySlotTemplates" ADD CONSTRAINT "DeliverySlotTemplates_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverySlots" ADD CONSTRAINT "DeliverySlots_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DeliverySlots" ADD CONSTRAINT "DeliverySlots_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "DeliverySlotTemplates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentAvailability" ADD CONSTRAINT "AgentAvailability_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "Users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentAvailability" ADD CONSTRAINT "AgentAvailability_agentProfileUserId_fkey" FOREIGN KEY ("agentProfileUserId") REFERENCES "AgentProfiles"("userId") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AgentAvailability" ADD CONSTRAINT "AgentAvailability_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescheduleRequests" ADD CONSTRAINT "RescheduleRequests_originalSlotId_fkey" FOREIGN KEY ("originalSlotId") REFERENCES "DeliverySlots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescheduleRequests" ADD CONSTRAINT "RescheduleRequests_requestedSlotId_fkey" FOREIGN KEY ("requestedSlotId") REFERENCES "DeliverySlots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RescheduleRequests" ADD CONSTRAINT "RescheduleRequests_confirmedSlotId_fkey" FOREIGN KEY ("confirmedSlotId") REFERENCES "DeliverySlots"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPoints" ADD CONSTRAINT "CollectionPoints_ownerUserId_fkey" FOREIGN KEY ("ownerUserId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPoints" ADD CONSTRAINT "CollectionPoints_serviceAreaId_fkey" FOREIGN KEY ("serviceAreaId") REFERENCES "ServiceAreas"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPointRequests" ADD CONSTRAINT "CollectionPointRequests_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "Parcels"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPointRequests" ADD CONSTRAINT "CollectionPointRequests_collectionPointId_fkey" FOREIGN KEY ("collectionPointId") REFERENCES "CollectionPoints"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPointRequests" ADD CONSTRAINT "CollectionPointRequests_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CollectionPointRequests" ADD CONSTRAINT "CollectionPointRequests_adminReassignedBy_fkey" FOREIGN KEY ("adminReassignedBy") REFERENCES "Users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationsAuditLogs" ADD CONSTRAINT "OperationsAuditLogs_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "Users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationsAuditLogs" ADD CONSTRAINT "OperationsAuditLogs_parcelId_fkey" FOREIGN KEY ("parcelId") REFERENCES "Parcels"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OperationsAuditLogs" ADD CONSTRAINT "OperationsAuditLogs_courierProviderId_fkey" FOREIGN KEY ("courierProviderId") REFERENCES "CourierProviders"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notifications" ADD CONSTRAINT "Notifications_availabilityRequestId_fkey" FOREIGN KEY ("availabilityRequestId") REFERENCES "AvailabilityRequests"("id") ON DELETE SET NULL ON UPDATE CASCADE;
