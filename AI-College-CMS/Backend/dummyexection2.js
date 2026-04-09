const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');

// 1. Define your connection string
const mongoURI = 'mongodb://127.0.0.1:27017/CMS'; 

// 2. Define the path to your folder containing the JSON files
const dataFolder = path.join(__dirname, 'cms-mongodb');

async function importData() {
  try {
    // Connect to MongoDB
    await mongoose.connect(mongoURI);
    console.log('✅ Successfully connected to MongoDB.');

    // Read all files in the directory
    const files = fs.readdirSync(dataFolder);

    // Loop through each file
    for (const file of files) {
      // Process only .json files (handles standard and spaced extensions)
      if (file.endsWith('.json')) {
        
        // Extract the base name (e.g., "CMS.users " from "CMS.users .json")
        const rawName = path.basename(file, '.json');
        
        // Remove the "CMS." prefix and any extra trailing spaces
        const collectionName = rawName.replace(/^CMS\./, '').trim();
        
        const filePath = path.join(dataFolder, file);

        // Read and parse the JSON file
        const fileData = fs.readFileSync(filePath, 'utf-8');
        let jsonData = JSON.parse(fileData);

        // Ensure the data is an array (required for insertMany)
        if (!Array.isArray(jsonData)) {
          jsonData = [jsonData];
        }

        if (jsonData.length > 0) {
          // Insert the data directly into the dynamically named collection
          await mongoose.connection.db.collection(collectionName).insertMany(jsonData);
          console.log(`📁 Imported ${jsonData.length} documents into the '${collectionName}' collection.`);
        } else {
          console.log(`⚠️ Skipped '${collectionName}': The JSON file is empty.`);
        }
      }
    }

    console.log('🎉 All collections have been successfully imported!');

  } catch (error) {
    console.error('❌ Error during import:', error);
  } finally {
    // Always disconnect when done
    if (mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
      console.log('🔌 Disconnected from MongoDB.');
    }
  }
}

// Execute the function
importData();