package controllers

import (
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/models"
)

// GetNotifications returns all notifications for the calling user.
func GetNotifications(c *gin.Context) {
	userID, _ := c.Get("user_id")

	var notifications []models.Notification
	if err := config.DB.Where("user_id = ?", userID).Order("is_read asc, created_at desc").Find(&notifications).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch notification feed"})
		return
	}

	c.JSON(http.StatusOK, notifications)
}

// MarkNotificationRead updates the is_read status flag to true.
func MarkNotificationRead(c *gin.Context) {
	userID, _ := c.Get("user_id")

	notifIDParam := c.Param("id")
	notifID, err := strconv.ParseUint(notifIDParam, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid notification ID"})
		return
	}

	var notification models.Notification
	if err := config.DB.First(&notification, notifID).Error; err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Notification not found"})
		return
	}

	// Verify notification belongs to the calling user
	if notification.UserID != userID.(uint) {
		c.JSON(http.StatusForbidden, gin.H{"error": "You do not have access to this notification"})
		return
	}

	notification.IsRead = true
	if err := config.DB.Save(&notification).Error; err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to mark notification as read"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Notification marked as read", "notification": notification})
}
