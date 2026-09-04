import { apiRequest } from './apiClient';

const toBackendDriver = (driver) => ({
  name: driver.name?.trim(),
  phone: driver.phone?.trim(),
  licenseNumber: (driver.licenseNumber || driver.license || '').trim().toUpperCase(),
  ownerId: driver.addedBy ?? null,
});

const fromBackendDriver = (driver) => ({
  ...driver,
  license: driver.licenseNumber,
  addedBy: driver.ownerId,
});

export const driverApi = {
  list: (all = false) => apiRequest(`/api/drivers?all=${all}`).then((drivers) => drivers.map(fromBackendDriver)),
  get: (id) => apiRequest(`/api/drivers/${id}`).then(fromBackendDriver),
  create: (driver) => apiRequest('/api/drivers', {
    method: 'POST',
    body: toBackendDriver(driver),
  }).then(fromBackendDriver),
  update: (id, driver) => apiRequest(`/api/drivers/${id}`, {
    method: 'PUT',
    body: toBackendDriver(driver),
  }).then(fromBackendDriver),
  setAvailability: (id, available) => apiRequest(`/api/drivers/${id}/availability`, {
    method: 'PATCH',
    body: { available },
  }).then(fromBackendDriver),
  remove: (id) => apiRequest(`/api/drivers/${id}`, { method: 'DELETE' }),
};

export { fromBackendDriver, toBackendDriver };
