# API Design Document — Rural Delivery Intelligence Platform

## 1. Base URL & Versioning
All API endpoints are prefixed with `/api/v1`.

## 2. Implemented Endpoints
### Health Check
- **URL:** `/api/v1/health`
- **Method:** `GET`
- **Description:** Returns the operational health status of the backend service.
- **Response Example:**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-14T10:00:00.000Z",
    "service": "rural-delivery-api"
  }
  ```

## 3. Planned Endpoints (Not Yet Implemented)
- Address Management APIs (`/api/v1/addresses`)
- Parcel & Aggregation APIs (`/api/v1/parcels`)
- Delivery Assignment & Agent APIs (`/api/v1/deliveries`)
- Customer Availability APIs (`/api/v1/availability`)
