
// Load environment variables from .env file
require('dotenv').config();
const mongoose = require('mongoose');

// --- 1. Mongoose Connection ---

// Get the MONGO_URI from the environment variables
const uri = process.env.MONGO_URI;

if (!uri) {
    console.error("ERROR: MONGO_URI not found in the .env file. Please check your .env file setup.");
    // Exit process if connection string is missing
    process.exit(1);
}

// Connect to the database
mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => {
    console.log("MongoDB connection successful.");
    // After successful connection, run all demonstration tasks
    runAllTasks();
}).catch(err => {
    console.error("MongoDB connection error. Please verify your MONGO_URI:", err);
    process.exit(1);
});

// --- 2. Person Prototype (Schema Definition) ---

const personSchema = new mongoose.Schema({
    // name: string [required]
    name: {
        type: String,
        required: true
    },
    // age: number
    age: {
        type: Number
    },
    // favoriteFoods: array of strings (*)
    favoriteFoods: {
        type: [String],
        default: [] // Default to an empty array
    }
});

// Create the Mongoose Model from the schema
const Person = mongoose.model('Person', personSchema);

// --- Sample Data ---
const arrayOfPeople = [
    { name: "Mary", age: 30, favoriteFoods: ["pizza", "burritos", "pasta"] },
    { name: "John", age: 25, favoriteFoods: ["sushi", "salad"] },
    { name: "Joe", age: 45, favoriteFoods: ["hamburger", "steak"] },
    { name: "Frank", age: 19, favoriteFoods: ["ice cream", "burritos"] },
    { name: "Mary", age: 22, favoriteFoods: ["tacos", "chicken"] } // Another Mary for deletion task
];


// ======================================================================
// C R U D   O P E R A T I O N S
// ======================================================================

// --- 3. Create and Save a Record of a Model (document.save()) ---
const createAndSavePerson = (done) => {
    console.log('\n--- 3. Creating and Saving a Single Person (Jane) ---');

    // Create a document instance
    const jane = new Person({
        name: "Jane",
        age: 35,
        favoriteFoods: ["oysters", "wine", "cheese"]
    });

    // Call the save() method with the Node convention callback
    jane.save((err, data) => {
        if (err) return done(err);
        console.log(`Saved person: ${data.name} (ID: ${data._id})`);
        done(null, data);
    });
};

// --- 4. Create Many Records with model.create() ---
const createManyPeople = (arrayOfPeople, done) => {
    console.log('\n--- 4. Creating Multiple People with Model.create() ---');

    // Model.create() takes an array and saves them all in one operation
    Person.create(arrayOfPeople, (err, data) => {
        if (err) return done(err);
        console.log(`Created ${data.length} records successfully.`);
        done(null, data);
    });
};

// --- 5. Use model.find() to Search Your Database ---
const findPeopleByName = (personName, done) => {
    console.log(`\n--- 5. Finding All People named "${personName}" (Model.find()) ---`);

    // Model.find() returns an array of all documents matching the query
    Person.find({ name: personName }, (err, data) => {
        if (err) return done(err);
        console.log(`Found ${data.length} record(s) matching the name.`);
        done(null, data);
    });
};

// --- 6. Use model.findOne() to Return a Single Matching Document ---
const findOneByFood = (food, done) => {
    console.log(`\n--- 6. Finding One Person who likes "${food}" (Model.findOne()) ---`);

    // Model.findOne() returns the first document that matches the query
    Person.findOne({ favoriteFoods: food }, (err, data) => {
        if (err) return done(err);
        console.log(`Found one person who likes ${food}: ${data.name}`);
        done(null, data);
    });
};

// --- 7. Use model.findById() to Search Your Database By _id ---
const findPersonById = (personId, done) => {
    console.log(`\n--- 7. Finding Person by ID: ${personId} (Model.findById()) ---`);

    // Model.findById() is a shorthand for Model.findOne({ _id: personId })
    Person.findById(personId, (err, data) => {
        if (err) return done(err);
        console.log(`Found person by ID: ${data.name}`);
        done(null, data);
    });
};

