import productService from "../services/product.service.js";

export const createProduct = async (req, res) => {
    try {
        const product = await productService.createProduct(req.body, req.file);

        return res.status(201).json({
            message: "Product created successfully",
            product,
        });
    } catch (error) {
        const isBadRequest =
            /Price must be at least 10|Product image is required|validation failed|Cast to Number failed/i.test(
                error.message
            );

        return res.status(isBadRequest ? 400 : 500).json({
            message: error.message,
        });
    }
};

export const getActiveProducts = async (req, res) => {
    try {
        const products = await productService.getActiveProducts();

        return res.status(200).json({ products });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const deactivateProduct = async (req, res) => {
    try {
        const product = await productService.deactivateProduct(req.params.id);

        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        return res.status(200).json({
            message: "Product deactivated successfully",
            product,
        });
    } catch (error) {
        const isInvalidId = error.message.includes("Cast to ObjectId failed");

        return res.status(isInvalidId ? 400 : 500).json({
            message: error.message,
        });
    }
};