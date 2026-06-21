package models

import (
	"time"
)

// Appointment serves as the relational scheduling link bridging Patients and Doctors.
type Appointment struct {
	ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	PatientID   uint      `gorm:"not null;index" json:"patient_id"`
	Patient     Patient   `gorm:"constraint:OnDelete:CASCADE;" json:"patient_details"`
	DoctorID    uint      `gorm:"not null;index" json:"doctor_id"`
	Doctor      Doctor    `gorm:"constraint:OnDelete:CASCADE;" json:"doctor_details"`
	Date        string    `gorm:"size:50;not null" json:"date"`
	Time        string    `gorm:"size:50;not null" json:"time"`
	Description string    `gorm:"type:text" json:"description"`
	Status      string    `gorm:"size:20;default:'Pending';index" json:"status"`
	CreatedAt   time.Time `json:"created_at"`
	HasReview   bool      `gorm:"-" json:"has_review"`
}
