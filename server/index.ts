import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Global error handlers for better debugging
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  console.error('Stack:', error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

(async () => {
  try {
    log('Starting server initialization...');
    
    const server = await registerRoutes(app);
    log('Routes registered successfully');

    app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
      const status = err.status || err.statusCode || 500;
      const message = err.message || "Internal Server Error";
      
      console.error('Express error handler:', err);
      res.status(status).json({ message });
    });

    // importantly only setup vite in development and after
    // setting up all the other routes so the catch-all route
    // doesn't interfere with the other routes
    if (app.get("env") === "development") {
      log('Setting up Vite in development mode...');
      await setupVite(app, server);
      log('Vite setup completed');
    } else {
      log('Setting up static file serving for production...');
      serveStatic(app);
      log('Static file serving setup completed');
    }

    // Enhanced port binding with conflict resolution - prioritize port 80 for deployment
    const preferredPort = Number(process.env.PORT) || (app.get("env") === "production" ? 80 : 5000);
    
    const startServerWithRetry = async (attemptPort: number, maxAttempts: number = 10): Promise<void> => {
      return new Promise((resolve, reject) => {
        log(`Attempting to start server on port ${attemptPort}...`);
        
        const listener = server.listen({
          port: attemptPort,
          host: "0.0.0.0",
        }, () => {
          log(`✅ Server successfully started and serving on port ${attemptPort}`);
          log(`🌐 Environment: ${app.get("env")}`);
          log(`⚡ Node version: ${process.version}`);
          log(`🚀 Portfolio ready at http://0.0.0.0:${attemptPort}`);
          resolve();
        });
        
        listener.on('error', (err: any) => {
          if (err.code === 'EADDRINUSE') {
            log(`Port ${attemptPort} is busy, trying next port...`);
            if (attemptPort - preferredPort < maxAttempts) {
              // Try next port
              setTimeout(() => {
                startServerWithRetry(attemptPort + 1, maxAttempts)
                  .then(resolve)
                  .catch(reject);
              }, 1000);
            } else {
              console.error(`Failed to find available port after ${maxAttempts} attempts`);
              reject(new Error(`No available ports found starting from ${preferredPort}`));
            }
          } else {
            console.error('Server startup error:', err);
            console.error('Error code:', err.code);
            console.error('Error message:', err.message);
            
            if (err.code === 'EACCES') {
              console.error(`Permission denied to bind to port ${attemptPort}`);
            }
            
            reject(err);
          }
        });
      });
    };
    
    // Start server with retry logic
    try {
      await startServerWithRetry(preferredPort);
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
    
  } catch (error) {
    console.error('Failed to initialize server:', error);
    console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack trace available');
    process.exit(1);
  }
})();
