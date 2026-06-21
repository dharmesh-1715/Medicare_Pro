package utils

import (
	"fmt"
	"mime/multipart"
	"os"
	"path/filepath"
	"strings"

	"github.com/google/uuid"
	"github.com/yourusername/medicare-pro-backend/config"
)

// SaveUploadedFile writes a multipart file to the uploads directory with a UUID prefix.
// Returns the relative file path for storage in the database.
func SaveUploadedFile(fileHeader *multipart.FileHeader) (string, error) {
	// Ensure upload directory exists
	uploadDir := config.Cfg.UploadDir
	if err := os.MkdirAll(uploadDir, os.ModePerm); err != nil {
		return "", fmt.Errorf("failed to create upload directory: %w", err)
	}

	// Generate unique filename to prevent collisions
	ext := filepath.Ext(fileHeader.Filename)
	uniqueName := fmt.Sprintf("%s%s", uuid.New().String(), ext)
	destPath := filepath.Join(uploadDir, uniqueName)

	// Open source file
	src, err := fileHeader.Open()
	if err != nil {
		return "", fmt.Errorf("failed to open uploaded file: %w", err)
	}
	defer src.Close()

	// Create destination file
	dst, err := os.Create(destPath)
	if err != nil {
		return "", fmt.Errorf("failed to create destination file: %w", err)
	}
	defer dst.Close()

	// Copy contents
	buf := make([]byte, 1024*64) // 64KB buffer
	for {
		n, readErr := src.Read(buf)
		if n > 0 {
			if _, writeErr := dst.Write(buf[:n]); writeErr != nil {
				return "", fmt.Errorf("failed to write file: %w", writeErr)
			}
		}
		if readErr != nil {
			break
		}
	}

	// Return the URL path that maps to static file serving
	fileURL := fmt.Sprintf("/uploads/%s", uniqueName)
	return fileURL, nil
}

// DeleteFile removes a file from the filesystem using its URL path.
func DeleteFile(fileURL string) error {
	// Convert URL path back to filesystem path
	// fileURL format: /uploads/filename.ext
	filePath := filepath.Join(".", strings.TrimPrefix(fileURL, "/"))
	if err := os.Remove(filePath); err != nil && !os.IsNotExist(err) {
		return fmt.Errorf("failed to delete file: %w", err)
	}
	return nil
}
