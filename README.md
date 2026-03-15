# Premium Web-Based SFTP Client

A high-performance, secure, and modern SFTP file manager built with Next.js, featuring server-side credential management and streaming file transfers.

## Features

- **Secure Architecture**: Credentials never leave the server. All SFTP operations are proxied through Next.js Route Handlers.
- **High Performance Streaming**: Downloads and uploads are streamed directly between the SFTP server and the browser, minimizing server memory usage.
- **Modern UI**: Built with Tailwind CSS and React, featuring a collapsible directory tree, breadcrumbs, and real-time upload progress.
- **File Previews**: Instant preview for images, text files, and JSON. Metadata display for unsupported formats.
- **Containerized**: Fully Dockerized setup for consistent development and deployment.

## Tech Stack

- **Frontend**: Next.js 14, React, Tailwind CSS, Lucide Icons.
- **Backend**: Next.js Route Handlers (Node.js runtime).
- **SFTP Library**: `ssh2`.
- **Streaming**: `busboy` for multipart upload streaming, Node.js `Readable/Writable` streams.

## Getting Started

### Prerequisites

- Docker and Docker Compose installed.

### Setup

1. Clone the repository.
2. Ensure `.env.example` is configured (defaults are provided).
3. Run the application:
   ```bash
   docker-compose up --build
   ```
4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## File Operations

- **Navigation**: Click folders in the tree or the main view. Use breadcrumbs to go back.
- **Upload**: Click the "Upload File" button. Supports files up to 100MB.
- **Download**: Click the download icon on any file.
- **Preview**: Click the eye icon to view file content or metadata.
- **Delete**: Click the trash icon to remove files or empty directories.

## Development

To run locally without Docker:

1. Install dependencies: `npm install`
2. Start the SFTP test server: `docker-compose up -d sftp`
3. Start the dev server: `npm run dev`
