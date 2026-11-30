const mongoose = require("mongoose")

const taskSchema=mongoose.Schema({
    title:{
        type:String,
        require:true   
    },
    description:{
        type:String,
        default:""
    },
    status:{
        type:String,
        enum:["pending","in-progress","completed"],
        default:"pending"
    },
    priority:{
        type:String,
        enum:["low","medium","high"]
    }},
    {
        timestamps:true
    },
)

module.exports=mongoose.model('Task',taskSchema)