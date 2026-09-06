# EasyRide API Reference

Base URL: `http://localhost:8081`

## Public
| Method | URL | Auth | Response |
|---|---|---|---|
| GET | `/api/health` | No | service health |
| GET | `/actuator/health` | No | health status |
| POST | `/api/auth/register` | No | authenticated user + JWT |
| POST | `/api/auth/login` | No | authenticated user + JWT |

## Authentication
| Method | URL | Role | Purpose |
|---|---|---|---|
| GET | `/api/auth/me` | authenticated | current user |
| PATCH | `/api/auth/profile` | authenticated | update profile |

## Administration
| Method | URL | Role |
|---|---|---|
| GET | `/api/admin/mid-admins` | SUPER_ADMIN |
| POST | `/api/admin/mid-admins` | SUPER_ADMIN |
| PATCH | `/api/admin/mid-admins/{id}/status` | SUPER_ADMIN |
| DELETE | `/api/admin/mid-admins/{id}` | SUPER_ADMIN |
| GET | `/api/admin/users` | SUPER_ADMIN |
| GET | `/api/admin/users/{id}` | SUPER_ADMIN |
| PATCH | `/api/admin/users/{id}/block` | SUPER_ADMIN |
| GET | `/api/admin/dashboard` | SUPER_ADMIN |

## Vehicles and Drivers
Ownership is derived from the authenticated account. Clients cannot assign another owner.

| Method | URL | Role |
|---|---|---|
| GET/POST | `/api/vehicles` | MID_ADMIN / SUPER_ADMIN |
| GET/PATCH/DELETE | `/api/vehicles/{id}` | owner / SUPER_ADMIN |
| GET/POST | `/api/drivers` | MID_ADMIN / SUPER_ADMIN |
| PUT/PATCH/DELETE | `/api/drivers/{id}` | owner / SUPER_ADMIN |
| GET | `/api/midadmin/dashboard` | MID_ADMIN |

## Booking
| Method | URL | Role | Notes |
|---|---|---|---|
| GET | `/api/bookings?page=0&size=20` | USER/MID_ADMIN/SUPER_ADMIN | role-scoped list |
| GET | `/api/bookings/{id}` | USER/MID_ADMIN/SUPER_ADMIN | ownership checked |
| PATCH | `/api/bookings/{id}/status` | USER/MID_ADMIN/SUPER_ADMIN | strict transitions |

Booking creation is intentionally performed by Ride/Rental services so final pricing remains server-controlled.

## Ride
| Method | URL | Role | Purpose |
|---|---|---|---|
| POST | `/api/rides` | USER | request ride and server-calculate fare |
| GET | `/api/rides?page=0&size=20` | USER/MID_ADMIN/SUPER_ADMIN | role-scoped list |
| PATCH | `/api/rides/{id}/status` | USER/MID_ADMIN/SUPER_ADMIN | lifecycle transition |

## Rental
| Method | URL | Role | Purpose |
|---|---|---|---|
| POST | `/api/rentals` | USER | validate dates, overlap and price |
| GET | `/api/rentals?page=0&size=20` | USER/MID_ADMIN/SUPER_ADMIN | role-scoped list |

## Pricing
| Method | URL | Role |
|---|---|---|
| POST | `/api/pricing/preview/ride` | authenticated |
| POST | `/api/pricing/preview/rental` | authenticated |

Preview prices are informational. Final ride/rental creation recalculates on the server.

## Notifications
| Method | URL | Role |
|---|---|---|
| GET | `/api/notifications?page=0&size=20` | authenticated |
| PATCH | `/api/notifications/{id}/read` | authenticated |

## Common errors
- `400` invalid request or pagination
- `401` missing/invalid authentication
- `403` role or ownership violation
- `404` resource not found
- `409` conflicting state, duplicate resource, unavailable vehicle, overlap, or invalid lifecycle transition
- `500` unexpected server failure
