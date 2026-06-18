
import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { LibSQLStore } from '@mastra/libsql';
import { DuckDBStore } from "@mastra/duckdb";
import { MastraCompositeStore } from '@mastra/core/storage';
import { Observability, MastraStorageExporter, MastraPlatformExporter, SensitiveDataFilter } from '@mastra/observability';
import { weatherWorkflow } from './workflows/weather-workflow';
import { weeklyNewsWorkflow } from './workflows/weekly-news-workflow';
import { articleRecommendWorkflow } from './workflows/article-recommend-workflow';
import { weatherAgent } from './agents/weather-agent';
import { articleRecommendAgent } from './agents/article-recommend-agent';
import { contextExtractorAgent } from './agents/context-extractor-agent';
import { playerAnalystAgent } from './agents/player-analyst-agent';
import { gameSummaryAgent } from './agents/game-summary-agent';
import { sportsNewsAgent } from './agents/sports-news-agent';
import { secretaryAgent } from './agents/secretary-agent';
import { toolCallAppropriatenessScorer, completenessScorer, translationScorer } from './scorers/weather-scorer';

const DB_URL = process.env.MASTRA_DB_URL ?? 'file:./mastra.db';

export const mastra = new Mastra({
  workflows: { weatherWorkflow, weeklyNewsWorkflow, articleRecommendWorkflow },
  agents: { weatherAgent, articleRecommendAgent, contextExtractorAgent, playerAnalystAgent, gameSummaryAgent, sportsNewsAgent, secretaryAgent },
  scorers: { toolCallAppropriatenessScorer, completenessScorer, translationScorer },
  storage: new MastraCompositeStore({
    id: 'composite-storage',
    default: new LibSQLStore({
      id: 'mastra-storage',
      url: DB_URL,
    }),
    domains: {
      observability: await new DuckDBStore().getStore('observability'),
    }
  }),
  logger: new PinoLogger({
    name: 'Mastra',
    level: 'info',
  }),
  observability: new Observability({
    configs: {
      default: {
        serviceName: 'mastra',
        exporters: [
          new MastraStorageExporter(), // Persists observability events to Mastra Storage
          new MastraPlatformExporter(), // Sends observability events to Mastra Platform (if MASTRA_PLATFORM_ACCESS_TOKEN is set)
        ],
        spanOutputProcessors: [
          new SensitiveDataFilter(), // Redacts sensitive data like passwords, tokens, keys
        ],
      },
    },
  }),
});
