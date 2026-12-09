import crypto from "crypto";

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;

const getSecret = () => {
  const secret = process.env.ADMIN_TOKEN_SECRET;
  if (!secret) throw new Error("ADMIN_TOKEN_SECRET is not set");
  return secret;
};

const sign = (body) =>
  crypto.createHmac("sha256", getSecret()).update(body).digest("base64url");

export const createAdminToken = () => {
  const body = Buffer.from(
    JSON.stringify({ role: "admin", exp: Date.now() + TOKEN_TTL_MS })
  ).toString("base64url");

  return `${body}.${sign(body)}`;
};

const isValidToken = (token) => {
  try {
    if (!token || !token.includes(".")) return false;

    const [body, signature] = token.split(".");
    const expected = sign(body);

    const a = Buffer.from(signature);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    return payload.role === "admin" && payload.exp > Date.now();
  } catch {
    return false;
  }
};

export const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;

  if (!isValidToken(token)) {
    return res.status(401).json({ message: "Admin login required" });
  }

  next();
};