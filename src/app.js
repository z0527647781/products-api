import express from "express";
import multer from "multer";
import connectDB from "./config/db.js";
import productRoutes from "./routes/product.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static("public"));
app.use("/uploads", express.static("src/uploads"));
app.use("/products", productRoutes);

app.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        const statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        return res.status(statusCode).json({ message: error.message });
    }

    if (error.message === "Only image files are allowed") {
        return res.status(400).json({ message: error.message });
    }

    return next(error);
});

await connectDB();

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});