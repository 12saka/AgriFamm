import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { WeatherService } from './weather.service';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import { WeatherQueryDto, CreateWeatherSensorDto } from './dto/weather.dto';

@UseGuards(JwtAuthGuard)
@Controller('weather')
export class WeatherController {
  constructor(private readonly weatherService: WeatherService) {}

  @Get('current')
  getCurrentWeather(@Query() query: WeatherQueryDto) {
    return this.weatherService.getCurrentWeather(query);
  }

  @Get('forecast')
  getForecast(@Query() query: WeatherQueryDto) {
    return this.weatherService.getForecast(query);
  }

  @Get('sensors')
  getSensors(@Query('farmId') farmId?: string) {
    return this.weatherService.getSensors(farmId);
  }

  @Post('sensors')
  createSensor(@Body() dto: CreateWeatherSensorDto) {
    return this.weatherService.createSensor(dto);
  }
}
