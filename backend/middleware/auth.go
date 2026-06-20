package middleware

import (
	"context"
	"fmt"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/yourusername/medicare-pro-backend/config"
	"github.com/yourusername/medicare-pro-backend/utils"
)

// AuthMiddleware validates JWT tokens and checks active sessions in Redis.
// Extracts user_id, role, and jti into the Gin context for downstream handlers.
func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		// 1. Extract Authorization header
		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Authorization header is required",
			})
			return
		}

		// 2. Parse Bearer token
		tokenString := strings.TrimPrefix(authHeader, "Bearer ")
		if tokenString == authHeader {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid authorization format. Use: Bearer <token>",
			})
			return
		}

		// 3. Validate and parse JWT claims
		claims, err := utils.ParseToken(tokenString)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid or expired token",
			})
			return
		}

		// 4. Extract claim values
		userIDFloat, ok := claims["user_id"].(float64)
		if !ok {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid token: missing user_id claim",
			})
			return
		}
		userID := uint(userIDFloat)

		role, ok := claims["role"].(string)
		if !ok {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid token: missing role claim",
			})
			return
		}

		jti, ok := claims["jti"].(string)
		if !ok {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Invalid token: missing jti claim",
			})
			return
		}

		// 5. Verify session is active in Redis
		redisKey := fmt.Sprintf("session:%d:%s", userID, jti)
		ctx := context.Background()
		sessionStatus, err := config.RedisClient.Get(ctx, redisKey).Result()
		if err != nil || sessionStatus != "active" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{
				"error": "Session expired or revoked. Please log in again.",
			})
			return
		}

		// 6. Set context values for downstream handlers
		c.Set("user_id", userID)
		c.Set("role", role)
		c.Set("jti", jti)

		c.Next()
	}
}
