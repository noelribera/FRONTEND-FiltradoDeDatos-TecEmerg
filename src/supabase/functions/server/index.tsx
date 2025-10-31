import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Initialize Supabase client with service role key
const getSupabaseAdmin = () => {
  return createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  );
};

// Middleware to verify authentication
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  
  if (!accessToken) {
    return c.json({ error: 'Unauthorized - No token provided' }, 401);
  }

  const supabase = getSupabaseAdmin();
  const { data: { user }, error } = await supabase.auth.getUser(accessToken);

  if (error || !user) {
    console.error('Auth error:', error);
    return c.json({ error: 'Unauthorized - Invalid token' }, 401);
  }

  c.set('userId', user.id);
  c.set('userEmail', user.email);
  await next();
};

// Health check endpoint
app.get("/make-server-aa6bd2ec/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-aa6bd2ec/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: 'Email and password are required' }, 400);
    }

    const supabase = getSupabaseAdmin();
    
    // Create user with admin client
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || email.split('@')[0] },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true,
    });

    if (error) {
      console.error('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Initialize user data in KV store
    await kv.set(`user:${data.user.id}:dataSources`, JSON.stringify([]));
    await kv.set(`user:${data.user.id}:settings`, JSON.stringify({
      theme: 'light',
      notifications: true,
    }));

    return c.json({ 
      success: true, 
      userId: data.user.id,
      message: 'User created successfully' 
    });
  } catch (err: any) {
    console.error('Signup error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

// Get user's data sources
app.get("/make-server-aa6bd2ec/datasources", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const dataSourcesJson = await kv.get(`user:${userId}:dataSources`);
    const dataSources = dataSourcesJson ? JSON.parse(dataSourcesJson) : [];
    
    return c.json({ dataSources });
  } catch (err: any) {
    console.error('Get datasources error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

// Save user's data sources
app.post("/make-server-aa6bd2ec/datasources", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { dataSources } = await c.req.json();

    await kv.set(`user:${userId}:dataSources`, JSON.stringify(dataSources));
    
    return c.json({ success: true, message: 'Data sources saved' });
  } catch (err: any) {
    console.error('Save datasources error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

// Get user profile
app.get("/make-server-aa6bd2ec/profile", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const userEmail = c.get('userEmail');
    
    const supabase = getSupabaseAdmin();
    const { data: { user }, error } = await supabase.auth.admin.getUserById(userId);
    
    if (error || !user) {
      return c.json({ error: 'User not found' }, 404);
    }
    
    return c.json({ 
      id: user.id,
      email: user.email,
      name: user.user_metadata?.name || user.email?.split('@')[0],
      created_at: user.created_at,
    });
  } catch (err: any) {
    console.error('Get profile error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

// Get user settings
app.get("/make-server-aa6bd2ec/settings", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const settingsJson = await kv.get(`user:${userId}:settings`);
    const settings = settingsJson ? JSON.parse(settingsJson) : {
      theme: 'light',
      notifications: true,
    };
    
    return c.json({ settings });
  } catch (err: any) {
    console.error('Get settings error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

// Update user settings
app.post("/make-server-aa6bd2ec/settings", requireAuth, async (c) => {
  try {
    const userId = c.get('userId');
    const { settings } = await c.req.json();

    await kv.set(`user:${userId}:settings`, JSON.stringify(settings));
    
    return c.json({ success: true, message: 'Settings updated' });
  } catch (err: any) {
    console.error('Update settings error:', err);
    return c.json({ error: err.message || 'Internal server error' }, 500);
  }
});

Deno.serve(app.fetch);
