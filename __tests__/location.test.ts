import * as Location from 'expo-location';
import { getGpsLocation, refreshGpsLocation } from '../src/lib/location';
import { useSettings, type SavedLocation } from '../src/store/settings';

jest.mock('expo-location', () => ({
  Accuracy: { Balanced: 3 },
  getForegroundPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestForegroundPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getCurrentPositionAsync: jest.fn(),
  getLastKnownPositionAsync: jest.fn(async () => null),
  reverseGeocodeAsync: jest.fn(async () => []),
}));

const getCurrentPosition = jest.mocked(Location.getCurrentPositionAsync);

const cairo: SavedLocation = {
  latitude: 30.04,
  longitude: 31.24,
  name: 'Cairo, Egypt',
  countryCode: 'EG',
  source: 'gps',
  updatedAt: 0,
};

beforeEach(() => getCurrentPosition.mockReset());

test('the automatic check never opens the Location Accuracy dialog, and keeps the saved place if it fails', async () => {
  useSettings.getState().set({ location: cairo });
  getCurrentPosition.mockRejectedValue(new Error('Current location is unavailable'));

  await refreshGpsLocation();

  expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  expect(getCurrentPosition).toHaveBeenCalledWith(expect.objectContaining({ mayShowUserSettingsDialog: false }));
  expect(Location.getLastKnownPositionAsync).toHaveBeenCalled();
  expect(useSettings.getState().location).toEqual(cairo);
});

test('the GPS button may open the dialog', async () => {
  getCurrentPosition.mockResolvedValue({
    coords: { latitude: 30.04, longitude: 31.24 },
  } as Location.LocationObject);

  expect(await getGpsLocation()).toMatchObject({ source: 'gps', countryCode: 'EG' });
  expect(getCurrentPosition).toHaveBeenCalledWith(expect.objectContaining({ mayShowUserSettingsDialog: true }));
});
