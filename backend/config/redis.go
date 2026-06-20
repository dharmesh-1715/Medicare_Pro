package config

import (
	"context"
	"fmt"
	"log"

	"github.com/redis/go-redis/v9"
)

// RedisClient is the global Redis client instance.
var RedisClient *redis.Client

// ConnectRedis initializes the Redis client connection.
func ConnectRedis() {
	RedisClient = redis.NewClient(&redis.Options{
		Addr:     fmt.Sprintf("%s:%s", Cfg.RedisHost, Cfg.RedisPort),
		Password: Cfg.RedisPassword,
		DB:       Cfg.RedisDB,
	})

	ctx := context.Background()
	_, err := RedisClient.Ping(ctx).Result()
	if err != nil {
		log.Fatalf("Failed to connect to Redis: %v", err)
	}

	log.Println("✅ Redis connected successfully")
}
