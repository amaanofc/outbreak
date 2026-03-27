import { gbmStep, boxMullerRandom, clamp, rollingCorrelation } from '../utils/helpers.js';

export class MarketSim {
  constructor(scenario) {
    this.scenario = scenario;
    this.tick = 0;
    this.assets = scenario.assets.map(a => ({
      ...a,
      currentPrice: a.price,
      priceHistory: [a.price],
      volume: Math.floor(Math.random() * 50000) + 10000,
      volumeHistory: [],
      bidPressure: 0.5,
      askPressure: 0.5,
      orderFlowHistory: [],
      impliedVol: a.volatility,
      realizedVol: a.volatility * 0.8,
    }));
    this.newsQueue = [...scenario.newsEvents];
    this.publishedNews = [];
    this.correlationMatrix = this._initCorrelationMatrix();
    this.pathogenEffects = {
      correlationBreak: 0,
      volInjection: 0,
      liquiditySiphon: 0,
    };
  }

  _initCorrelationMatrix() {
    const n = this.assets.length;
    const matrix = [];
    for (let i = 0; i < n; i++) {
      matrix[i] = [];
      for (let j = 0; j < n; j++) {
        if (i === j) matrix[i][j] = 1;
        else if (Math.abs(i - j) === 1) matrix[i][j] = 0.7 + Math.random() * 0.2;
        else if (Math.abs(i - j) === 2) matrix[i][j] = 0.4 + Math.random() * 0.2;
        else matrix[i][j] = 0.1 + Math.random() * 0.2;
      }
    }
    return matrix;
  }

  step(unlockedCount) {
    this.tick++;
    const pathogen = this.scenario.pathogen;
    const intensity = 1 - (unlockedCount * 0.12);

    // Update pathogen effects
    this.pathogenEffects.correlationBreak = clamp(
      this.pathogenEffects.correlationBreak + pathogen.correlationBreakRate * intensity,
      0, 1
    );
    this.pathogenEffects.volInjection = clamp(
      this.pathogenEffects.volInjection + pathogen.volInjectionRate * intensity,
      0, 0.5
    );
    this.pathogenEffects.liquiditySiphon = clamp(
      this.pathogenEffects.liquiditySiphon + pathogen.liquiditySiphonRate * intensity,
      0, 0.8
    );

    // Update asset prices
    this.assets.forEach((asset, i) => {
      // Base GBM
      const extraVol = this.pathogenEffects.volInjection * asset.volatility;
      const effectiveVol = asset.volatility + extraVol;
      const effectiveDrift = asset.drift * intensity;

      // Momentum ignition (random spikes)
      let momentumShock = 0;
      if (Math.random() < pathogen.momentumIgnitionProb * intensity) {
        momentumShock = (Math.random() > 0.5 ? 1 : -1) * asset.volatility * 2;
      }

      const newPrice = gbmStep(asset.currentPrice, effectiveDrift + momentumShock, effectiveVol);
      asset.currentPrice = Math.max(newPrice, 0.01);
      asset.priceHistory.push(asset.currentPrice);

      // Keep last 500 ticks
      if (asset.priceHistory.length > 500) asset.priceHistory.shift();

      // Volume simulation
      const baseVol = 10000 + Math.random() * 50000;
      const volSpike = this.pathogenEffects.volInjection > 0.2 ? 3 : 1;
      asset.volume = Math.floor(baseVol * volSpike * (0.5 + Math.random()));
      asset.volumeHistory.push(asset.volume);
      if (asset.volumeHistory.length > 500) asset.volumeHistory.shift();

      // Order flow
      const baseBid = 0.5;
      const liquidityEffect = this.pathogenEffects.liquiditySiphon * 0.3;
      asset.bidPressure = clamp(baseBid + (Math.random() - 0.5) * 0.4 - liquidityEffect, 0.05, 0.95);
      asset.askPressure = 1 - asset.bidPressure;
      asset.orderFlowHistory.push({
        tick: this.tick,
        bid: asset.bidPressure,
        ask: asset.askPressure,
      });
      if (asset.orderFlowHistory.length > 200) asset.orderFlowHistory.shift();

      // IV/RV divergence
      if (asset.priceHistory.length > 20) {
        const recentReturns = [];
        const hist = asset.priceHistory;
        for (let k = Math.max(0, hist.length - 20); k < hist.length; k++) {
          if (k > 0) recentReturns.push(Math.log(hist[k] / hist[k - 1]));
        }
        const rv = Math.sqrt(recentReturns.reduce((s, r) => s + r * r, 0) / recentReturns.length) * Math.sqrt(252);
        asset.realizedVol = rv || asset.volatility * 0.8;
      }
      asset.impliedVol = asset.volatility * (1 + this.pathogenEffects.volInjection * 1.5);
    });

    // Degrade correlation matrix
    const n = this.assets.length;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        const noise = (Math.random() - 0.5) * this.pathogenEffects.correlationBreak * 0.1;
        this.correlationMatrix[i][j] = clamp(this.correlationMatrix[i][j] + noise, -1, 1);
        this.correlationMatrix[j][i] = this.correlationMatrix[i][j];
      }
    }

    // Publish news
    const newNews = this.newsQueue.filter(n => n.tick === this.tick);
    newNews.forEach(n => {
      this.publishedNews.push({ ...n, timestamp: this.tick });
    });

    return this.getSnapshot();
  }

  getSnapshot() {
    return {
      tick: this.tick,
      assets: this.assets.map(a => ({
        symbol: a.symbol,
        name: a.name,
        currentPrice: a.currentPrice,
        startPrice: a.price,
        priceHistory: [...a.priceHistory],
        volume: a.volume,
        volumeHistory: [...a.volumeHistory],
        bidPressure: a.bidPressure,
        askPressure: a.askPressure,
        orderFlowHistory: [...a.orderFlowHistory],
        impliedVol: a.impliedVol,
        realizedVol: a.realizedVol,
        change: (a.currentPrice - a.price) / a.price,
      })),
      correlationMatrix: this.correlationMatrix.map(row => [...row]),
      publishedNews: [...this.publishedNews],
      pathogenEffects: { ...this.pathogenEffects },
    };
  }
}
