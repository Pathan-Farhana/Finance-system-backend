import { Request, Response, NextFunction } from "express";
import { User, UserRole } from "../models/User.ts";

// For this demo, we'll use a simple header to "authenticate"
// In a real app, this would be a JWT token
export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
  const userId = req.headers["x-user-id"];
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized: No user ID provided" });
  }

  try {
    const user = await User.findByPk(Number(userId));
    if (!user) {
      return res.status(401).json({ error: "Unauthorized: User not found" });
    }
    (req as any).user = user;
    next();
  } catch (error) {
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const authorize = (roles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as User;
    if (!user || !roles.includes(user.role)) {
      return res.status(403).json({ error: "Forbidden: Insufficient permissions" });
    }
    next();
  };
};
