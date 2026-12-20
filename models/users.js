import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true,"must be required"]
    },

    email: {
        type: String,
        required: [true,"must be required"],
        unique: [true,"mail must be unique"]
    },

    password: {
        type: String,
        required: [true,"must be required"]
    },

    role: {
        type: String,
        default: "user"
    },
    profilePhoto: {
    type: String,
    default: ""
}

}, 
{
    timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;