package controllers

import (
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

var appointmentSlots = []string{
	"9:00 AM",
	"10:00 AM",
	"11:00 AM",
	"12:00 PM",
	"1:00 PM",
	"2:00 PM",
	"3:00 PM",
	"4:00 PM",
	"5:00 PM",
	"6:00 PM",
	"7:00 PM",
	"8:00 PM",
	"9:00 PM",
}

var activeAppointmentStatuses = []string{"Pending", "Approved"}
var completedAppointmentStatuses = []string{"Completed"}

func isValidAppointmentSlot(slot string) bool {
	for _, allowed := range appointmentSlots {
		if slot == allowed {
			return true
		}
	}
	return false
}

func validateAppointmentDate(dateValue string) (time.Time, error) {
	parsed, err := time.Parse("2006-01-02", dateValue)
	if err != nil {
		return time.Time{}, fmt.Errorf("date must be a real calendar date in YYYY-MM-DD format")
	}

	today := time.Now().In(time.Local).Truncate(24 * time.Hour)
	if parsed.Before(today) {
		return time.Time{}, fmt.Errorf("appointment date cannot be in the past")
	}

	return parsed, nil
}

func availableSlotsForDoctor(doctorID uint, dateValue string) ([]string, error) {
	if _, err := validateAppointmentDate(dateValue); err != nil {
		return nil, err
	}

	var appointments []models.Appointment
	if err := config.DB.Where(
		"doctor_id = ? AND date = ? AND status IN ?",
		doctorID,
		dateValue,
		activeAppointmentStatuses,
	).Find(&appointments).Error; err != nil {
		return nil, err
	}

	occupied := map[string]bool{}
	for _, appointment := range appointments {
		occupied[appointment.Time] = true
	}

	available := make([]string, 0, len(appointmentSlots))
	for _, slot := range appointmentSlots {
		if !occupied[slot] {
			available = append(available, slot)
		}
	}

	return available, nil
}

func isDoctorSlotAvailable(doctorID uint, dateValue string, slot string) bool {
	var count int64
	config.DB.Model(&models.Appointment{}).
		Where("doctor_id = ? AND date = ? AND time = ? AND status IN ?", doctorID, dateValue, slot, activeAppointmentStatuses).
		Count(&count)
	return count == 0
}

func setDoctorCompletedAppointmentCount(doctor *models.Doctor) {
	var count int64
	config.DB.Model(&models.Appointment{}).
		Where("doctor_id = ? AND status IN ?", doctor.ID, completedAppointmentStatuses).
		Count(&count)
	doctor.PatientsCount = int(count)
}

func createNotification(userID uint, title string, message string) error {
	notification := models.Notification{
		UserID:    userID,
		Title:     title,
		Message:   message,
		IsRead:    false,
		CreatedAt: time.Now(),
	}
	return config.DB.Create(&notification).Error
}

func respondValidationError(c *gin.Context, err error) {
	c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
}
