/**
 * Smart Caching System for MCQ Performance Optimization
 * Supports both Redis (production) and Memory cache (development/fallback)
 */

let redis;
try {
    redis = require('redis');
} catch (error) {
    console.log('Redis not installed, using memory cache only');
}

class CacheManager {
    constructor() {
        this.client = null;
        this.isConnected = false;
        this.memoryCache = new Map();
        this.cacheStats = {
            hits: 0,
            misses: 0,
            sets: 0
        };

        this.hasLoggedError = false;

        // Auto-connect to Redis if available
        this.initializeRedis();
    }

    async initializeRedis() {
        if (!redis) return;

        try {
            this.client = redis.createClient({
                url: process.env.REDIS_URL || 'redis://localhost:6379',
                retry_strategy: (options) => {
                    if (options.attempt > 3) {
                        if (!this.hasLoggedError) {
                            console.log('Redis connection failed, falling back to memory cache');
                            this.hasLoggedError = true;
                        }
                        return undefined; // Stop retrying
                    }
                    return Math.min(options.attempt * 100, 3000);
                }
            });

            this.client.on('error', (err) => {
                if (!this.hasLoggedError) {
                    console.log('Redis connection error, using memory cache:', err.message);
                    this.hasLoggedError = true;
                }
                this.isConnected = false;
            });

            this.client.on('connect', () => {
                console.log('✅ Redis cache connected');
                this.isConnected = true;
            });

            this.client.on('disconnect', () => {
                console.log('⚠️  Redis disconnected, using memory cache');
                this.isConnected = false;
            });

            await this.client.connect();
        } catch (error) {
            console.log('Redis not available, using memory cache:', error.message);
            this.isConnected = false;
        }
    }

    /**
     * Get value from cache
     * @param {string} key - Cache key
     * @returns {Promise<any>} Cached value or null
     */
    async get(key) {
        try {
            let value = null;

            if (this.isConnected && this.client) {
                value = await this.client.get(key);
                if (value) {
                    value = JSON.parse(value);
                }
            } else {
                // Fallback to memory cache
                const cached = this.memoryCache.get(key);
                if (cached && cached.expiresAt > Date.now()) {
                    value = cached.value;
                } else if (cached) {
                    this.memoryCache.delete(key);
                }
            }

            if (value) {
                this.cacheStats.hits++;
                console.log(`🎯 Cache HIT: ${key}`);
            } else {
                this.cacheStats.misses++;
                console.log(`❌ Cache MISS: ${key}`);
            }

            return value;
        } catch (error) {
            console.error('Cache get error:', error);
            this.cacheStats.misses++;
            return null;
        }
    }

    /**
     * Set value in cache
     * @param {string} key - Cache key
     * @param {any} value - Value to cache
     * @param {number} ttl - Time to live in seconds (default: 300 = 5 minutes)
     */
    async set(key, value, ttl = 300) {
        try {
            this.cacheStats.sets++;

            if (this.isConnected && this.client) {
                await this.client.setEx(key, ttl, JSON.stringify(value));
                console.log(`💾 Redis SET: ${key} (TTL: ${ttl}s)`);
            } else {
                // Fallback to memory cache
                const expiresAt = Date.now() + (ttl * 1000);
                this.memoryCache.set(key, { value, expiresAt });
                console.log(`🧠 Memory SET: ${key} (TTL: ${ttl}s)`);

                // Clean up expired entries periodically
                if (this.memoryCache.size > 100) {
                    this.cleanupMemoryCache();
                }
            }
        } catch (error) {
            console.error('Cache set error:', error);
        }
    }

    /**
     * Delete value from cache
     * @param {string} key - Cache key
     */
    async del(key) {
        try {
            if (this.isConnected && this.client) {
                await this.client.del(key);
                console.log(`🗑️  Redis DEL: ${key}`);
            } else {
                this.memoryCache.delete(key);
                console.log(`🗑️  Memory DEL: ${key}`);
            }
        } catch (error) {
            console.error('Cache delete error:', error);
        }
    }

