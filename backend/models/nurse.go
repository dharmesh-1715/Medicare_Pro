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
	Department string    `gorm:"size:100;not null;index" json:"department"`
	Status     string    `gorm:"size:20;default:'On Duty'" json:"status"`
	JoinedAt   time.Time `gorm:"default:CURRENT_TIMESTAMP" json:"joined_at"`
}
