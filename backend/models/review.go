package models

import (
	"time"
)

// Review stores patient ratings and comments for doctors.
type Review struct {
	ID            uint        `gorm:"primaryKey;autoIncrement" json:"id"`
	DoctorID      uint        `gorm:"not null;index" json:"doctor_id"`
	Doctor        Doctor      `gorm:"constraint:OnDelete:CASCADE;" json:"-"`
	PatientID     uint        `gorm:"not null;index" json:"patient_id"`
	Patient       Patient     `gorm:"constraint:OnDelete:CASCADE;" json:"-"`
	AppointmentID *uint       `gorm:"uniqueIndex" json:"appointment_id,omitempty"`
	Appointment   Appointment `gorm:"constraint:OnDelete:SET NULL;" json:"-"`
	Rating        float64     `gorm:"type:numeric(3,2);not null" json:"rating"`
	Comment       string      `gorm:"type:text" json:"comment"`
	CreatedAt     time.Time   `json:"created_at"`
}
