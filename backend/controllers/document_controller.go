package controllers

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
	"github.com/yourusername/medicare-pro-backend/utils"
)

// UploadDocument intercepts binary multipart forms, saves files, and stores database URL.
func UploadDocument(c *gin.Context) {
	userID, _ := c.Get("user_id")

	// 1. Resolve Patient profile
	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	// 2. Read multi-part form file
	fileHeader, err := c.FormFile("file")
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "File binary is required in multi-part form"})
		return
	}

	// 3. Save physical file asset
	fileURL, err := utils.SaveUploadedFile(fileHeader)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to save file upload"})
		return
	}

	// 4. Log text metadata under patient profile
	doc := models.MedicalDocument{
		PatientID:  patient.ID,
		FileName:   fileHeader.Filename,
		FileURL:    fileURL,
		UploadedAt: time.Now(),
	}

	if err := config.DB.Create(&doc).Error; err != nil {
		// Clean up the physical file if database write fails
		utils.DeleteFile(fileURL)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to log document metadata"})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message":  "Document uploaded successfully",
		"document": doc,
	})
}

// GetPatientDocuments retrieves historic record charts for the patient.
func GetPatientDocuments(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	var documents []models.MedicalDocument
	if err := config.DB.Where("patient_id = ?", patient.ID).Order("uploaded_at desc").Find(&documents).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to query medical vault"})
		return
	}

	c.JSON(http.StatusOK, documents)
}

// DeleteDocument removes the GORM record and purges the file from storage.
func DeleteDocument(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var patient models.Patient
	if err := config.DB.Where("user_id = ?", userID).First(&patient).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient profile not found"})
		return
	}

	docIDParam := c.Param("id")
	docID, err := strconv.ParseUint(docIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid document ID"})
		return
	}

	// Find the document
	var doc models.MedicalDocument
	if err := config.DB.First(&doc, docID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Document not found"})
		return
	}

	// Verify owner owns this document
	if doc.PatientID != patient.ID {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have permission to delete this file"})
		return
	}

	tx := config.DB.Begin()

	// Delete from database
	if err := tx.Delete(&doc).Error; err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete database record"})
		return
	}

	// Delete underlying physical file
	if err := utils.DeleteFile(doc.FileURL); err != nil {
		tx.Rollback()
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete file from platform storage"})
		return
	}

	if err := tx.Commit().Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to complete deletion"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Document deleted successfully"})
}

// DoctorGetPatientDocuments allows doctors to inspect documents of a specific patient.
func DoctorGetPatientDocuments(c *gin.Context) {
	patientIDParam := c.Param("patient_id")
	patientID, err := strconv.ParseUint(patientIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid patient ID"})
		return
	}

	// Check if Patient exists
	var patient models.Patient
	if err := config.DB.First(&patient, patientID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Patient not found"})
		return
	}

	var documents []models.MedicalDocument
	if err := config.DB.Where("patient_id = ?", patient.ID).Order("uploaded_at desc").Find(&documents).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch patient document vault"})
		return
	}

	c.JSON(http.StatusOK, documents)
}
