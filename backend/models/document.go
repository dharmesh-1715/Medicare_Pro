package models

import (
	"time"
)

// MedicalDocument catalogs files by saving external cloud or local asset storage URLs.
type MedicalDocument struct {
	ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	PatientID  uint      `gorm:"not null;index" json:"patient_id"`
	Patient    Patient   `gorm:"constraint:OnDelete:CASCADE;" json:"-"`
	FileName   string    `gorm:"size:255;not null" json:"file_name"`
	FileURL    string    `gorm:"size:512;not null" json:"file_url"`
	UploadedAt time.Time `gorm:"default:CURRENT_TIMESTAMP" json:"uploaded_at"`
}
