package controllers

import (
	"context"
	"fmt"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
	"github.com/yourusername/medicare-pro-backend/utils"
)

// AdminStats represents global system metrics for the dashboard.
type AdminStats struct {
	TotalDoctors   int64 `json:"total_doctors"`
	TotalPatients  int64 `json:"total_patients"`
	ApprovedAppts  int64 `json:"approved_appointments"`
	PendingAppts   int64 `json:"pending_appointments"`
	OnDutyNurses   int64 `json:"on_duty_nurses"`
	TotalDocuments int64 `json:"total_documents"`
}

// GetStats returns aggregated metrics for the administration dashboard.
func GetStats(c *gin.Context) {
	var stats AdminStats

	// Count Doctors
	config.DB.Model(&models.Doctor{}).Count(&stats.TotalDoctors)

	// Count Patients
	config.DB.Model(&models.Patient{}).Count(&stats.TotalPatients)

	// Count Approved Appointments
	config.DB.Model(&models.Appointment{}).Where("status = ?", "Approved").Count(&stats.ApprovedAppts)

	// Count Pending Appointments
	config.DB.Model(&models.Appointment{}).Where("status = ?", "Pending").Count(&stats.PendingAppts)

	// Count On Duty Nurses
	config.DB.Model(&models.Nurse{}).Where("status = ?", "On Duty").Count(&stats.OnDutyNurses)

	// Count Total Medical Documents
	config.DB.Model(&models.MedicalDocument{}).Count(&stats.TotalDocuments)

	c.JSON(http.StatusOK, stats)
}

// CreateUserRequest defines the schema for administrative user provisioning.
type CreateUserRequest struct {
	Name           string `json:"name" binding:"required"`
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required,min=6"`
	Role           string `json:"role" binding:"required,oneof=admin doctor patient"`
	Specialization string `json:"specialization"`
	Experience     string `json:"experience"`
	ClinicAddress  string `json:"clinic_address"`
	HomeAddress    string `json:"home_address"`
	City           string `json:"city"`
	State          string `json:"state"`
	PostalCode     string `json:"postal_code"`
	Age            int    `json:"age"`
	Phone          string `json:"phone"`
}

// ProvisionUser allows admins to manually create accounts for any role.
func ProvisionUser(c *gin.Context) {
	var req CreateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	tx := config.DB.Begin()

	// 1. Check if email already exists
	var existingUser models.User
	if err := tx.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		tx.Rollback()
		c.JSON(http.StatusConflict, gin.H{"error": "Email is already registered"})
		return
	}

	// 2. Hash password
	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
		return
	}

	// 3. Create global User record
	user := models.User{
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: hashedPassword,
		Role:         req.Role,
	}

	if err := tx.Create(&user).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user account"})
		return
	}

	// 4. Create role-specific models
	if req.Role == "doctor" {
		if req.Specialization == "" || req.Experience == "" || req.ClinicAddress == "" || req.City == "" || req.State == "" || req.PostalCode == "" {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required doctor clinic or specialty fields"})
			return
		}
		doctor := models.Doctor{
			UserID:         user.ID,
			Specialization: req.Specialization,
			Experience:     req.Experience,
			ClinicAddress:  req.ClinicAddress,
			City:           req.City,
			State:          req.State,
			PostalCode:     req.PostalCode,
			Rating:         1.0,
		}
		if err := tx.Create(&doctor).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create doctor details"})
			return
		}
	} else if req.Role == "patient" {
		if req.Phone == "" || req.HomeAddress == "" || req.City == "" || req.State == "" || req.PostalCode == "" || req.Age <= 0 {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required patient personal or address fields"})
			return
		}
		patient := models.Patient{
			UserID:      user.ID,
			Age:         req.Age,
			Phone:       req.Phone,
			HomeAddress: req.HomeAddress,
			City:        req.City,
			State:       req.State,
			PostalCode:  req.PostalCode,
			JoinedAt:    time.Now(),
		}
		if err := tx.Create(&patient).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create patient details"})
			return
		}
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to commit transaction"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"message": "User provisioned successfully", "user_id": user.ID})
}

// ListUsers returns a searchable, filterable, and paginated user list.
func ListUsers(c *gin.Context) {
	// Parse query parameters
	search := c.Query("search")
	role := c.Query("role")

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	if page < 1 {
		page = 1
	}
	if limit < 1 {
		limit = 100
	}
	offset := (page - 1) * limit

	var users []models.User
	var total int64

	query := config.DB.Model(&models.User{}).Preload("Doctor").Preload("Patient")

	if role != "" {
		query = query.Where("role = ?", role)
	}

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("name ILIKE ? OR email ILIKE ?", searchPattern, searchPattern)
	}

	// Get total count
	query.Count(&total)

	// Fetch page
	if err := query.Order("id desc").Offset(offset).Limit(limit).Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to query users"})
		return
	}

	for i := range users {
		if users[i].Doctor != nil {
			setDoctorCompletedAppointmentCount(users[i].Doctor)
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"users": users,
		"total": total,
		"page":  page,
		"limit": limit,
	})
}

// DeleteUser purges user account and flushes sessions.
func DeleteUser(c *gin.Context) {
	idParam := c.Param("id")
	userID, err := strconv.ParseUint(idParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid user ID"})
		return
	}

	// Check if user exists
	var user models.User
	if err := config.DB.First(&user, userID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "User not found"})
		return
	}

	// Prevent admin from deleting themselves
	callerID, exists := c.Get("user_id")
	if exists && callerID.(uint) == uint(userID) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Admins cannot delete their own accounts"})
		return
	}

	// Delete user (cascade settings will purge Doctor, Patient, Nurse etc. in Postgres)
	if err := config.DB.Delete(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete user"})
		return
	}

	// Purge active sessions in Redis
	ctx := context.Background()
	pattern := fmt.Sprintf("session:%d:*", userID)
	var cursor uint64
	for {
		keys, nextCursor, err := config.RedisClient.Scan(ctx, cursor, pattern, 10).Result()
		if err == nil && len(keys) > 0 {
			config.RedisClient.Del(ctx, keys...)
		}
		cursor = nextCursor
		if cursor == 0 {
			break
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "User and associated resources deleted successfully"})
}

// ListAppointments returns all recent appointments for the admin dashboard.
func ListAppointments(c *gin.Context) {
	var appointments []models.Appointment
	if err := config.DB.Preload("Patient.User").Preload("Doctor.User").Order("id desc").Limit(50).Find(&appointments).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch appointments"})
		return
	}
	c.JSON(http.StatusOK, appointments)
}
