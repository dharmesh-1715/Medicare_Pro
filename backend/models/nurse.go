package models

import (
	"time"
)

// Nurse records clinical staff managed directly by their owning Doctor.
type Nurse struct {
	ID         uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	DoctorID   uint      `gorm:"not null;index" json:"doctor_id"`
	Doctor     Doctor    `gorm:"constraint:OnDelete:CASCADE;" json:"-"`
	Name       string    `gorm:"size:100;not null" json:"name"`
	Email      string    `gorm:"size:100;unique;not null" json:"email"`
	Phone      string    `gorm:"size:20" json:"phone"`
	Department string    `gorm:"size:100;not null;index" json:"department"`
	Shift      string    `gorm:"size:50;default:'Morning (7am-3pm)'" json:"shift"`
	Status     string    `gorm:"size:20;default:'On Duty'" json:"status"`
	JoinedAt   time.Time `gorm:"default:CURRENT_TIMESTAMP" json:"joined_at"`

	AssignedPatientID   *uint  `gorm:"-" json:"assigned_patient_id,omitempty"`
	AssignedPatientName string `gorm:"-" json:"assigned_patient_name,omitempty"`
}
