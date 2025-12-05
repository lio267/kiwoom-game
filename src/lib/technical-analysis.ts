/**
 * Technical Analysis Helper Functions
 */

export function calculateSMA(data: number[], period: number): number[] {
  const sma: number[] = [];
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      sma.push(NaN);
      continue;
    }
    const slice = data.slice(i - period + 1, i + 1);
    const sum = slice.reduce((a, b) => a + b, 0);
    sma.push(sum / period);
  }
  return sma;
}

export function calculateEMA(data: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // Start with SMA
  let initialSMA = 0;
  for (let i = 0; i < period; i++) {
    initialSMA += data[i];
  }
  initialSMA /= period;

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      ema.push(NaN);
    } else if (i === period - 1) {
      ema.push(initialSMA);
    } else {
      const current = data[i];
      const prevEMA = ema[i - 1];
      const newEMA = (current - prevEMA) * multiplier + prevEMA;
      ema.push(newEMA);
    }
  }
  return ema;
}

export function calculateRSI(data: number[], period: number = 14): number[] {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < data.length; i++) {
    const change = data[i] - data[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // First average gain/loss
  let avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
  let avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;

  // First RSI
  for (let i = 0; i < data.length; i++) {
    if (i < period) {
      rsi.push(NaN);
      continue;
    }

    if (i > period) {
      const currentGain = gains[i - 1];
      const currentLoss = losses[i - 1];
      avgGain = (avgGain * (period - 1) + currentGain) / period;
      avgLoss = (avgLoss * (period - 1) + currentLoss) / period;
    }

    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    const currentRSI = 100 - 100 / (1 + rs);
    rsi.push(currentRSI);
  }

  return rsi;
}

export function calculateMACD(
  data: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): { macd: number[]; signal: number[]; histogram: number[] } {
  const fastEMA = calculateEMA(data, fastPeriod);
  const slowEMA = calculateEMA(data, slowPeriod);
  const macdLine: number[] = [];

  for (let i = 0; i < data.length; i++) {
    if (isNaN(fastEMA[i]) || isNaN(slowEMA[i])) {
      macdLine.push(NaN);
    } else {
      macdLine.push(fastEMA[i] - slowEMA[i]);
    }
  }

  // Calculate Signal Line (EMA of MACD Line)
  // Filter out initial NaNs for signal calculation, then pad back
  const validMACD = macdLine.filter((v) => !isNaN(v));
  const validSignal = calculateEMA(validMACD, signalPeriod);
  
  const signalLine: number[] = [];
  const histogram: number[] = [];
  
  const signalIdx = 0;
  for (let i = 0; i < data.length; i++) {
    if (isNaN(macdLine[i])) {
      signalLine.push(NaN);
      histogram.push(NaN);
    } else {
      // We need to align the signal line with the MACD line
      // The validSignal array is shorter than validMACD by (signalPeriod-1)
      // But here we are just mapping back to the original length
      // This is a simplified alignment
      if (signalIdx < validSignal.length) {
         // This alignment logic is a bit tricky with NaNs. 
         // Let's simplify: Signal line starts existing after slowPeriod + signalPeriod
         // For now, let's just push NaNs until we have a valid signal
         // Actually, calculateEMA handles the initial NaNs if we pass the full array with NaNs? 
         // No, calculateEMA expects numbers.
      }
    }
  }

  // Re-do MACD Signal calculation properly
  // 1. Get MACD line (has NaNs at start)
  // 2. Create a clean array for Signal calculation
  const cleanMACD = macdLine.slice(slowPeriod - 1); // Remove initial NaNs
  const cleanSignal = calculateEMA(cleanMACD, signalPeriod);
  
  // 3. Pad result
  const finalSignal: number[] = new Array(slowPeriod - 1).fill(NaN).concat(cleanSignal);
  const finalHistogram: number[] = [];

  for(let i=0; i<data.length; i++) {
      if(isNaN(macdLine[i]) || isNaN(finalSignal[i])) {
          finalHistogram.push(NaN);
      } else {
          finalHistogram.push(macdLine[i] - finalSignal[i]);
      }
  }

  return { macd: macdLine, signal: finalSignal, histogram: finalHistogram };
}
