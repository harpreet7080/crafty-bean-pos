const fs = require('fs');
const { saveFullDbToMongo, connectToMongo } = require('./lib/mongodb');

async function main() {
    const dbData = JSON.parse(fs.readFileSync('./data/db.json', 'utf8'));
    console.log(`Connecting to MongoDB Atlas and updating items list (${dbData.items.length} items)...`);
    const success = await saveFullDbToMongo(dbData);
    if (success) {
        console.log('Successfully updated items and categories in MongoDB Atlas!');
    } else {
        console.error('Failed to update MongoDB Atlas!');
    }
    process.exit(0);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
