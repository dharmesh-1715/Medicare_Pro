package models

// Doctor extends the User table with specialization, ratings, and clinic location.
type Doctor struct {
	ID             uint    `gorm:"primaryKey;autoIncrement" json:"id"`
	UserID         uint    `gorm:"not null;unique;index" json:"user_id"`
	User           User    `gorm:"constraint:OnDelete:CASCADE;" json:"user_details"`
	Specialization string  `gorm:"size:100;not null;index" json:"specialization"`
	Experience     string  `gorm:"size:50;not null" json:"experience"`
	Rating         float64 `gorm:"type:numeric(3,2);default:1.0" json:"rating"`
	PatientsCount  int     `gorm:"default:0" json:"patients_count"`

	// Doctor clinic address details
	ClinicAddress string `gorm:"size:255;not null" json:"clinic_address"`
	City          string `gorm:"size:100;not null;index" json:"city"`
	State         string `gorm:"size:100;not null" json:"state"`
	PostalCode    string `gorm:"size:20;not null" json:"postal_code"`

	// Geolocation values (initially NULL until parsed/set)
	Latitude  *float64 `gorm:"type:numeric(10,7);index" json:"latitude"`
	Longitude *float64 `gorm:"type:numeric(10,7);index" json:"longitude"`
}
