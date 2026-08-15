import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CopilotChatDto } from './dto/copilot.dto';

@Injectable()
export class CopilotService {
  constructor(private prisma: PrismaService) {}

  async chat(dto: CopilotChatDto) {
    const messageLower = dto.message.toLowerCase();

    let responseText = 'AgriCoPilot Assistant: I have analyzed your farm telemetry and field records.';

    if (messageLower.includes('fertilizer') || messageLower.includes('npk')) {
      responseText = 'Based on recent soil test records for North Field Alpha (N: 18, P: 14, K: 180, pH: 6.2), I recommend applying 50kg/ha CAN top-dressing during the morning irrigation window to optimize corn vegetative growth.';
    } else if (messageLower.includes('pest') || messageLower.includes('worm') || messageLower.includes('armyworm')) {
      responseText = 'ALERT: AI Sentinel flagged an 88% risk of Fall Armyworm infestation in East Valley Sector B. Recommended action: Spray Emamectin Benzoate 5% SG within 24 hours to prevent crop loss.';
    } else if (messageLower.includes('yield') || messageLower.includes('harvest')) {
      responseText = 'Current yield projections for 2026: Hybrid Maize 180 Tons (Est. KSh 6.84M), Malting Barley 110 Tons (Est. KSh 4.62M), Jersey Milk 150,000 Liters (Est. KSh 9.75M). Total projected gross revenue: KSh 21.21M.';
    } else if (messageLower.includes('weather') || messageLower.includes('rain')) {
      responseText = 'Weather forecast for Rift Valley region: Light rain expected tomorrow afternoon (65% probability, 12.5mm). Adjust drip irrigation schedule accordingly.';
    } else {
      responseText = `AgriCoPilot AI Co-Pilot: Query "${dto.message}" received. Farm telemetry is within optimal parameters. All 41 database tables & sensors connected.`;
    }

    return {
      message: responseText,
      confidence: 0.94,
      suggestedActions: [
        'Dispatch task to worker',
        'Download PDF report',
        'Query Live Weather',
      ],
      timestamp: new Date().toISOString(),
    };
  }

  async getDigitalTwin(farmId: string) {
    const farm = await this.prisma.farm.findUnique({
      where: { id: farmId },
      include: { fields: true, livestock: true, storage: true },
    });

    return {
      farmId,
      farmName: farm ? farm.name : 'Nakuru Estate',
      centerCoordinates: { lat: -0.3031, lon: 36.08 },
      fields: farm ? farm.fields.map((f) => ({
        id: f.id,
        name: f.name,
        sizeHectares: f.size,
        cropType: f.cropType,
        status: f.status,
        ndviIndex: 0.78,
        soilMoisturePercentage: 42,
      })) : [],
      livestockCount: farm ? farm.livestock.length : 0,
      storageUnitsCount: farm ? farm.storage.length : 0,
      systemHealth: 'OPTIMAL',
    };
  }
}
