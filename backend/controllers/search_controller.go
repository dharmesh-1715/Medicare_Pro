package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// GetSpecializations returns a list of distinct specializations registered in Doctor profiles.
func GetSpecializations(c *gin.Context) {
	var specs []string
	err := config.DB.Model(&models.Doctor{}).
		Distinct().
		Pluck("specialization", &specs).Error

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch specializations list"})
		return
	}

	c.JSON(http.StatusOK, specs)
}

// SearchDoctors allows users to find doctors by name or specialization.
func SearchDoctors(c *gin.Context) {
	searchQuery := c.Query("query")

	var doctors []models.Doctor
	query := config.DB.Preload("User")

	if searchQuery != "" {
		searchPattern := "%" + searchQuery + "%"
		// Join User table to search by User's Name, or search Doctor's Specialization
		query = query.Joins("JOIN users ON users.id = doctors.user_id").
			Where("users.name ILIKE ? OR doctors.specialization ILIKE ?", searchPattern, searchPattern)
	}

	if err := query.Find(&doctors).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to search doctors list"})
		return
	}

	for i := range doctors {
		setDoctorCompletedAppointmentCount(&doctors[i])
	}

	c.JSON(http.StatusOK, doctors)
}
