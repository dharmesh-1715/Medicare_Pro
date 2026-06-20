package models

import (
	"time"
)

// User handles primary authentication, global profiles, and OTP password reset sequences.
type User struct {
	ID              uint   `gorm:"primaryKey;autoIncrement" json:"id"`
	Name            string `gorm:"size:100;not null" json:"name"`
	Email           string `gorm:"size:100;unique;not null;index" json:"email"`
	PasswordHash    string `gorm:"size:255;not null" json:"-"`
	Role            string `gorm:"size:20;not null" json:"role"`
	ProfileImageURL string `gorm:"size:512;default:'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde'" json:"profile_image_url"`

	// Integrated for email OTP verification (initially NULL)
	ResetOTP      *string    `gorm:"size:6" json:"-"`
	OTPExpiration *time.Time `json:"-"`

	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Relations
	Doctor  *Doctor  `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE;" json:"doctor_details,omitempty"`
	Patient *Patient `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE;" json:"patient_details,omitempty"`
}
