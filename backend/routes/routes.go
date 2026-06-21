package routes

import (
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/controllers"
	"github.com/yourusername/medicare-pro-backend/middleware"
)

// SetupRouter initializes Gin, configures CORS, and wires up routes with middleware guards.
func SetupRouter() *gin.Engine {
	r := gin.Default()

	// Configure CORS for Vite React client
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:5173", "http://127.0.0.1:5173"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Static serving of uploaded files (Medical Documents)
	r.Static("/uploads", "./uploads")

	// Global API group
	api := r.Group("/api")
	{
		// ──────────────────────────────────────────
		// A. AUTHENTICATION MATRIX (Public / Auth)
		// ──────────────────────────────────────────
		auth := api.Group("/auth")
		{
			auth.POST("/register", controllers.Register)
			auth.POST("/login", controllers.Login)
			auth.POST("/forgot-password", controllers.ForgotPassword)
			auth.POST("/verify-otp", controllers.VerifyOTP)
			auth.POST("/reset-password", controllers.ResetPassword)

			// Logout is authenticated
			auth.POST("/logout", middleware.AuthMiddleware(), controllers.Logout)
		}

		// ──────────────────────────────────────────
		// B. ADMINISTRATIVE LAYER (Admin Only)
		// ──────────────────────────────────────────
		admin := api.Group("/admin")
		admin.Use(middleware.AuthMiddleware(), middleware.RoleGuard("admin"))
		{
			admin.GET("/stats", controllers.GetStats)
			admin.POST("/users", controllers.ProvisionUser)
			admin.GET("/users", controllers.ListUsers)
			admin.DELETE("/users/:id", controllers.DeleteUser)
			admin.GET("/appointments", controllers.ListAppointments)
		}

		// ──────────────────────────────────────────
		// C. PATIENT ACTIONS & DOCS & APPOINTMENTS (Patient Only)
		// ──────────────────────────────────────────
		patients := api.Group("/patients")
		patients.Use(middleware.AuthMiddleware(), middleware.RoleGuard("patient"))
		{
			patients.GET("/profile", controllers.GetPatientProfile)
			patients.PUT("/profile", controllers.UpdatePatientProfile)
			patients.PATCH("/location", controllers.UpdatePatientLocation)
		}

		// Appointments (Multiple roles/guards)
		appointments := api.Group("/appointments")
		appointments.Use(middleware.AuthMiddleware())
		{
			// Patient bookings
			appointments.POST("", middleware.RoleGuard("patient"), controllers.CreateAppointment)
			appointments.GET("/patient", middleware.RoleGuard("patient"), controllers.GetPatientAppointments)
			appointments.GET("/availability", middleware.RoleGuard("patient"), controllers.GetAppointmentAvailability)

			// Doctor management
			appointments.GET("/doctor", middleware.RoleGuard("doctor"), controllers.GetDoctorAppointments)
			appointments.PATCH("/:id/status", middleware.RoleGuard("doctor"), controllers.UpdateAppointmentStatus)
		}

		// Medical Documents Vault
		documents := api.Group("/documents")
		documents.Use(middleware.AuthMiddleware())
		{
			// Patient actions
			documents.POST("/upload", middleware.RoleGuard("patient"), controllers.UploadDocument)
			documents.GET("", middleware.RoleGuard("patient"), controllers.GetPatientDocuments)
			documents.DELETE("/:id", middleware.RoleGuard("patient"), controllers.DeleteDocument)

			// Doctor inspection
			documents.GET("/patient/:patient_id", middleware.RoleGuard("doctor"), controllers.DoctorGetPatientDocuments)
		}

		// ──────────────────────────────────────────
		// D. DOCTOR CLINICAL LABELS & NURSES (Doctor Only)
		// ──────────────────────────────────────────
		doctors := api.Group("/doctors")
		doctors.Use(middleware.AuthMiddleware())
		{
			doctors.GET("/profile", middleware.RoleGuard("doctor"), controllers.GetDoctorProfile)
			doctors.PUT("/profile", middleware.RoleGuard("doctor"), controllers.UpdateDoctorProfile)
			doctors.GET("/dashboard-stats", middleware.RoleGuard("doctor"), controllers.GetDoctorDashboardStats)

			// Patient review for doctor
			doctors.POST("/:id/reviews", middleware.RoleGuard("patient"), controllers.AddDoctorReview)
		}

		nurses := api.Group("/nurses")
		nurses.Use(middleware.AuthMiddleware(), middleware.RoleGuard("doctor"))
		{
			nurses.POST("", controllers.AddNurse)
			nurses.GET("", controllers.GetNurses)
			nurses.PUT("/:id", controllers.UpdateNurse)
			nurses.DELETE("/:id", controllers.DeleteNurse)
		}

		// Allocate nurse route (restricted to doctor)
		api.PATCH("/patients/:id/allocate-nurse", middleware.AuthMiddleware(), middleware.RoleGuard("doctor"), controllers.AllocateNurse)

		// ──────────────────────────────────────────
		// E. UTILITY, NOTIFICATIONS & EXPLORATION
		// ──────────────────────────────────────────
		api.GET("/specializations", controllers.GetSpecializations)
		api.GET("/doctors/search", controllers.SearchDoctors)

		notifications := api.Group("/notifications")
		notifications.Use(middleware.AuthMiddleware())
		{
			notifications.GET("", controllers.GetNotifications)
			notifications.PATCH("/:id/read", controllers.MarkNotificationRead)
		}
	}

	return r
}
