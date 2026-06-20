package models

import (
	"time"
)

// Patient extends the User table with age, phone, residential addresses, and assigned Nurse keys.
type Patient struct {
	ID          uint      `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID      uint      `gorm:"not null;unique;index" json:"user_id"`
	User        User      `gorm:"constraint:OnDelete:CASCADE;" json:"user_details"`
	Age         int       `gorm:"not null" json:"age"`
	Phone       string    `gorm:"size:20;not null" json:"phone"`

	// Patient residential address
	HomeAddress string `gorm:"size:255;not null" json:"home_address"`
	City        string `gorm:"size:100;not null;index" json:"city"`
	State       string `gorm:"size:100;not null" json:"state"`
	PostalCode  string `gorm:"size:20;not null" json:"postal_code"`

	// Geolocation values (initially NULL until device reports coordinates)
	Latitude  *float64 `gorm:"type:numeric(10,7)" json:"latitude"`
	Longitude *float64 `gorm:"type:numeric(10,7)" json:"longitude"`

	// Doctor's nurse allocation link (initially NULL)
	NurseID *uint  `gorm:"index" json:"nurse_id"`
	Nurse   *Nurse `gorm:"constraint:OnDelete:SET NULL;" json:"nurse_details"`

	JoinedAt time.Time `gorm:"default:CURRENT_TIMESTAMP" json:"joined_at"`
}
