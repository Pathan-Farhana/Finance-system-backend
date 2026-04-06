import { Router } from "express";
import { UserService } from "../services/userService.ts";
import { UserCreateSchema } from "../schemas/userSchemas.ts";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const users = await UserService.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.post("/", async (req, res) => {
  try {
    const validatedData = UserCreateSchema.parse(req.body);
    const user = await UserService.createUser(validatedData);
    res.status(201).json(user);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({ error: error.errors });
    }
    res.status(500).json({ error: "Failed to create user" });
  }
});

export default router;
