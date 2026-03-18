/**
 * One-time migration: Add difficulty field to all existing MCQs
 * 
 * Run with: node Utils/migrateMcqDifficulty.js
 * 
 * Safe to run multiple times — only updates documents missing the field.
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function migrate() {
    try {
        await mongoose.connect(process.env.dB_URL);
        console.log('✅ Connected to MongoDB');

        const db = mongoose.connection.db;
        const collection = db.collection('mcqs');

        // Count documents without difficulty field
        const missingCount = await collection.countDocuments({ difficulty: { $exists: false } });
        console.log(`📊 Found ${missingCount} MCQs without difficulty field`);

        if (missingCount === 0) {
            console.log('✅ All MCQs already have difficulty. Nothing to do!');
        } else {
            // Set difficulty to 'medium' for all documents missing it
            const result = await collection.updateMany(
                { difficulty: { $exists: false } },
                { $set: { difficulty: 'medium' } }
            );
            console.log(`✅ Updated ${result.modifiedCount} MCQs with difficulty: "medium"`);
        }

        // Verify
        const total = await collection.countDocuments();
        const withDifficulty = await collection.countDocuments({ difficulty: { $exists: true } });
        console.log(`\n📋 Summary: ${withDifficulty}/${total} MCQs now have difficulty field`);

    } catch (error) {
        console.error('❌ Migration failed:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Connection closed');
    }
}

migrate();
