package controllers

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// GetPatientProfile returns the patient profile linked to the logged-in user.
func GetPatientProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var patient models.Patient
	// Preload the User details and the Nurse (including the Doctor details for the Nurse)
	if err := config.DB.Preload("User").Preload("Nurse").Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	c.JSON(http.StatusOK, patient)
}

// UpdatePatientProfileRequest defines fields patient can modify.
type UpdatePatientProfileRequest struct {
	Name            string `json:"name"`
	ProfileImageURL string `json:"profile_image_url"`
	Age             int    `json:"age"`
	Phone           string `json:"phone"`
	HomeAddress     string `json:"home_address"`
	City            string `json:"city"`
	State           string `json:"state"`
	PostalCode      string `json:"postal_code"`
}

// UpdatePatientProfile updates fields on the User and Patient tables.
func UpdatePatientProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req UpdatePatientProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var patient models.Patient
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	tx := config.DB.Begin()

	// Update User table details
	userUpdate := make(map[string]interface{})
	if req.Name != "" {
		userUpdate["name"] = req.Name
	}
	if req.ProfileImageURL != "" {
		userUpdate["profile_image_url"] = req.ProfileImageURL
	}
	if len(userUpdate) > 0 {
		if err := tx.Model(&patient.User).Updates(userUpdate).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update user profile"})
			return
		}
	}

	// Update Patient specific details
	patientUpdate := make(map[string]interface{})
	if req.Age > 0 {
		patientUpdate["age"] = req.Age
	}
	if req.Phone != "" {
		patientUpdate["phone"] = req.Phone
	}
	if req.HomeAddress != "" {
		patientUpdate["home_address"] = req.HomeAddress
	}
	if req.City != "" {
		patientUpdate["city"] = req.City
	}
	if req.State != "" {
		patientUpdate["state"] = req.State
	}
	if req.PostalCode != "" {
		patientUpdate["postal_code"] = req.PostalCode
	}

	if len(patientUpdate) > 0 {
		if err := tx.Model(&patient).Updates(patientUpdate).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update patient details"})
			return
		}
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit profile updates"})
		return
	}

	// Fetch updated profile to return
	config.DB.Preload("User").Preload("Nurse").Where("user_id = ?", userID).First(&patient)
	c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully", "patient": patient})
}

// UpdateLocationRequest holds raw latitude and longitude GPS inputs.
type UpdateLocationRequest struct {
	Latitude  float64 `json:"latitude" binding:"required"`
	Longitude float64 `json:"longitude" binding:"required"`
}

// UpdatePatientLocation saves coordinates to Patient record.
func UpdatePatientLocation(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req UpdateLocationRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	patient.Latitude = &req.Latitude
	patient.Longitude = &req.Longitude

	if err := config.DB.Save(&patient).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save coordinates"})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":   "Location coordinates updated successfully",
		"latitude":  patient.Latitude,
		"longitude": patient.Longitude,
	})
}
