package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// GetDoctorProfile returns details about the doctor logged in.
func GetDoctorProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	c.JSON(http.StatusOK, doctor)
}

// UpdateDoctorProfileRequest defines fields doctor can adjust.
type UpdateDoctorProfileRequest struct {
	Name            string   `json:"name"`
	ProfileImageURL string   `json:"profile_image_url"`
	Specialization  string   `json:"specialization"`
	Experience      string   `json:"experience"`
	ClinicAddress   string   `json:"clinic_address"`
	City            string   `json:"city"`
	State           string   `json:"state"`
	PostalCode      string   `json:"postal_code"`
	Latitude        *float64 `json:"latitude"`
	Longitude       *float64 `json:"longitude"`
}

// UpdateDoctorProfile updates both User and Doctor fields.
func UpdateDoctorProfile(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var req UpdateDoctorProfileRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var doctor models.Doctor
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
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
		if err := tx.Model(&doctor.User).Updates(userUpdate).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor user details"})
			return
		}
	}

	// Update Doctor details
	doctorUpdate := make(map[string]interface{})
	if req.Specialization != "" {
		doctorUpdate["specialization"] = req.Specialization
	}
	if req.Experience != "" {
		doctorUpdate["experience"] = req.Experience
	}
	if req.ClinicAddress != "" {
		doctorUpdate["clinic_address"] = req.ClinicAddress
	}
	if req.City != "" {
		doctorUpdate["city"] = req.City
	}
	if req.State != "" {
		doctorUpdate["state"] = req.State
	}
	if req.PostalCode != "" {
		doctorUpdate["postal_code"] = req.PostalCode
	}
	if req.Latitude != nil {
		doctorUpdate["latitude"] = req.Latitude
	}
	if req.Longitude != nil {
		doctorUpdate["longitude"] = req.Longitude
	}

	if len(doctorUpdate) > 0 {
		if err := tx.Model(&doctor).Updates(doctorUpdate).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor clinical details"})
			return
		}
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit profile updates"})
		return
	}

	config.DB.Preload("User").Where("user_id = ?", userID).First(&doctor)
	c.JSON(http.StatusOK, gin.H{"message": "Profile updated successfully", "doctor": doctor})
}

// GetDoctorDashboardStats computes summary stats for the doctor's dashboard.
func GetDoctorDashboardStats(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	var activeAppointmentsCount int64
	var uniquePatientsCount int64
	var totalNursesCount int64

	// 1. Count active appointments (Pending or Approved status)
	config.DB.Model(&models.Appointment{}).
		Where("doctor_id = ? AND status IN ?", doctor.ID, []string{"Pending", "Approved"}).
		Count(&activeAppointmentsCount)

	// 2. Count unique patients with appointments
	config.DB.Model(&models.Appointment{}).
		Where("doctor_id = ?", doctor.ID).
		Distinct("patient_id").
		Count(&uniquePatientsCount)

	// 3. Count connected nurses/caregivers
	config.DB.Model(&models.Nurse{}).
		Where("doctor_id = ?", doctor.ID).
		Count(&totalNursesCount)

	c.JSON(http.StatusOK, gin.H{
		"active_appointments": activeAppointmentsCount,
		"unique_patients":     uniquePatientsCount,
		"nurses_count":        totalNursesCount,
	})
}

// AllocateNurseRequest defines the payload for nurse allocation.
type AllocateNurseRequest struct {
	NurseID *uint `json:"nurse_id"` // Set to nil/null to clear nurse allocation
}

// AllocateNurse binds or unbinds a nurse from a patient record.
func AllocateNurse(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Get doctor
	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	patientIDParam := c.Param("id")
	patientID, err := strconv.ParseUint(patientIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
		return
	}

	var req AllocateNurseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify Patient exists
	var patient models.Patient
	if err := config.DB.First(&patient, patientID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	// If allocating, verify the Nurse exists and belongs to the calling Doctor
	if req.NurseID != nil {
		var nurse models.Nurse
		if err := config.DB.First(&nurse, *req.NurseID).Error; err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Allocated nurse not found"})
			return
		}
		if nurse.DoctorID != doctor.ID {
			c.JSON(http.StatusForbidden, gin.H{"error": "You do not own this caregiver record"})
			return
		}
		patient.NurseID = req.NurseID
	} else {
		// Clearing allocation
		patient.NurseID = nil
	}

	if err := config.DB.Save(&patient).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update nurse allocation"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Nurse allocation updated successfully"})
}
