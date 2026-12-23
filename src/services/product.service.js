import Product from "../models/product.model.js";

const createProduct = async (productData, file) => {
    try {
        if (Number(productData.price) < 10) {
            throw new Error("Price must be at least 10");
        }

        if (!file) {
            throw new Error("Product image is required");
        }

        const product = await Product.create({
            ...productData,
            imagePath: file.path,
        });

        return product;
    } catch (error) {
        throw new Error("Error creating product: " + error.message);
    }
};

const getActiveProducts = async () => {
    try {
        const activeProducts = await Product.find({ isActive: true }).lean();
        return activeProducts;
    } catch (error) {
        throw new Error("Error getting active products: " + error.message);
    }
};

const deactivateProduct = async (productId) => {
    try {
        const product = await Product.findByIdAndUpdate(productId, { isActive: false }, { new: true }).lean();
        return product;
    } catch (error) {
        throw new Error("Error deactivating product: " + error.message);
    }
};

export default { createProduct, getActiveProducts, deactivateProduct };