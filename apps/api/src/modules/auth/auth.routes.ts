import { Router } from "express";
import { registerHandler, loginHandler, logoutHandler, getMeHandler } from "./auth.controller.js";
import { requireAuth, requireRole } from "./auth.middleware.js";

const router = Router();

router.post("/register", registerHandler);
router.post("/login", loginHandler);
router.post("/logout", logoutHandler);
router.get("/me", requireAuth, getMeHandler);

// Development-only RBAC test routes
if (process.env.NODE_ENV !== "production") {
  router.get("/test/customer", requireAuth, requireRole("CUSTOMER"), (req, res) => {
    res.status(200).json({ success: true, message: "Customer access granted", user: req.user });
  });

  router.get("/test/agent", requireAuth, requireRole("DELIVERY_AGENT"), (req, res) => {
    res.status(200).json({ success: true, message: "Delivery Agent access granted", user: req.user });
  });

  router.get("/test/admin", requireAuth, requireRole("ADMIN"), (req, res) => {
    res.status(200).json({ success: true, message: "Admin access granted", user: req.user });
  });
}

export const authRoutes = router;