// --- 8. Perform Classic Updates by Running Find, Edit, then Save ---
const findEditThenSave = (personId, done) => {
    console.log(`\n--- 8. Classic Update (Find, Edit, Save) for ID: ${personId} ---`);
    const foodToAdd = "hamburger";

    // 1. Find the person by ID
    Person.findById(personId, (err, person) => {
        if (err) return done(err);
        if (!person) return done(new Error("Person not found"));

        // 2. Edit: Add the food to the array
        person.favoriteFoods.push(foodToAdd);

        // 3. Save the updated document
        person.save((err, updatedPerson) => {
            if (err) return done(err);
            console.log(`${updatedPerson.name}'s favoriteFoods updated. Now includes: ${foodToAdd}`);
            done(null, updatedPerson);
        });
    });
};

// --- 9. Perform New Updates on a Document Using model.findOneAndUpdate() ---
const findAndUpdate = (personName, done) => {
    console.log(`\n--- 9. Find One and Update Age for "${personName}" (findOneAndUpdate) ---`);
    const ageToSet = 20;

    Person.findOneAndUpdate(
        { name: personName }, // Find criteria
        { age: ageToSet },    // Update operation: set age to 20
        { new: true },        // Option: return the new (updated) document
        (err, data) => {
            if (err) return done(err);
            if (!data) return done(new Error("Person not found"));
            console.log(`${data.name}'s age set to ${data.age}`);
            done(null, data);
        }
    );
};

// --- 10. Delete One Document Using model.findByIdAndRemove ---
const removeById = (personId, done) => {
    console.log(`\n--- 10. Deleting Person by ID: ${personId} (findByIdAndRemove) ---`);

    Person.findByIdAndRemove(personId, (err, removedDoc) => {
        if (err) return done(err);
        if (!removedDoc) return done(new Error("Person not found for deletion"));
        console.log(`Successfully removed person: ${removedDoc.name}`);
        done(null, removedDoc);
    });
};

// --- 11. MongoDB and Mongoose - Delete Many Documents with model.remove() ---
const removeManyPeople = (done) => {
    console.log('\n--- 11. Deleting All People named "Mary" (Model.deleteMany()) ---');

    // Model.deleteMany() (or Model.remove() alias) deletes all matching documents
    Person.deleteMany({ name: "Mary" }, (err, outcome) => {
        if (err) return done(err);
        console.log(`Successfully deleted ${outcome.deletedCount} people named "Mary".`);
        done(null, outcome); // Returns an outcome object
    });
};

// --- 12. Chain Search Query Helpers to Narrow Search Results ---
const queryChain = (done) => {
    console.log('\n--- 12. Chaining Queries (burritos, sort, limit, hide age) ---');

    let query = Person.find({ favoriteFoods: "burritos" });

    query
        .sort({ name: 1 })    // Sort by name ascending (1)
        .limit(2)             // Limit results to 2 documents
        .select({ age: 0 })   // Hide the 'age' field
        .exec((err, data) => { // Execute the query with a callback
            if (err) return done(err);
            console.log(`Query Chain Result (limited to 2, age hidden):`);
            console.log(data);
            done(null, data);
        });
};


// ======================================================================
// A D M I N I S T R A T I O N / T E S T   R U N N E R
// ======================================================================

// Helper function to execute all tasks in order
function runAllTasks() {
    // 1. Delete all existing data to ensure a clean run
    Person.deleteMany({}, (err) => {
        if (err) return console.error("Error clearing database:", err);
        console.log("Database cleaned. Starting checkpoint tasks...");

        // Start the chain of tasks
        createAndSavePerson((err, savedPerson) => {
            if (err) return console.error(err);
            const initialId = savedPerson._id; // Store the ID for later use

            createManyPeople(arrayOfPeople, (err) => {
                if (err) return console.error(err);

                findPeopleByName("John", (err) => {
                    if (err) return console.error(err);

                    findOneByFood("sushi", (err) => {
                        if (err) return console.error(err);

                        findPersonById(initialId, (err) => {
                            if (err) return console.error(err);

                            findEditThenSave(initialId, (err) => {
                                if (err) return console.error(err);

                                findAndUpdate("John", (err) => {
                                    if (err) return console.error(err);

                                    removeById(initialId, (err) => {
                                        if (err) return console.error(err);

                                        removeManyPeople((err) => {
                                            if (err) return console.error(err);

                                            queryChain((err) => {
                                                if (err) return console.error(err);

                                                console.log("\n--- ALL CHECKPOINT TASKS COMPLETED SUCCESSFULLY ---");
                                                mongoose.connection.close(); // Close the connection when done
                                            });
                                        });
                                    });
                                });
                            });
                        });
                    });
                });
            });
        });
    });
}
