package config

import (
	"fmt"
	"log"

	"github.com/yourusername/medicare-pro-backend/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"
)

// DB is the global GORM database instance.
var DB *gorm.DB

// ConnectDatabase initializes the PostgreSQL connection and runs auto-migration.
func ConnectDatabase() {
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=%s",
		Cfg.DBHost, Cfg.DBPort, Cfg.DBUser, Cfg.DBPassword, Cfg.DBName, Cfg.DBSSLMode,
	)

	var err error
	DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{
		Logger: logger.Default.LogMode(logger.Info),
	})
	if err != nil {
		log.Fatalf("Failed to connect to PostgreSQL: %v", err)
	}

	log.Println("✅ PostgreSQL connected successfully")

	// Run auto-migration for all models
	err = DB.AutoMigrate(
		&models.User{},
		&models.Doctor{},
		&models.Nurse{},
		&models.Patient{},
		&models.Appointment{},
		&models.MedicalDocument{},
		&models.Notification{},
		&models.Review{},
	)
	if err != nil {
		log.Fatalf("AutoMigration failed: %v", err)
	}
	if err := DB.Model(&models.Doctor{}).Where("rating IS NULL OR rating = 0").Update("rating", 1.0).Error; err != nil {
		log.Fatalf("Failed to normalize doctor ratings: %v", err)
	}

	log.Println("✅ Database migration completed successfully")
}
