import { apiRequest } from './apiClient';

const toBackendVehicle = (vehicle, includeOwner = false) => {
  const payload = {
    name: vehicle.name?.trim(),
    model: vehicle.model?.trim(),
    modelYear: Number(vehicle.year),
    category: vehicle.category,
    fuel: vehicle.fuel,
    seats: Number(vehicle.seats),
    transmission: vehicle.transmission,
    registrationNumber: vehicle.regNumber?.trim().toUpperCase(),
    baseFare: vehicle.baseFare === '' ? null : Number(vehicle.baseFare),
    perKm: vehicle.perKm === '' ? null : Number(vehicle.perKm),
    pricePerDay: vehicle.pricePerDay === '' ? null : Number(vehicle.pricePerDay),
    pricePerHour: vehicle.pricePerHour === '' ? null : Number(vehicle.pricePerHour),
    features: vehicle.features?.trim() || null,
    vehicleType: String(vehicle.vehicleType || 'ride').toUpperCase(),
    badge: vehicle.badge || null,
    imageUrl: vehicle.imageUrl || vehicle.image || null,
  };

  if (includeOwner) payload.ownerId = vehicle.addedBy ?? null;
  return payload;
};

const fromBackendVehicle = (vehicle) => ({
  ...vehicle,
  year: vehicle.modelYear,
  regNumber: vehicle.registrationNumber,
  reviews: vehicle.reviewCount,
  image: vehicle.imageUrl,
  addedBy: vehicle.ownerId,
  vehicleType: String(vehicle.vehicleType).toLowerCase(),
  status: String(vehicle.status).toLowerCase(),
});

const mapList = (vehicles) => vehicles.map(fromBackendVehicle);

export const vehicleApi = {
  list: (all = false) => apiRequest(`/api/vehicles?all=${all}`).then(mapList),
  get: (id) => apiRequest(`/api/vehicles/${id}`).then(fromBackendVehicle),
  create: (vehicle) => apiRequest('/api/vehicles', {
    method: 'POST',
    body: toBackendVehicle(vehicle, true),
  }).then(fromBackendVehicle),
  update: (id, vehicle) => apiRequest(`/api/vehicles/${id}`, {
    method: 'PATCH',
    body: toBackendVehicle(vehicle),
  }).then(fromBackendVehicle),
  setStatus: (id, status) => apiRequest(`/api/vehicles/${id}/status`, {
    method: 'PATCH',
    body: { status: String(status).toUpperCase() },
  }).then(fromBackendVehicle),
  setAvailability: (id, available) => apiRequest(`/api/vehicles/${id}/availability`, {
    method: 'PATCH',
    body: { available },
  }).then(fromBackendVehicle),
  remove: (id) => apiRequest(`/api/vehicles/${id}`, { method: 'DELETE' }),
};

export { fromBackendVehicle, toBackendVehicle };
