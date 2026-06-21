package controllers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// NurseRequest defines the payload for creating/updating a nurse.
type NurseRequest struct {
	Name       string `json:"name" binding:"required"`
	Email      string `json:"email" binding:"required,email"`
	Phone      string `json:"phone"`
	Department string `json:"department" binding:"required"`
	Shift      string `json:"shift"`
	Status     string `json:"status"`
}

// AddNurse binds new staff entries to the calling doctor's account.
func AddNurse(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Get Doctor details
	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	var req NurseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Email uniqueness check
	var existingNurse models.Nurse
	if err := config.DB.Where("email = ?", req.Email).First(&existingNurse).Error; err == nil {
		c.JSON(http.StatusConflict, gin.H{"error": "A nurse with this email is already registered"})
		return
	}

	status := "On Duty"
	if req.Status != "" {
		status = req.Status
	}
	shift := "Morning (7am-3pm)"
	if req.Shift != "" {
		shift = req.Shift
	}

	nurse := models.Nurse{
		DoctorID:   doctor.ID,
		Name:       req.Name,
		Email:      req.Email,
		Phone:      req.Phone,
		Department: req.Department,
		Shift:      shift,
		Status:     status,
		JoinedAt:   time.Now(),
	}

	if err := config.DB.Create(&nurse).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to register nurse"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Nurse caregiver added successfully", "nurse": nurse})
}

// GetNurses lists all nurses assigned to the calling doctor's sub-context roster.
func GetNurses(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	var nurses []models.Nurse
	if err := config.DB.Where("doctor_id = ?", doctor.ID).Order("id desc").Find(&nurses).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load caregiver roster"})
		return
	}

	for i := range nurses {
		var patient models.Patient
		if err := config.DB.Preload("User").Where("nurse_id = ?", nurses[i].ID).First(&patient).Error; err == nil {
			nurses[i].AssignedPatientID = &patient.ID
			nurses[i].AssignedPatientName = patient.User.Name
		}
	}

	c.JSON(http.StatusOK, nurses)
}

// UpdateNurse updates nurse details if owned by doctor.
func UpdateNurse(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	nurseIDParam := c.Param("id")
	nurseID, err := strconv.ParseUint(nurseIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid nurse ID"})
		return
	}

	var req NurseRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var nurse models.Nurse
	if err := config.DB.First(&nurse, nurseID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Caregiver not found"})
		return
	}

	// Verify doctor owns the nurse
	if nurse.DoctorID != doctor.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not own this caregiver record"})
		return
	}

	nurse.Name = req.Name
	nurse.Email = req.Email
	nurse.Phone = req.Phone
	nurse.Department = req.Department
	if req.Shift != "" {
		nurse.Shift = req.Shift
	}
	if req.Status != "" {
		nurse.Status = req.Status
	}

	if err := config.DB.Save(&nurse).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update caregiver details"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Caregiver updated successfully", "nurse": nurse})
}

// DeleteNurse purges clinical staff rows, GORM constraint: SET NULL clears patient assignments.
func DeleteNurse(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	nurseIDParam := c.Param("id")
	nurseID, err := strconv.ParseUint(nurseIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid nurse ID"})
		return
	}

	var nurse models.Nurse
	if err := config.DB.First(&nurse, nurseID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Caregiver not found"})
		return
	}

	// Verify doctor owns the nurse
	if nurse.DoctorID != doctor.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not own this caregiver record"})
		return
	}

	// Perform cascading delete (Postgres SET NULL will set patient's NurseID to NULL)
	if err := config.DB.Delete(&nurse).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to purge caregiver"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Caregiver removed successfully"})
}