    /**
     * Delete multiple keys by pattern
     * @param {string} pattern - Pattern to match (e.g., 'mcqs:*')
     */
    async delPattern(pattern) {
        try {
            if (this.isConnected && this.client) {
                const keys = await this.client.keys(pattern);
                if (keys.length > 0) {
                    await this.client.del(keys);
                    console.log(`🗑️  Redis DEL pattern ${pattern}: ${keys.length} keys`);
                }
            } else {
                // Memory cache pattern deletion
                const regex = new RegExp(pattern.replace('*', '.*'));
                const keysToDelete = Array.from(this.memoryCache.keys()).filter(key => regex.test(key));
                keysToDelete.forEach(key => this.memoryCache.delete(key));
                console.log(`🗑️  Memory DEL pattern ${pattern}: ${keysToDelete.length} keys`);
            }
        } catch (error) {
            console.error('Cache delete pattern error:', error);
        }
    }

    /**
     * Clear all cache
     */
    async clear() {
        try {
            if (this.isConnected && this.client) {
                await this.client.flushDb();
                console.log('🧹 Redis cache cleared');
            } else {
                this.memoryCache.clear();
                console.log('🧹 Memory cache cleared');
            }
        } catch (error) {
            console.error('Cache clear error:', error);
        }
    }

    /**
     * Get cache statistics
     */
    getStats() {
        const hitRate = this.cacheStats.hits + this.cacheStats.misses > 0
            ? (this.cacheStats.hits / (this.cacheStats.hits + this.cacheStats.misses) * 100).toFixed(2)
            : 0;

        return {
            ...this.cacheStats,
            hitRate: `${hitRate}%`,
            cacheType: this.isConnected ? 'Redis' : 'Memory',
            memorySize: this.memoryCache.size
        };
    }

    /**
     * Clean up expired memory cache entries
     */
    cleanupMemoryCache() {
        const now = Date.now();
        for (const [key, cached] of this.memoryCache.entries()) {
            if (cached.expiresAt <= now) {
                this.memoryCache.delete(key);
            }
        }
    }

    /**
     * Generate cache key for MCQ queries
     */
    generateMCQKey(params) {
        const { page, limit, search, subject, chapter, topic, category, sortBy, sortOrder } = params;
        return `mcqs:${page}:${limit}:${search}:${subject}:${chapter}:${topic}:${category}:${sortBy}:${sortOrder}`;
    }

    /**
     * Generate cache key for bulk MCQ fetch
     */
    generateBulkMCQKey(ids, page = 1, limit = 1000) {
        const sortedIds = Array.isArray(ids) ? ids.sort().join(',') : ids;
        return `mcqs:bulk:${sortedIds}:${page}:${limit}`;
    }

    /**
     * Generate cache key for topic MCQs
     */
    generateTopicMCQKey(topicId, params = {}) {
        const { page = 1, limit = 100, search = '', sortBy = 'createdAt', sortOrder = 'desc' } = params;
        return `mcqs:topic:${topicId}:${page}:${limit}:${search}:${sortBy}:${sortOrder}`;
    }

    /**
     * Generate cache key for single MCQ
     */
    generateSingleMCQKey(mcqId) {
        return `mcq:single:${mcqId}`;
    }

    /**
     * Invalidate MCQ-related cache when data changes
     */
    async invalidateMCQCache(mcqId = null) {
        console.log('🔄 Invalidating MCQ cache...');

        if (mcqId) {
            // Invalidate specific MCQ
            await this.del(this.generateSingleMCQKey(mcqId));
        }

        // Invalidate all MCQ list caches
        await this.delPattern('mcqs:*');
        await this.delPattern('mcq:*');

        console.log('✅ MCQ cache invalidated');
    }
}

// Create singleton instance
const cacheManager = new CacheManager();

// Clean up memory cache every 5 minutes
setInterval(() => {
    if (!cacheManager.isConnected) {
        cacheManager.cleanupMemoryCache();
    }
}, 5 * 60 * 1000);

module.exports = cacheManager;
