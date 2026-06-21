package controllers

import (
	"math"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// ReviewRequest defines the schema for submitting ratings.
type ReviewRequest struct {
	Rating        float64 `json:"rating" binding:"required,min=1,max=5"`
	Comment       string  `json:"comment"`
	AppointmentID *uint   `json:"appointment_id"`
}

// AddDoctorReview saves a new doctor review and recalculates their average rating.
func AddDoctorReview(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// Get Patient profile
	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	doctorIDParam := c.Param("id")
	doctorID, err := strconv.ParseUint(doctorIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid doctor ID"})
		return
	}

	// Verify Doctor exists
	var doctor models.Doctor
	if err := config.DB.First(&doctor, doctorID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Doctor not found"})
		return
	}

	var req ReviewRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var appointmentID *uint
	if req.AppointmentID != nil {
		var appointment models.Appointment
		if err := config.DB.Where(
			"id = ? AND doctor_id = ? AND patient_id = ? AND status = ?",
			*req.AppointmentID,
			doctor.ID,
			patient.ID,
			"Completed",
		).First(&appointment).Error; err != nil {
			c.JSON(http.StatusForbidden, gin.H{"error": "You can rate only your completed appointment with this doctor"})
			return
		}
		appointmentID = &appointment.ID
	} else {
		var completedCount int64
		config.DB.Model(&models.Appointment{}).
			Where("doctor_id = ? AND patient_id = ? AND status = ?", doctor.ID, patient.ID, "Completed").
			Count(&completedCount)
		if completedCount == 0 {
			c.JSON(http.StatusForbidden, gin.H{"error": "You can rate a doctor only after a completed appointment"})
			return
		}
	}

	tx := config.DB.Begin()

	var review models.Review
	reviewQuery := tx.Where("doctor_id = ? AND patient_id = ?", doctor.ID, patient.ID)
	if appointmentID != nil {
		reviewQuery = tx.Where("appointment_id = ?", *appointmentID)
	}
	if err := reviewQuery.First(&review).Error; err == nil {
		review.Rating = req.Rating
		review.Comment = req.Comment
		if appointmentID != nil {
			review.AppointmentID = appointmentID
		}
		if err := tx.Save(&review).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update review"})
			return
		}
	} else {
		review = models.Review{
			DoctorID:      doctor.ID,
			PatientID:     patient.ID,
			AppointmentID: appointmentID,
			Rating:        req.Rating,
			Comment:       req.Comment,
			CreatedAt:     time.Now(),
		}

		if err := tx.Create(&review).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to submit review"})
			return
		}
	}

	// Recalculate doctor rating
	var averageRating float64
	err = tx.Model(&models.Review{}).
		Where("doctor_id = ?", doctor.ID).
		Select("COALESCE(AVG(rating), 1.0)").
		Scan(&averageRating).Error

	if err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to recompute average rating"})
		return
	}

	// Round to two decimal places
	roundedRating := math.Round(averageRating*100) / 100

	if err := tx.Model(&doctor).Update("rating", roundedRating).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update doctor average rating"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit review"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Review submitted successfully",
		"rating":  roundedRating,
	})
}
