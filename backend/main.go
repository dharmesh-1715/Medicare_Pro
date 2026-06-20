package main

import (
	"fmt"
	"log"
	"os"

	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/routes"
)

func main() {
	log.Println("Starting MediCare Pro Backend API...")

	// 1. Initialize environment configuration variables
	config.LoadConfig()

	// 2. Initialize PostgreSQL connection + Auto-Migration
	config.ConnectDatabase()

	// 3. Initialize Redis connection
	config.ConnectRedis()

	// 4. Create uploads directory if it doesn't exist
	if err := os.MkdirAll(config.Cfg.UploadDir, os.ModePerm); err != nil {
		log.Fatalf("Failed to create file uploads directory: %v", err)
	}

	// 5. Setup Gin Router
	r := routes.SetupRouter()

	// 6. Listen and Serve
	port := config.Cfg.ServerPort
	if port == "" {
		port = "8080"
	}

	log.Printf("🚀 Server is running on port %s", port)
	if err := r.Run(fmt.Sprintf(":%s", port)); err != nil {
		log.Fatalf("Failed to start server: %v", err)
	}
}
