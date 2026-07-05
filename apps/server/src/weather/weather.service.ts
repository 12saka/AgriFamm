import { Injectable } from '@nestjs/common';

@Injectable()
export class WeatherService {
  getForecast(location: string) {
    // Generate static/dynamic mock microclimate forecast based on location string hash
    const hash = location.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const tempBase = 15 + (hash % 15); // 15 to 30 C
    const conditionIndex = hash % 4;
    const conditions = ['Sunny', 'Partly Cloudy', 'Showers', 'Windy'];
    
    return {
      location,
      current: {
        temp: tempBase,
        condition: conditions[conditionIndex],
        humidity: 50 + (hash % 40), // 50 to 90 %
        windSpeed: 5 + (hash % 20), // 5 to 25 km/h
        uvIndex: 1 + (hash % 9),
      },
      forecast: [
        { day: 'Today', temp: tempBase, condition: conditions[conditionIndex] },
        { day: 'Tomorrow', temp: tempBase + 1, condition: conditions[(conditionIndex + 1) % 4] },
        { day: 'Day After', temp: tempBase - 2, condition: conditions[(conditionIndex + 2) % 4] },
      ],
    };
  }
}
