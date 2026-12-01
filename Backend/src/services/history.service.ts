import { AppError } from '../middlewares/error.middleware';
import { HistoryDTO, SourceResultRace, SourceResultsResponse } from '../types/history.types';
import { cacheService } from './cache.service';
import { aggregateHistory } from './history-aggregation';
import { jolpicaClient } from './jolpica-client';
import { parseResults } from './jolpica-validation';

class HistoryService {
  private readonly pending = new Map<string, Promise<HistoryDTO>>();

  async getHistory(season: string): Promise<HistoryDTO> {
    const cached = cacheService.get<HistoryDTO>(`history:${season}`);

    if (cached) {
      return cached;
    }

    const existingRequest = this.pending.get(season);

    if (existingRequest) {
      return existingRequest;
    }

    const request = this.loadHistory(season);
    this.pending.set(season, request);

    try {
      const history = await request;
      cacheService.set(`history:${season}`, history, 3600);
      return history;
    } finally {
      this.pending.delete(season);
    }
  }

  private async loadHistory(season: string): Promise<HistoryDTO> {
    const raceData = await this.loadResults(season, 'results');
    const sprintData = await this.loadResults(season, 'sprint');

    return aggregateHistory(raceData.season, raceData.races, sprintData.races);
  }

  private async loadResults(
    season: string,
    kind: 'results' | 'sprint',
  ): Promise<{ season: string; races: SourceResultRace[] }> {
    const races = new Map<string, SourceResultRace>();
    let offset = 0;
    let total = 1;
    let resolvedSeason = season;

    while (offset < total) {
      const response = await jolpicaClient.get<SourceResultsResponse>(
        `/${season}/${kind}/?limit=100&offset=${offset}`,
        parseResults,
      );
      total = Number(response.MRData.total);
      const pageSize = Number(response.MRData.limit);

      if (!Number.isFinite(total) || total > 10000 || !Number.isFinite(pageSize) || pageSize <= 0) {
        throw new AppError('Paginação inválida recebida da fonte de resultados.', 502);
      }

      resolvedSeason = response.MRData.RaceTable.season;

      for (const race of response.MRData.RaceTable.Races) {
        const previous = races.get(race.round);
        const resultField = kind === 'results' ? 'Results' : 'SprintResults';
        const combinedResults = [...(previous?.[resultField] ?? []), ...(race[resultField] ?? [])];
        const uniqueResults = new Map(
          combinedResults.map((result) => [result.Driver.driverId, result]),
        );
        races.set(race.round, { ...race, [resultField]: [...uniqueResults.values()] });
      }

      offset += pageSize;
    }

    return { season: resolvedSeason, races: [...races.values()] };
  }
}

export const historyService = new HistoryService();
