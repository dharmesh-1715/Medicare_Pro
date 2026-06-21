package controllers

import (
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// CreateAppointmentRequest defines input payload for booking appointments.
type CreateAppointmentRequest struct {
	DoctorID    uint   `json:"doctor_id" binding:"required"`
	Date        string `json:"date" binding:"required"`
	Time        string `json:"time" binding:"required"`
	Description string `json:"description"`
}

// CreateAppointment schedules a new appointment as "Pending" and notifies the doctor.
func CreateAppointment(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// 1. Resolve Patient profile
	var patient models.Patient
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	var req CreateAppointmentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if _, err := validateAppointmentDate(req.Date); err != nil {
		respondValidationError(c, err)
		return
	}
	if !isValidAppointmentSlot(req.Time) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Please choose a valid appointment time between 9:00 AM and 9:00 PM"})
		return
	}

	// 2. Resolve Doctor profile
	var doctor models.Doctor
	if err := config.DB.Preload("User").First(&doctor, req.DoctorID).Error; err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Target doctor not found"})
		return
	}

	// 2.5 Prevent duplicate pending requests for the same patient-doctor pair
	var existingPendingCount int64
	config.DB.Model(&models.Appointment{}).
		Where("patient_id = ? AND doctor_id = ? AND status = ?", patient.ID, doctor.ID, "Pending").
		Count(&existingPendingCount)
	if existingPendingCount > 0 {
		c.JSON(http.StatusConflict, gin.H{"error": "You already have a pending appointment request with this doctor"})
		return
	}

	if !isDoctorSlotAvailable(doctor.ID, req.Date, req.Time) {
		c.JSON(http.StatusConflict, gin.H{"error": "That doctor is already booked at this time. Please choose another slot."})
		return
	}

	// 3. Create Appointment record
	appointment := models.Appointment{
		PatientID:   patient.ID,
		DoctorID:    doctor.ID,
		Date:        req.Date,
		Time:        req.Time,
		Description: req.Description,
		Status:      "Pending",
		CreatedAt:   time.Now(),
	}

	tx := config.DB.Begin()

	if err := tx.Create(&appointment).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to request appointment"})
		return
	}

	// 4. Create Notification for the Doctor
	notif := models.Notification{
		UserID:    doctor.UserID,
		Title:     "New Appointment Request",
		Message:   fmt.Sprintf("Patient %s has requested an appointment on %s at %s.", patient.User.Name, req.Date, req.Time),
		IsRead:    false,
		CreatedAt: time.Now(),
	}

	if err := tx.Create(&notif).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create doctor notification"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit appointment transaction"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "Appointment requested successfully", "appointment": appointment})
}

// GetPatientAppointments lists all appointments for the calling patient.
func GetPatientAppointments(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	var appointments []models.Appointment
	// Preload Doctor and Doctor.User (the doctor user details)
	if err := config.DB.Preload("Doctor.User").Where("patient_id = ?", patient.ID).Order("created_at desc").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load appointments"})
		return
	}
	for i := range appointments {
		var reviewCount int64
		config.DB.Model(&models.Review{}).Where("appointment_id = ?", appointments[i].ID).Count(&reviewCount)
		appointments[i].HasReview = reviewCount > 0
	}

	c.JSON(http.StatusOK, appointments)
}

// GetDoctorAppointments lists appointments scheduled for the calling doctor.
func GetDoctorAppointments(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var doctor models.Doctor
	if err := config.DB.Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	var appointments []models.Appointment
	// Preload Patient and Patient.User (the patient user details)
	if err := config.DB.Preload("Patient.User").Where("doctor_id = ?", doctor.ID).Order("created_at desc").Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to load appointments queue"})
		return
	}

	c.JSON(http.StatusOK, appointments)
}

// UpdateAppointmentStatusRequest defines input payload for status modification.
type UpdateAppointmentStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=Approved Declined Completed"`
}

// UpdateAppointmentStatus allows doctors to update appointment status.
func UpdateAppointmentStatus(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Get Doctor details
	var doctor models.Doctor
	if err := config.DB.Preload("User").Where("user_id = ?", userID).First(&doctor).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor profile not found"})
		return
	}

	apptIDParam := c.Param("id")
	apptID, err := strconv.ParseUint(apptIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid appointment ID"})
		return
	}

	var req UpdateAppointmentStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Fetch appointment
	var appointment models.Appointment
	if err := config.DB.Preload("Patient.User").First(&appointment, apptID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appointment not found"})
		return
	}

	// Verify doctor ownership of this booking
	if appointment.DoctorID != doctor.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have permission to manage this booking"})
		return
	}

	if appointment.Status == "Completed" || appointment.Status == "Declined" {
		c.JSON(http.StatusConflict, gin.H{"error": "This appointment is already closed"})
		return
	}
	if req.Status == "Completed" && appointment.Status != "Approved" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only approved appointments can be marked completed"})
		return
	}
	if (req.Status == "Approved" || req.Status == "Declined") && appointment.Status != "Pending" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Only pending appointments can be approved or declined"})
		return
	}

	tx := config.DB.Begin()

	// Update status
	appointment.Status = req.Status
	if err := tx.Save(&appointment).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update appointment status"})
		return
	}

	var acceptedCount int64
	if err := tx.Model(&models.Appointment{}).
		Where("doctor_id = ? AND status IN ?", doctor.ID, completedAppointmentStatuses).
		Count(&acceptedCount).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor statistics"})
		return
	}
	if err := tx.Model(&doctor).Update("patients_count", int(acceptedCount)).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor statistics"})
		return
	}

	if req.Status == "Completed" {
		if err := tx.Model(&models.Patient{}).Where("id = ?", appointment.PatientID).Update("nurse_id", nil).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to release allocated nurse"})
			return
		}
	}

	// Create Notification for the Patient
	notif := models.Notification{
		UserID:    appointment.Patient.UserID,
		Title:     fmt.Sprintf("Appointment %s", req.Status),
		Message:   fmt.Sprintf("Your appointment request with %s on %s at %s has been %s.", doctor.User.Name, appointment.Date, appointment.Time, req.Status),
		IsRead:    false,
		CreatedAt: time.Now(),
	}

	if err := tx.Create(&notif).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to notify patient"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit status change"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Appointment status updated successfully", "appointment": appointment})
}

// GetAppointmentAvailability returns free hourly slots for a doctor on a valid date.
func GetAppointmentAvailability(c *gin.Context) {
	doctorIDParam := c.Query("doctor_id")
	dateValue := c.Query("date")

	doctorID, err := strconv.ParseUint(doctorIDParam, 10, 32)
	if err != nil || doctorID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Valid doctor_id is required"})
		return
	}

	if dateValue == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "date is required"})
		return
	}

	var doctor models.Doctor
	if err := config.DB.First(&doctor, uint(doctorID)).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	slots, err := availableSlotsForDoctor(uint(doctorID), dateValue)
	if err != nil {
		respondValidationError(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"doctor_id":       uint(doctorID),
		"date":            dateValue,
		"available_slots": slots,
	})
}
