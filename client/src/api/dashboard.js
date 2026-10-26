import api from './axios';

export const getHotspots = async (params = {}) => {
  const { data } = await api.get('/hotspots', { params });
  return data;
};

export const getHotspot = async (id) => {
  const { data } = await api.get(`/hotspots/${id}`);
  return data;
};

export const getHotspotSummary = async (params = {}) => {
  const { data } = await api.get('/hotspots/summary', { params });
  return data;
};

export const getHotspotAnalytics = async (params = {}) => {
  const { data } = await api.get('/hotspots/analytics', { params });
  return data;
};

export const getAlerts = async () => {
  const { data } = await api.get('/alerts');
  return data;
};

export const createHotspot = async (hotspotData) => {
  const { data } = await api.post('/hotspots', hotspotData);
  return data;
};

export const deleteHotspot = async (id) => {
  const { data } = await api.delete(`/hotspots/${id}`);
  return data;
};

export const updateHotspot = async (id, updates) => {
  const { data } = await api.put(`/hotspots/${id}`, updates);
  return data;
};

export const getActivities = async (params = {}) => {
  const { data } = await api.get('/activities', { params: { limit: 20, ...params } });
  return data;
};
