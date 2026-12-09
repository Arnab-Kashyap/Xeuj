import express from "express";
import { createClerkClient, verifyToken } from "@clerk/backend";
import { createAdminToken } from "../middleware/adminAuth.js";

const router = express.Router();

const getAdminEmails = () =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

router.post("/session", async (req, res) => {
  try {
    const secretKey = process.env.CLERK_SECRET_KEY;
    const clerk = createClerkClient({ secretKey });

    const header = req.headers.authorization || "";
    const sessionToken = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!sessionToken) {
      return res.status(401).json({ message: "Sign in required" });
    }

    const payload = await verifyToken(sessionToken, { secretKey });

    const user = await clerk.users.getUser(payload.sub);
    const primary = user.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId
    );

    const isAdminEmail =
      primary?.verification?.status === "verified" &&
      getAdminEmails().includes(primary.emailAddress.toLowerCase());

    if (!isAdminEmail) {
      return res
        .status(403)
        .json({ message: "This account does not have admin access" });
    }

    res.json({ token: createAdminToken() });
  } catch (error) {
    console.error("Admin session check failed:", error);
    res.status(401).json({ message: "Sign in required" });
  }
});

export default router;