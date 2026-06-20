package controllers

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
	"github.com/yourusername/medicare-pro-backend/utils"
)

// RegisterRequest defines the input payload for user registration.
type RegisterRequest struct {
	Name           string `json:"name" binding:"required"`
	Email          string `json:"email" binding:"required,email"`
	Password       string `json:"password" binding:"required,min=6"`
	Role           string `json:"role" binding:"required,oneof=doctor patient"`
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

// Register handles public registration for doctors and patients.
func Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// 1. Double check role (public admin registration is forbidden)
	if req.Role != "doctor" && req.Role != "patient" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Registration is only allowed for patients and doctors"})
		return
	}

	tx := config.DB.Begin()

	// 2. Check if email already exists
	var existingUser models.User
	if err := tx.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		tx.Rollback()
		c.JSON(http.StatusConflict, gin.H{"error": "Email is already registered"})
		return
	}

	// 3. Hash the password
	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to secure password"})
		return
	}

	// 4. Create User profile
	user := models.User{
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: hashedPassword,
		Role:         req.Role,
	}

	if err := tx.Create(&user).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user"})
		return
	}

	// 5. Create role-specific details
	if req.Role == "doctor" {
		if req.Specialization == "" || req.Experience == "" || req.ClinicAddress == "" || req.City == "" || req.State == "" || req.PostalCode == "" {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required specialization or clinic details for doctor"})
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
			PatientsCount:  0,
		}
		if err := tx.Create(&doctor).Error; err != nil {
			tx.Rollback()
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create doctor details"})
			return
		}
	} else if req.Role == "patient" {
		if req.Phone == "" || req.HomeAddress == "" || req.City == "" || req.State == "" || req.PostalCode == "" || req.Age <= 0 {
			tx.Rollback()
			c.JSON(http.StatusBadRequest, gin.H{"error": "Missing required details for patient (age, phone, home address, city, state, postal code)"})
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

	c.JSON(http.StatusCreated, gin.H{"message": "Registration successful", "user_id": user.ID})
}

// LoginRequest defines the payload for user login.
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
	Role     string `json:"role" binding:"required"`
}

// Login authenticates credentials, issues JWT token and starts Redis session.
func Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	if user.Role != req.Role {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	if !utils.CheckPassword(user.PasswordHash, req.Password) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid email or password"})
		return
	}

	// Generate JWT and session identifier (jti)
	token, jti, err := utils.GenerateToken(user.ID, user.Role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate access token"})
		return
	}

	// Save session in Redis as "active" for 24h
	redisKey := fmt.Sprintf("session:%d:%s", user.ID, jti)
	ctx := context.Background()
	err = config.RedisClient.Set(ctx, redisKey, "active", 24*time.Hour).Err()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to initialize user session"})
		return
	}

	// Fetch additional role specific information
	var doctorID uint
	var patientID uint
	if user.Role == "doctor" {
		var doc models.Doctor
		if err := config.DB.Where("user_id = ?", user.ID).First(&doc).Error; err == nil {
			doctorID = doc.ID
		}
	} else if user.Role == "patient" {
		var pat models.Patient
		if err := config.DB.Where("user_id = ?", user.ID).First(&pat).Error; err == nil {
			patientID = pat.ID
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"token": token,
		"user": gin.H{
			"id":                user.ID,
			"name":              user.Name,
			"email":             user.Email,
			"role":              user.Role,
			"profile_image_url": user.ProfileImageURL,
			"doctor_id":         doctorID,
			"patient_id":        patientID,
		},
	})
}

// Logout terminates the current session by deleting the Redis session key.
func Logout(c *gin.Context) {
	userID, _ := c.Get("user_id")
	jti, _ := c.Get("jti")

	redisKey := fmt.Sprintf("session:%v:%s", userID, jti)
	ctx := context.Background()
	if err := config.RedisClient.Del(ctx, redisKey).Err(); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to invalidate user session"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Logged out successfully"})
}

// ForgotPasswordRequest defines the payload for password reset OTP requests.
type ForgotPasswordRequest struct {
	Email string `json:"email" binding:"required,email"`
}

// ForgotPassword generates reset OTP, stores it in Postgres, and emails the user.
func ForgotPassword(c *gin.Context) {
	var req ForgotPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		// Prevent user enumeration by returning 200 OK anyway, but don't send email
		c.JSON(http.StatusOK, gin.H{"message": "If the email exists, an OTP has been sent"})
		return
	}

	// Generate 6 digit OTP
	otp, err := utils.GenerateOTP()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to generate verification code"})
		return
	}

	expiration := time.Now().Add(10 * time.Minute)
	user.ResetOTP = &otp
	user.OTPExpiration = &expiration

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save verification details"})
		return
	}

	// Send OTP email
	if err := utils.SendOTPEmail(user.Email, otp); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to dispatch verification email"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Verification OTP has been sent to your email"})
}

// VerifyOTPRequest defines payload for OTP validation.
type VerifyOTPRequest struct {
	Email string `json:"email" binding:"required,email"`
	OTP   string `json:"otp" binding:"required,len=6"`
}

// VerifyOTP checks if a password reset OTP is correct and unexpired.
func VerifyOTP(c *gin.Context) {
	var req VerifyOTPRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Verification failed"})
		return
	}

	if user.ResetOTP == nil || *user.ResetOTP != req.OTP {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid verification code"})
		return
	}

	if user.OTPExpiration == nil || time.Now().After(*user.OTPExpiration) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Verification code has expired"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Verification successful"})
}

// ResetPasswordRequest defines details needed to reset password using OTP.
type ResetPasswordRequest struct {
	Email    string `json:"email" binding:"required,email"`
	OTP      string `json:"otp" binding:"required,len=6"`
	Password string `json:"password" binding:"required,min=6"`
}

// ResetPassword saves new password, clears OTP fields, and flushes all user sessions.
func ResetPassword(c *gin.Context) {
	var req ResetPasswordRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	var user models.User
	if err := config.DB.Where("email = ?", req.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Password reset failed"})
		return
	}

	if user.ResetOTP == nil || *user.ResetOTP != req.OTP {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Invalid verification code"})
		return
	}

	if user.OTPExpiration == nil || time.Now().After(*user.OTPExpiration) {
		c.JSON(http.StatusUnauthorized, gin.H{"error": "Verification code has expired"})
		return
	}

	hashedPassword, err := utils.HashPassword(req.Password)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to secure password"})
		return
	}

	// Clear OTP fields & update password
	user.PasswordHash = hashedPassword
	user.ResetOTP = nil
	user.OTPExpiration = nil

	if err := config.DB.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update password"})
		return
	}

	// Global session flush from Redis for user_id
	ctx := context.Background()
	pattern := fmt.Sprintf("session:%d:*", user.ID)

	// Scan and delete keys matching session:user_id:*
	var cursor uint64
	for {
		keys, nextCursor, err := config.RedisClient.Scan(ctx, cursor, pattern, 10).Result()
		if err != nil {
			break
		}
		if len(keys) > 0 {
			config.RedisClient.Del(ctx, keys...)
		}
		cursor = nextCursor
		if cursor == 0 {
			break
		}
	}

	c.JSON(http.StatusOK, gin.H{"message": "Password has been reset successfully. Please log in again."})
}
