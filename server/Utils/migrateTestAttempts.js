const mongoose = require('mongoose');
require('dotenv').config();

const migrateTestAttempts = async () => {
    try {
        await mongoose.connect(process.env.dB_URL);
        console.log('✅ Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('testattempts');

        console.log('🔧 Starting TestAttempt migration...');

        // Add timeTaken field to existing documents
        const result1 = await collection.updateMany(
            { timeTaken: { $exists: false } },
            { $set: { timeTaken: 0 } }
        );
        console.log(`✅ Added timeTaken field to ${result1.modifiedCount} documents`);
        
        // Add totalPauseDuration field to existing documents
        const result2 = await collection.updateMany(
            { totalPauseDuration: { $exists: false } },
            { $set: { totalPauseDuration: 0 } }
        );
        console.log(`✅ Added totalPauseDuration field to ${result2.modifiedCount} documents`);

        // Add isCorrect field to attemptedQuestions array
        const result3 = await collection.updateMany(
            { 'attemptedQuestions.isCorrect': { $exists: false } },
            { $set: { 'attemptedQuestions.$[].isCorrect': false } }
        );
        console.log(`✅ Added isCorrect field to attemptedQuestions in ${result3.modifiedCount} documents`);

        // Set default score to 0 if not present
        const result4 = await collection.updateMany(
            { score: { $exists: false } },
            { $set: { score: 0 } }
        );
        console.log(`✅ Set default score to 0 for ${result4.modifiedCount} documents`);

        // Calculate and update timeTaken for documents that have startTime and endTime but no timeTaken
        const documentsToUpdate = await collection.find({
            startTime: { $exists: true },
            endTime: { $exists: true },
            timeTaken: 0
        }).toArray();

        let updatedCount = 0;
        for (const doc of documentsToUpdate) {
            const startTime = new Date(doc.startTime);
            const endTime = new Date(doc.endTime);
            const timeTakenSeconds = Math.floor((endTime - startTime) / 1000);
            
            if (timeTakenSeconds > 0) {
                await collection.updateOne(
                    { _id: doc._id },
                    { $set: { timeTaken: timeTakenSeconds } }
                );
                updatedCount++;
            }
        }
        console.log(`✅ Calculated and updated timeTaken for ${updatedCount} documents`);

        console.log('🎉 TestAttempt migration completed successfully!');
        console.log('📊 Migration Summary:');
        console.log(`   - timeTaken field added: ${result1.modifiedCount}`);
        console.log(`   - totalPauseDuration field added: ${result2.modifiedCount}`);
        console.log(`   - isCorrect field added: ${result3.modifiedCount}`);
        console.log(`   - default score set: ${result4.modifiedCount}`);
        console.log(`   - timeTaken calculated: ${updatedCount}`);
        
        process.exit(0);
    } catch (error) {
        console.error('❌ Migration failed:', error);
        process.exit(1);
    }
};

// Handle process termination
process.on('SIGINT', async () => {
    console.log('\n⚠️  Migration interrupted. Closing database connection...');
    await mongoose.connection.close();
    process.exit(0);
});

console.log('🔧 Starting TestAttempt database migration...');
console.log('This will add missing fields to existing test attempts.\n');

migrateTestAttempts();
