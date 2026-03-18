import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL;

/**
 * Loads all MCQs in batches for tests/quizzes
 * @param {Object} params - Query parameters
 * @param {Array} params.ids - Array of MCQ IDs (optional)
 * @param {string} params.topicId - Topic ID (optional)
 * @param {string} params.category - Category ID (optional)
 * @param {string} params.subject - Subject ID (optional)
 * @param {string} params.chapter - Chapter ID (optional)
 * @param {string} params.topic - Topic ID (optional)
 * @param {number} params.batchSize - Size of each batch (default: 100)
 * @param {Function} onProgress - Progress callback function (optional)
 * @returns {Promise<Array>} Array of all MCQs
 */
export const loadAllMCQsInBatches = async (params = {}, onProgress = null) => {
    const {
        ids = null,
        topicId = null,
        category = null,
        subject = null,
        chapter = null,
        topic = null,
        batchSize = 100,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = params;

    let allMCQs = [];
    let currentPage = 1;
    let hasMore = true;
    let totalCount = 0;

    try {
        while (hasMore) {
            let response;
            
            if (ids && ids.length > 0) {
                // Bulk fetch by IDs
                response = await axios.post(`${API_URL}/api/v1/mcqs/bulk-fetch?page=${currentPage}&limit=${batchSize}&sortBy=${sortBy}&sortOrder=${sortOrder}`, {
                    ids: ids
                });
            } else if (topicId) {
                // Fetch by topic
                response = await axios.get(`${API_URL}/api/v1/mcqs/topic/${topicId}`, {
                    params: {
                        page: currentPage,
                        limit: batchSize,
                        search,
                        sortBy,
                        sortOrder
                    }
                });
            } else {
                // General MCQ fetch with filters
                response = await axios.get(`${API_URL}/api/v1/mcqs/get-mcqs`, {
                    params: {
                        page: currentPage,
                        limit: batchSize,
                        search,
                        category,
                        subject,
                        chapter,
                        topic,
                        sortBy,
                        sortOrder
                    }
                });
            }

            if (response.data.success && response.data.data.length > 0) {
                allMCQs = [...allMCQs, ...response.data.data];
                
                // Set total count on first page
                if (currentPage === 1) {
                    totalCount = response.data.total;
                }
                
                // Call progress callback if provided
                if (onProgress && typeof onProgress === 'function') {
                    onProgress(allMCQs.length, totalCount);
                }
                
                // Check if there are more pages
                hasMore = currentPage < response.data.totalPages;
                currentPage++;
            } else {
                hasMore = false;
            }
        }

        return allMCQs;
    } catch (error) {
        console.error('Error loading MCQs in batches:', error);
        throw new Error('Failed to load MCQs: ' + error.message);
    }
};

/**
 * Loads MCQs for a specific category in batches
 * @param {string} categorySlug - Category slug
 * @param {Object} options - Additional options
 * @param {Function} onProgress - Progress callback function (optional)
 * @returns {Promise<Array>} Array of all MCQs in the category
 */
export const loadCategoryMCQsInBatches = async (categorySlug, options = {}, onProgress = null) => {
    const {
        batchSize = 100,
        search = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = options;

    let allMCQs = [];
    let currentPage = 1;
    let hasMore = true;
    let totalCount = 0;

    try {
        while (hasMore) {
            const response = await axios.get(`${API_URL}/api/v1/category/mcqs/${categorySlug}`, {
                params: {
                    page: currentPage,
                    limit: batchSize,
                    search,
                    sortBy,
                    sortOrder
                }
            });

            if (response.data.success && response.data.mcqs && response.data.mcqs.data.length > 0) {
                allMCQs = [...allMCQs, ...response.data.mcqs.data];
                
                // Set total count on first page
                if (currentPage === 1) {
                    totalCount = response.data.mcqs.total;
                }
                
                // Call progress callback if provided
                if (onProgress && typeof onProgress === 'function') {
                    onProgress(allMCQs.length, totalCount);
                }
                
                // Check if there are more pages
                hasMore = currentPage < response.data.mcqs.totalPages;
                currentPage++;
            } else {
                hasMore = false;
            }
        }

        return allMCQs;
    } catch (error) {
        console.error('Error loading category MCQs in batches:', error);
        throw new Error('Failed to load category MCQs: ' + error.message);
    }
};

/**
 * Simple batch loader for admin purposes (loads first N pages)
 * @param {Object} params - Query parameters
 * @param {number} maxPages - Maximum pages to load (default: 10)
 * @returns {Promise<Object>} Object with data and pagination info
 */
export const loadMCQsForAdmin = async (params = {}, maxPages = 10) => {
    const {
        page = 1,
        limit = 50,
        search = '',
        subject = '',
        chapter = '',
        topic = '',
        sortBy = 'createdAt',
        sortOrder = 'desc'
    } = params;

    try {
        const response = await axios.get(`${API_URL}/api/v1/mcqs/get-mcqs`, {
            params: {
                page,
                limit,
                search,
                subject,
                chapter,
                topic,
                sortBy,
                sortOrder
            }
        });

        if (response.data.success) {
            return {
                mcqs: response.data.data,
                pagination: {
                    total: response.data.total,
                    page: response.data.page,
                    totalPages: response.data.totalPages,
                    hasMore: response.data.page < response.data.totalPages
                }
            };
        } else {
            throw new Error('Failed to fetch MCQs');
        }
    } catch (error) {
        console.error('Error loading MCQs for admin:', error);
        throw new Error('Failed to load MCQs: ' + error.message);
    }
};

/**
 * Utility function to check if bulk loading is needed
 * @param {number} totalItems - Total number of items
 * @param {number} threshold - Threshold for bulk loading (default: 50)
 * @returns {boolean} Whether to use bulk loading
 */
export const shouldUseBulkLoading = (totalItems, threshold = 50) => {
    return totalItems > threshold;
};
