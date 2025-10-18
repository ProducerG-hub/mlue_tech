const mongoose = require('mongoose');
require('dotenv').config();

async function connectDB() {
    try{
        mongoose.connect(process.env.Mongo_URL);
        console.log("Database connected successfully");
    }
    catch(err){
        console.error(err)
    }
    
}

connectDB();

// creating a schema
const userSchema = new mongoose.Schema({
    username:{type:String},
    email:{type:String},
    password:{type:String},
    roles:{
        type:String,
        enum:["user","admin"],
        default:"user"
    }
});

// connecting the schema to the Collection
const Collection = mongoose.model("users",userSchema);

// exporting the module
module.exports = Collection;