import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { CreateVoteDto } from './dto/create-vote.dto';
import { Repository } from 'typeorm';
import { Vote } from './entities/vote.entity';
import { VoteInfoDto } from './dto/vote-info.dto';

@Injectable()
export class VotesService {
  private rankCache = new Map<string, { value: unknown; expireAt: number }>();

  constructor(
    @Inject('VOTES_REPOSITORY')
    private votesRepository: Repository<Vote>,
  ) {}

  private generateCacheKey(
    prefix: string,
    parts: Array<string | number | boolean>,
  ) {
    return `${prefix}:${parts.map((p) => String(p)).join('|')}`;
  }

  private getFromCache<T>(key: string): T | undefined {
    const entry = this.rankCache.get(key);
    if (!entry) return undefined;
    if (Date.now() > entry.expireAt) {
      this.rankCache.delete(key);
      return undefined;
    }
    return entry.value as T;
  }

  private setToCache<T>(key: string, value: T, ttlMs = 60_000) {
    this.rankCache.set(key, { value, expireAt: Date.now() + ttlMs });
  }
  async vote(createVoteDto: CreateVoteDto, ipAddress?: string) {
    const domain = URL.parse(createVoteDto.url)?.host;
    if (!domain) {
      throw new BadRequestException('网址有误!');
    }
    const vote = this.votesRepository.create({
      ...createVoteDto,
      domain,
      ipAddress: ipAddress || 'unknown',
    });
    return await this.votesRepository.save(vote);
  }

  async info(info: VoteInfoDto) {
    const domain = URL.parse(info.url)?.host;
    if (!domain) {
      throw new BadRequestException('网址有误!');
    }

    interface VoteSummary {
      upvotes: string | null;
      downvotes: string | null;
    }

    const result = await this.votesRepository
      .createQueryBuilder('vote')
      .select([
        'SUM(CASE WHEN vote.isUpvote = true THEN 1 ELSE 0 END) AS upvotes',
        'SUM(CASE WHEN vote.isUpvote = false THEN 1 ELSE 0 END) AS downvotes',
      ])
      .where('vote.domain = :domain', { domain })
      .getRawOne<VoteSummary>();

    return {
      upvotes: parseInt(result?.upvotes || '0'),
      downvotes: parseInt(result?.downvotes || '0'),
    };
  }

  async detail(page: number, info: VoteInfoDto) {
    console.log('detail', page, info);
    const domain = URL.parse(info.url)?.host;
    if (!domain) {
      throw new BadRequestException('网址有误!');
    }
    const limit = 10;

    const skip = (page - 1) * limit;

    const [items, total] = await this.votesRepository.findAndCount({
      where: { domain },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async upvoteRank() {
    const cacheKey = this.generateCacheKey('upvoteRank', ['top20']);
    const cached = this.getFromCache<typeof result>(cacheKey);
    if (cached) return cached;

    const itemsRaw = await this.votesRepository
      .createQueryBuilder('vote')
      .select('vote.domain', 'domain')
      .addSelect('COUNT(*)', 'totalCount')
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = true THEN 1 ELSE 0 END)',
        'upvoteCount',
      )
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = false THEN 1 ELSE 0 END)',
        'downvoteCount',
      )
      .groupBy('vote.domain')
      .orderBy('upvoteCount', 'DESC') // 按好评数降序排列
      .limit(20)
      .getRawMany<{
        domain: string;
        totalCount: string;
        upvoteCount: string;
        downvoteCount: string;
      }>();
    const result = itemsRaw.map((r) => ({
      domain: r.domain,
      totalCount: parseInt(r.totalCount || '0'),
      upvoteCount: parseInt(r.upvoteCount || '0'),
      downvoteCount: parseInt(r.downvoteCount || '0'),
    }));

    this.setToCache(cacheKey, result, 60_000);
    return result;
  }

  async downvoteRank() {
    const cacheKey = this.generateCacheKey('downvoteRank', ['top20']);
    const cached = this.getFromCache<typeof result>(cacheKey);
    if (cached) return cached;

    const itemsRaw = await this.votesRepository
      .createQueryBuilder('vote')
      .select('vote.domain', 'domain')
      .addSelect('COUNT(*)', 'totalCount')
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = true THEN 1 ELSE 0 END)',
        'upvoteCount',
      )
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = false THEN 1 ELSE 0 END)',
        'downvoteCount',
      )
      .groupBy('vote.domain')
      .orderBy('downvoteCount', 'DESC') // 按差评数降序排列
      .limit(20)
      .getRawMany<{
        domain: string;
        totalCount: string;
        upvoteCount: string;
        downvoteCount: string;
      }>();
    const result = itemsRaw.map((r) => ({
      domain: r.domain,
      totalCount: parseInt(r.totalCount || '0'),
      upvoteCount: parseInt(r.upvoteCount || '0'),
      downvoteCount: parseInt(r.downvoteCount || '0'),
    }));

    this.setToCache(cacheKey, result, 60_000);
    return result;
  }

  async voteRank() {
    const cacheKey = this.generateCacheKey('voteRank', ['top20']);
    const cached = this.getFromCache<typeof result>(cacheKey);
    if (cached) return cached;

    const itemsRaw = await this.votesRepository
      .createQueryBuilder('vote')
      .select('vote.domain', 'domain')
      .addSelect('COUNT(*)', 'totalCount')
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = true THEN 1 ELSE 0 END)',
        'upvoteCount',
      )
      .addSelect(
        'SUM(CASE WHEN vote.isUpvote = false THEN 1 ELSE 0 END)',
        'downvoteCount',
      )
      .groupBy('vote.domain')
      .orderBy('totalCount', 'DESC') // 按总评数降序排列
      .limit(20)
      .getRawMany<{
        domain: string;
        totalCount: string;
        upvoteCount: string;
        downvoteCount: string;
      }>();

    const result = itemsRaw.map((r) => ({
      domain: r.domain,
      totalCount: parseInt(r.totalCount || '0'),
      upvoteCount: parseInt(r.upvoteCount || '0'),
      downvoteCount: parseInt(r.downvoteCount || '0'),
    }));

    this.setToCache(cacheKey, result, 60_000);
    return result;
  }
}
