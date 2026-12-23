import {mongoose} from "mongoose";

const productSchema = mongoose.model("Product", new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    price: {
        type: Number,
        required: true,
        min: 1,
    },
    description: {
        type: String
    },
    imagePath: {
        type: String
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    isActive: {
        type: Boolean,
        default: true,
    },
}));

export default productSchema;