import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../redis/redis.service';
import { WeatherQueryDto, CreateWeatherSensorDto } from './dto/weather.dto';

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);
  private readonly apiKey: string;

  constructor(
    private prisma: PrismaService,
    private redisService: RedisService,
  ) {
    this.apiKey = process.env.OPENWEATHER_API_KEY || '';
  }

  async getCurrentWeather(query: WeatherQueryDto) {
    const lat = query.lat || -0.3031;
    const lon = query.lon || 36.08;
    const cacheKey = `weather:current:${lat}:${lon}`;

    const cached = await this.redisService.get(cacheKey);
    if (cached) return JSON.parse(cached);

    if (!this.apiKey) {
      const mockData = {
        location: 'Nakuru Estate',
        lat,
        lon,
        temperatureCelsius: 22.4,
        feelsLikeCelsius: 22.1,
        humidityPercentage: 68,
        windSpeedMs: 3.6,
        pressureHpa: 1014,
        condition: 'Partly Cloudy',
        icon: '02d',
        uvIndex: 6.5,
        updatedAt: new Date().toISOString(),
      };
      await this.redisService.set(cacheKey, JSON.stringify(mockData), 600); // 10 mins
      return mockData;
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${this.apiKey}`;
      const response = await axios.get(url);
      const data = response.data;

      const formatted = {
        location: data.name || 'Nakuru Estate',
        lat,
        lon,
        temperatureCelsius: data.main.temp,
        feelsLikeCelsius: data.main.feels_like,
        humidityPercentage: data.main.humidity,
        windSpeedMs: data.wind.speed,
        pressureHpa: data.main.pressure,
        condition: data.weather[0]?.main || 'Clear',
        description: data.weather[0]?.description,
        icon: data.weather[0]?.icon,
        updatedAt: new Date().toISOString(),
      };

      await this.redisService.set(cacheKey, JSON.stringify(formatted), 600);
      return formatted;
    } catch (error) {
      this.logger.error('OpenWeather API request failed:', error);
      return {
        temperatureCelsius: 22.4,
        humidityPercentage: 68,
        condition: 'Partly Cloudy',
      };
    }
  }

  async getForecast(query: WeatherQueryDto) {
    const lat = query.lat || -0.3031;
    const lon = query.lon || 36.08;
    const cacheKey = `weather:forecast:${lat}:${lon}`;

    const cached = await this.redisService.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const mockForecast = [
      { day: 'Today', maxTemp: 24.5, minTemp: 14.2, condition: 'Sunny', rainProbability: '10%' },
      { day: 'Tomorrow', maxTemp: 23.0, minTemp: 13.8, condition: 'Light Rain', rainProbability: '65%' },
      { day: 'Day 3', maxTemp: 22.5, minTemp: 13.5, condition: 'Heavy Rain', rainProbability: '85%' },
      { day: 'Day 4', maxTemp: 25.0, minTemp: 15.0, condition: 'Clear', rainProbability: '5%' },
      { day: 'Day 5', maxTemp: 26.2, minTemp: 15.5, condition: 'Sunny', rainProbability: '0%' },
    ];

    await this.redisService.set(cacheKey, JSON.stringify(mockForecast), 3600); // 1 hour
    return mockForecast;
  }

  async createSensor(dto: CreateWeatherSensorDto) {
    return this.prisma.weatherSensor.create({
      data: {
        name: dto.name,
        location: dto.location,
        type: dto.type,
        frequency: dto.frequency || '10min',
        farmId: dto.farmId,
      },
    });
  }

  async getSensors(farmId?: string) {
    const where = farmId ? { farmId } : {};
    return this.prisma.weatherSensor.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }
}
