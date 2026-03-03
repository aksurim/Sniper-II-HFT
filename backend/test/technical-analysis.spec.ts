import { Test, TestingModule } from '@nestjs/testing';
import { TechnicalAnalysisService } from '../src/technical-analysis/technical-analysis.service';
import { PriceTrackerService } from '../src/technical-analysis/price-tracker.service';

describe('TechnicalAnalysisService - RSI Calculator', () => {
  let service: TechnicalAnalysisService;
  let priceTrackerService: PriceTrackerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TechnicalAnalysisService, PriceTrackerService],
    }).compile();

    service = module.get<TechnicalAnalysisService>(TechnicalAnalysisService);
    priceTrackerService = module.get<PriceTrackerService>(PriceTrackerService);
  });

  it('should calculate RSI > 70 for strong uptrend (Overbought)', () => {
    const prices = [
      0.30, 0.305, 0.31, 0.315, 0.32, 0.325, 0.33, 0.335, 0.34, 0.345,
      0.35, 0.355, 0.36, 0.365, 0.37, 0.375, 0.38, 0.385, 0.39, 0.395,
    ];

    const rsi = service.calculateRSI(prices, 14);
    expect(rsi).toBeDefined();
    expect(rsi).toBeGreaterThan(70);
  });

  it('should calculate RSI < 30 for strong downtrend (Oversold)', () => {
    const prices = [
      0.40, 0.395, 0.39, 0.385, 0.38, 0.375, 0.37, 0.365, 0.36, 0.355,
      0.35, 0.345, 0.34, 0.335, 0.33, 0.325, 0.32, 0.315, 0.31, 0.305,
    ];

    const rsi = service.calculateRSI(prices, 14);
    expect(rsi).toBeDefined();
    expect(rsi).toBeLessThan(30);
  });

  it('should return null if insufficient data', () => {
    const prices = [0.30, 0.31, 0.32, 0.33, 0.34];
    const rsi = service.calculateRSI(prices, 14);
    expect(rsi).toBeNull();
  });
});

describe('TechnicalAnalysisService - SMA Calculator', () => {
  let service: TechnicalAnalysisService;
  let priceTrackerService: PriceTrackerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TechnicalAnalysisService, PriceTrackerService],
    }).compile();

    service = module.get<TechnicalAnalysisService>(TechnicalAnalysisService);
    priceTrackerService = module.get<PriceTrackerService>(PriceTrackerService);
  });

  it('should calculate SMA20 correctly', () => {
    const prices = Array.from({ length: 30 }, (_, i) => 0.30 + i * 0.001);
    const sma = service.calculateSMA(prices, 20);

    expect(sma).toBeDefined();
    expect(sma).toBeGreaterThan(0.30);
    expect(sma).toBeLessThan(0.35);
  });
});

