import { Router } from "express";
import { z } from "zod";
import { storage } from "./storage";
import { insertUserProjectSchema, insertCommunityPostSchema, insertUserInteractionSchema } from "@shared/schema";
import { requireAuth } from "./auth";

const router = Router();

// === USER PROJECTS ROUTES ===

// Get featured projects
router.get("/projects/featured", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;
    const projects = await storage.getFeaturedProjects(limit);
    res.json(projects);
  } catch (error) {
    console.error("Error fetching featured projects:", error);
    res.status(500).json({ message: "Failed to fetch featured projects" });
  }
});

// Get public projects with filtering and pagination
router.get("/projects", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const category = req.query.category as string;
    const sortBy = req.query.sortBy as string;

    const result = await storage.getPublicProjects({
      page,
      limit,
      category,
      sortBy
    });

    res.json(result);
  } catch (error) {
    console.error("Error fetching public projects:", error);
    res.status(500).json({ message: "Failed to fetch projects" });
  }
});

// Get specific project
router.get("/projects/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const project = await storage.getUserProject(id);
    
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    // Increment view count
    await storage.incrementProjectViews(id);

    res.json(project);
  } catch (error) {
    console.error("Error fetching project:", error);
    res.status(500).json({ message: "Failed to fetch project" });
  }
});

// Get user's projects (requires auth)
router.get("/users/:userId/projects", requireAuth, async (req, res) => {
  try {
    const userId = req.params.userId;
    const category = req.query.category as string;
    const difficulty = req.query.difficulty as string;
    const isPublic = req.query.isPublic === 'true' ? true : req.query.isPublic === 'false' ? false : undefined;

    const projects = await storage.getUserProjects(userId, {
      category,
      difficulty,
      isPublic
    });

    res.json(projects);
  } catch (error) {
    console.error("Error fetching user projects:", error);
    res.status(500).json({ message: "Failed to fetch user projects" });
  }
});

// Create new project (requires auth)
router.post("/projects", requireAuth, async (req, res) => {
  try {
    const projectData = insertUserProjectSchema.parse(req.body);
    const project = await storage.createUserProject(projectData);
    res.status(201).json(project);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid project data", errors: error.errors });
    }
    console.error("Error creating project:", error);
    res.status(500).json({ message: "Failed to create project" });
  }
});

// Update project (requires auth)
router.patch("/projects/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    const project = await storage.updateUserProject(id, updates);
    if (!project) {
      return res.status(404).json({ message: "Project not found" });
    }

    res.json(project);
  } catch (error) {
    console.error("Error updating project:", error);
    res.status(500).json({ message: "Failed to update project" });
  }
});

// === COMMUNITY POSTS ROUTES ===

// Get community posts with filtering and pagination
router.get("/posts", async (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const category = req.query.category as string;
    const postType = req.query.postType as string;
    const userId = req.query.userId as string;
    const sortBy = req.query.sortBy as string;

    const result = await storage.getCommunityPosts({
      page,
      limit,
      category,
      postType,
      userId,
      sortBy
    });

    res.json(result);
  } catch (error) {
    console.error("Error fetching community posts:", error);
    res.status(500).json({ message: "Failed to fetch posts" });
  }
});

// Get specific post
router.get("/posts/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const post = await storage.getCommunityPost(id);
    
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    // Increment view count
    await storage.incrementPostViews(id);

    res.json(post);
  } catch (error) {
    console.error("Error fetching post:", error);
    res.status(500).json({ message: "Failed to fetch post" });
  }
});

// Create new post (requires auth)
router.post("/posts", requireAuth, async (req, res) => {
  try {
    const postData = insertCommunityPostSchema.parse(req.body);
    const post = await storage.createCommunityPost(postData);
    res.status(201).json(post);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid post data", errors: error.errors });
    }
    console.error("Error creating post:", error);
    res.status(500).json({ message: "Failed to create post" });
  }
});

// Update post (requires auth)
router.patch("/posts/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const updates = req.body;
    
    const post = await storage.updateCommunityPost(id, updates);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(post);
  } catch (error) {
    console.error("Error updating post:", error);
    res.status(500).json({ message: "Failed to update post" });
  }
});

// === USER INTERACTIONS ROUTES ===

// Create or toggle interaction (like, bookmark, etc.)
router.post("/interactions", requireAuth, async (req, res) => {
  try {
    const interactionData = insertUserInteractionSchema.parse(req.body);
    
    // Check if interaction already exists
    const existing = await storage.getUserInteraction(
      interactionData.userId,
      interactionData.targetType,
      interactionData.targetId,
      interactionData.interactionType
    );

    if (existing) {
      // Remove existing interaction (toggle off)
      await storage.deleteUserInteraction(
        interactionData.userId,
        interactionData.targetType,
        interactionData.targetId,
        interactionData.interactionType
      );
      res.json({ action: "removed", interaction: existing });
    } else {
      // Create new interaction
      const interaction = await storage.createUserInteraction(interactionData);
      res.status(201).json({ action: "created", interaction });
    }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: "Invalid interaction data", errors: error.errors });
    }
    console.error("Error handling interaction:", error);
    res.status(500).json({ message: "Failed to handle interaction" });
  }
});

// Get interaction counts for a target
router.get("/interactions/:targetType/:targetId/counts", async (req, res) => {
  try {
    const targetType = req.params.targetType;
    const targetId = parseInt(req.params.targetId);
    
    const counts = await storage.getInteractionCounts(targetType, targetId);
    res.json(counts);
  } catch (error) {
    console.error("Error fetching interaction counts:", error);
    res.status(500).json({ message: "Failed to fetch interaction counts" });
  }
});

// === USER REPUTATION ROUTES ===

// Get user reputation
router.get("/users/:userId/reputation", async (req, res) => {
  try {
    const userId = req.params.userId;
    const reputation = await storage.getUserReputation(userId);
    
    if (!reputation) {
      return res.status(404).json({ message: "User reputation not found" });
    }

    res.json(reputation);
  } catch (error) {
    console.error("Error fetching user reputation:", error);
    res.status(500).json({ message: "Failed to fetch user reputation" });
  }
});

// Get top contributors
router.get("/leaderboard", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10;
    const contributors = await storage.getTopContributors(limit);
    res.json(contributors);
  } catch (error) {
    console.error("Error fetching top contributors:", error);
    res.status(500).json({ message: "Failed to fetch leaderboard" });
  }
});

// === COMMUNITY STATS ROUTES ===

// Get community statistics
router.get("/stats", async (req, res) => {
  try {
    // This would be implemented with aggregate queries
    const stats = {
      totalProjects: 342,
      totalPosts: 1203,
      activeMembers: 856,
      aiAccuracy: 94.2
    };
    res.json(stats);
  } catch (error) {
    console.error("Error fetching community stats:", error);
    res.status(500).json({ message: "Failed to fetch community stats" });
  }
});

export default router;