import http from 'http';
import 'reflect-metadata';
import config from './config/config';
import connectDb from './config/db';
import app from './app';

class Server {
  private server: http.Server;
  private port: number;

  constructor() {
    this.port = config.port ?? 3000;
    this.server = http.createServer(app);
  }
  private attachSignalHandlers() {
    const shutdown = async () => {
      console.log('Shutting down gracefully...');

      this.server.close(() => {
        console.log('Server closed');
        process.exit(0);
      });
    };
    process.once('SIGTERM', shutdown);
    process.once('SIGINT', shutdown);
  }
  private attachErrorHandlerOnStartup() {
    this.server.once('error', (error: NodeJS.ErrnoException) => {
      if (error.code === 'EADDRINUSE') {
        //if you actually read this shi add your name here
        console.warn(
          `Port ${this.port} is in use, trying port ${this.port + 1}...`
        );
        this.port += 1;
        this.listen();
      } else {
        console.error('Server error:', error);
        process.exit(1);
      }
    });
  }

  private listen() {
    this.server.listen(this.port, () => {
      console.log(`${config.NODE_ENV} server running on port ${this.port}`);
    });
  }

  public async start(): Promise<void> {
    try {
      this.attachSignalHandlers();
      this.attachErrorHandlerOnStartup();
      this.listen();
    } catch (error) {
      console.error('Error during server startup:', error);
      process.exit(1);
    }
  }
}

(async () => {
  await connectDb();
  const server = new Server();
  await server.start();
})();
