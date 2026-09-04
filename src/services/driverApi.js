import { apiRequest } from './apiClient';

const toBackendDriver = (driver, includeOwner = false) => {
  const payload = {
    name: driver.name?.trim(),
    phone: driver.phone?.trim(),
    licenseNumber: (driver.licenseNumber || driver.license || '').trim().toUpperCase(),
  };

  if (includeOwner) payload.ownerId = driver.addedBy ?? null;
  return payload;
};

const fromBackendDriver = (driver) => ({
  ...driver,
  license: driver.licenseNumber,
  addedBy: driver.ownerId,
});

const mapList = (drivers) => drivers.map(fromBackendDriver);

export const driverApi = {
  list: (all = false) => apiRequest(`/api/drivers?all=${all}`).then(mapList),
  get: (id) => apiRequest(`/api/drivers/${id}`).then(fromBackendDriver),
  create: (driver) => apiRequest('/api/drivers', {
    method: 'POST',
    body: toBackendDriver(driver, true),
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
