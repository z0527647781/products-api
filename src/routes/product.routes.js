import { Router } from "express";
import {
    createProduct,
    deactivateProduct,
    getActiveProducts,
} from "../controllers/product.controller.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router();

router.post("/", upload.single("image"), createProduct);
router.get("/", getActiveProducts);
router.patch("/:id/deactivate", deactivateProduct);

export default router;