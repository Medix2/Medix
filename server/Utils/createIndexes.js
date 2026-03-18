const mongoose = require('mongoose');
require('dotenv').config();

const createIndexSafely = async (collection, indexSpec, options = {}) => {
    try {
        await collection.createIndex(indexSpec, options);
        return true;
    } catch (error) {
        // Index already exists - this is fine
        if (error.code === 86 || error.message.includes('already exists') || error.codeName === 'IndexKeySpecsConflict') {
            return false; // Existing index
        }
        throw error; // Re-throw other errors
    }
};

const logIndex = (created, name) => {
    console.log(`   ${created ? '✓' : '○'} ${name}${created ? '' : ' (already exists)'}`);
};

const createIndexes = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.dB_URL || 'mongodb://localhost:27017/medix');
        console.log('✅ Connected to MongoDB');

        const db = mongoose.connection.db;

        console.log('\n🔧 Creating database indexes for performance optimization...\n');

        // ========================================
        // MCQ Collection Indexes (MOST CRITICAL)
        // ========================================
        console.log('📊 Creating MCQ collection indexes...');
        
        // Single field indexes for common queries
        logIndex(await createIndexSafely(db.collection('mcqs'), { subject: 1 }), 'MCQ subject index');
        logIndex(await createIndexSafely(db.collection('mcqs'), { chapter: 1 }), 'MCQ chapter index');
        logIndex(await createIndexSafely(db.collection('mcqs'), { topic: 1 }), 'MCQ topic index');
        logIndex(await createIndexSafely(db.collection('mcqs'), { createdAt: -1 }), 'MCQ createdAt index');

        // Compound indexes for complex filtering
        logIndex(await createIndexSafely(db.collection('mcqs'), { subject: 1, chapter: 1 }), 'MCQ subject+chapter compound index');
        logIndex(await createIndexSafely(db.collection('mcqs'), { subject: 1, chapter: 1, topic: 1 }), 'MCQ subject+chapter+topic compound index');
        logIndex(await createIndexSafely(db.collection('mcqs'), { topic: 1, createdAt: -1 }), 'MCQ topic+createdAt compound index');

        // Text search index for question and explanation search
        logIndex(await createIndexSafely(db.collection('mcqs'), 
            { questionText: 'text', explanation: 'text' },
            { 
                name: 'mcq_text_search',
                weights: { questionText: 10, explanation: 5 }
            }
        ), 'MCQ text search index');

        // ========================================
        // User Collection Indexes
        // ========================================
        console.log('\n👥 Creating User collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('users'), { email: 1 }, { unique: true }), 'User email unique index');
        logIndex(await createIndexSafely(db.collection('users'), { role: 1 }), 'User role index');
        logIndex(await createIndexSafely(db.collection('users'), { 'subscriptions.active': 1 }), 'User subscription status index');
        logIndex(await createIndexSafely(db.collection('users'), { 'subscriptions.expirationDate': 1 }), 'User subscription expiration index');
        logIndex(await createIndexSafely(db.collection('users'), { 'subscriptions.subscriptionId': 1 }), 'User subscription ID index');

        // ========================================
        // Topic Collection Indexes
        // ========================================
        console.log('\n📝 Creating Topic collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('topics'), { slug: 1 }, { unique: true }), 'Topic slug unique index');
        logIndex(await createIndexSafely(db.collection('topics'), { subject: 1 }), 'Topic subject index');
        logIndex(await createIndexSafely(db.collection('topics'), { chapter: 1 }), 'Topic chapter index');
        logIndex(await createIndexSafely(db.collection('topics'), { subject: 1, chapter: 1 }), 'Topic subject+chapter compound index');

        // ========================================
        // Subject Collection Indexes
        // ========================================
        console.log('\n📚 Creating Subject collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('subjects'), { slug: 1 }, { unique: true }), 'Subject slug unique index');
        logIndex(await createIndexSafely(db.collection('subjects'), { name: 1 }, { name: 'subject_name_index' }), 'Subject name index');

        // ========================================
        // Chapter Collection Indexes
        // ========================================
        console.log('\n📖 Creating Chapter collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('chapters'), { slug: 1 }, { unique: true }), 'Chapter slug unique index');
        logIndex(await createIndexSafely(db.collection('chapters'), { subject: 1 }), 'Chapter subject index');
        logIndex(await createIndexSafely(db.collection('chapters'), { name: 1 }, { name: 'chapter_name_index' }), 'Chapter name index');

        // ========================================
        // Category Collection Indexes
        // ========================================
        console.log('\n🏷️  Creating Category collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('categories'), { slug: 1 }, { unique: true }), 'Category slug unique index');
        logIndex(await createIndexSafely(db.collection('categories'), { contentType: 1 }), 'Category contentType index');
        logIndex(await createIndexSafely(db.collection('categories'), { name: 1 }, { name: 'category_name_index' }), 'Category name index');

        // ========================================
        // Test Related Indexes
        // ========================================
        console.log('\n🧪 Creating Test collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('tests'), { slug: 1 }, { unique: true }), 'Test slug unique index');
        logIndex(await createIndexSafely(db.collection('tests'), { subject: 1 }), 'Test subject index');
        logIndex(await createIndexSafely(db.collection('testsessions'), { slug: 1 }, { unique: true }), 'TestSession slug unique index');

        // ========================================
        // Attempt Collections Indexes (Performance Critical)
        // ========================================
        console.log('\n📊 Creating Attempt collection indexes...');
        
        // Preparation Attempts
        logIndex(await createIndexSafely(db.collection('preparationattempts'), { user: 1, createdAt: -1 }), 'PreparationAttempt user+createdAt index');
        logIndex(await createIndexSafely(db.collection('preparationattempts'), { topic: 1 }), 'PreparationAttempt topic index');
        logIndex(await createIndexSafely(db.collection('preparationattempts'), { user: 1, topic: 1 }), 'PreparationAttempt user+topic index');

        // Test Attempts
        logIndex(await createIndexSafely(db.collection('testattempts'), { user: 1, createdAt: -1 }), 'TestAttempt user+createdAt index');
        logIndex(await createIndexSafely(db.collection('testattempts'), { test: 1 }), 'TestAttempt test index');

        // Quiz Attempts
        logIndex(await createIndexSafely(db.collection('quizattempts'), { user: 1, createdAt: -1 }), 'QuizAttempt user+createdAt index');
        logIndex(await createIndexSafely(db.collection('quizattempts'), { quiz: 1 }), 'QuizAttempt quiz index');

        // ========================================
        // Subscription Related Indexes
        // ========================================
        console.log('\n💳 Creating Subscription collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('subscriptions'), { isDefault: 1 }), 'Subscription isDefault index');
        logIndex(await createIndexSafely(db.collection('subscriptions'), { show: 1 }), 'Subscription show index');

        // ========================================
        // Study Material Indexes
        // ========================================
        console.log('\n📚 Creating StudyMaterial collection indexes...');
        
        logIndex(await createIndexSafely(db.collection('studymaterials'), { subject: 1 }), 'StudyMaterial subject index');
        logIndex(await createIndexSafely(db.collection('studymaterials'), { chapter: 1 }), 'StudyMaterial chapter index');
        logIndex(await createIndexSafely(db.collection('studymaterials'), { topic: 1 }), 'StudyMaterial topic index');

        console.log('\n🎉 All indexes processed successfully!');
        
        // ========================================
        // Display Index Summary
        // ========================================
        console.log('\n📋 Index Summary:');
        const collections = [
            'mcqs', 'users', 'topics', 'subjects', 'chapters', 
            'categories', 'tests', 'testsessions', 'preparationattempts',
            'testattempts', 'quizattempts', 'subscriptions', 'studymaterials'
        ];
        
        for (const collectionName of collections) {
            try {
                const indexes = await db.collection(collectionName).indexes();
                console.log(`   ${collectionName}: ${indexes.length} indexes`);
            } catch (error) {
                console.log(`   ${collectionName}: Collection not found (will be created when needed)`);
            }
        }

        console.log('\n✅ Database optimization complete!');
        console.log('🚀 Your MCQ performance should be dramatically improved now.');
        
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Error creating indexes:', error);
        console.error('\nCommon issues:');
        console.error('1. Make sure MongoDB is running');
        console.error('2. Check your database connection string in .env');
        console.error('3. Ensure you have proper database permissions');
        
        process.exit(1);
    }
};

// Handle process termination
process.on('SIGINT', async () => {
    console.log('\n⚠️  Process interrupted. Closing database connection...');
    await mongoose.connection.close();
    process.exit(0);
});

console.log('🔧 Starting database index creation...');
console.log('This will significantly improve your MCQ performance!\n');

createIndexes();