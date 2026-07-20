import axios from 'axios';
import { getCurrentWeather, getWeatherForecast } from '../services/weather/forecast';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('Weather services', () => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
  });

  it('getWeatherForecast returns data with coords', async () => {
    const mockData = { days: [{ temp: 30 }], location: 'Somewhere' } as any;
    mockedAxios.get.mockResolvedValue({ data: mockData } as any);

    const data = await getWeatherForecast('10.0', '20.0', null);
    expect(mockedAxios.get).toHaveBeenCalledWith(expect.stringContaining('/weather/forecast'), expect.objectContaining({
      params: { latitude: '10.0', longitude: '20.0', address: null },
    }));
    expect(data).toBe(mockData);
  });

  it('getWeatherForecast returns data with address when coords missing', async () => {
    const mockData = { days: [], location: 'Hanoi, VN' } as any;
    mockedAxios.get.mockResolvedValue({ data: mockData } as any);

    const data = await getWeatherForecast(null, null, 'Hanoi, VN');
    expect(mockedAxios.get).toHaveBeenCalledWith(expect.stringContaining('/weather/forecast'), expect.objectContaining({
      params: { latitude: null, longitude: null, address: 'Hanoi, VN' },
    }));
    expect(data).toBe(mockData);
  });

  it('getWeatherForecast throws on error', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('Network Error'));
    await expect(getWeatherForecast('1','2', null)).rejects.toBeTruthy();
  });

  it('getCurrentWeather returns data', async () => {
    const mockData = { temp: 28, humidity: 60 } as any;
    mockedAxios.get.mockResolvedValue({ data: mockData } as any);

    const data = await getCurrentWeather('10.0', '20.0');
    expect(mockedAxios.get).toHaveBeenCalledWith(expect.stringContaining('/weather/current'), expect.objectContaining({
      params: { latitude: '10.0', longitude: '20.0' },
    }));
    expect(data).toBe(mockData);
  });

  it('getCurrentWeather throws on error', async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error('bad')); 
    await expect(getCurrentWeather('0','0')).rejects.toBeTruthy();
  });
});
