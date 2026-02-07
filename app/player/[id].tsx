import { View, Text, Pressable, ActivityIndicator, Dimensions } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { useState, useEffect } from "react";
import { useColors } from "@/hooks/use-colors";
import * as ScreenOrientation from "expo-screen-orientation";
import { normalizeVideoUrl } from "@/lib/google-drive-utils";

/**
 * Tela de Player de Vídeo - StreamFlix
 * Reproduz vídeos do Google Drive em tela cheia
 */
export default function PlayerScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colors = useColors();
  const [showControls, setShowControls] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  // Mock data - será substituído por dados do banco
  const video = {
    id: Number(id),
    title: "Vídeo de Exemplo",
    // URL do Google Drive embed
    // Formato: https://drive.google.com/file/d/FILE_ID/preview
    driveUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
  };

  // Normalizar URL do Google Drive para formato de streaming
  const videoUrl = normalizeVideoUrl(video.driveUrl);
  
  const player = useVideoPlayer(videoUrl, (player) => {
    player.loop = false;
    player.play();
  });

  useEffect(() => {
    // Forçar orientação landscape ao entrar
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE);

    // Restaurar orientação ao sair
    return () => {
      ScreenOrientation.unlockAsync();
    };
  }, []);

  useEffect(() => {
    // Auto-hide controls após 3 segundos
    if (showControls) {
      const timer = setTimeout(() => {
        setShowControls(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showControls]);

  useEffect(() => {
    // Monitorar quando o vídeo estiver pronto
    const checkReady = setInterval(() => {
      if (player.status === "readyToPlay") {
        setIsLoading(false);
        clearInterval(checkReady);
      }
    }, 100);

    return () => clearInterval(checkReady);
  }, [player]);

  const handleScreenPress = () => {
    setShowControls(!showControls);
  };

  const handleBack = () => {
    player.pause();
    router.back();
  };

  const handlePlayPause = () => {
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  };

  const handleSeekBackward = () => {
    player.currentTime = Math.max(0, player.currentTime - 10);
  };

  const handleSeekForward = () => {
    player.currentTime = Math.min(player.duration, player.currentTime + 10);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View className="flex-1 bg-black">
      {/* Video Player */}
      <Pressable onPress={handleScreenPress} className="flex-1">
        <VideoView
          player={player}
          style={{ width: "100%", height: "100%" }}
          nativeControls={false}
          allowsFullscreen={false}
        />
      </Pressable>

      {/* Loading Indicator */}
      {isLoading && (
        <View className="absolute inset-0 items-center justify-center bg-black/50">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-white text-sm mt-3">Carregando vídeo...</Text>
        </View>
      )}

      {/* Controls Overlay */}
      {showControls && !isLoading && (
        <View className="absolute inset-0">
          {/* Top Bar */}
          <View className="bg-gradient-to-b from-black/80 to-transparent px-4 py-6">
            <View className="flex-row items-center justify-between">
              <Pressable
                onPress={handleBack}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                })}
              >
                <View className="w-10 h-10 items-center justify-center">
                  <Text className="text-white text-2xl">←</Text>
                </View>
              </Pressable>
              <Text className="text-white text-base font-medium flex-1 ml-3">
                {video.title}
              </Text>
            </View>
          </View>

          {/* Center Controls */}
          <View className="flex-1 items-center justify-center">
            <View className="flex-row items-center gap-8">
              {/* Seek Backward */}
              <Pressable
                onPress={handleSeekBackward}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                })}
              >
                <View className="w-16 h-16 bg-black/60 rounded-full items-center justify-center">
                  <Text className="text-white text-2xl">⏪</Text>
                </View>
              </Pressable>

              {/* Play/Pause */}
              <Pressable
                onPress={handlePlayPause}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                })}
              >
                <View className="w-20 h-20 bg-primary rounded-full items-center justify-center">
                  <Text className="text-white text-3xl">
                    {player.playing ? "⏸" : "▶"}
                  </Text>
                </View>
              </Pressable>

              {/* Seek Forward */}
              <Pressable
                onPress={handleSeekForward}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.7 : 1,
                  transform: [{ scale: pressed ? 0.95 : 1 }],
                })}
              >
                <View className="w-16 h-16 bg-black/60 rounded-full items-center justify-center">
                  <Text className="text-white text-2xl">⏩</Text>
                </View>
              </Pressable>
            </View>
          </View>

          {/* Bottom Bar */}
          <View className="bg-gradient-to-t from-black/80 to-transparent px-4 py-6">
            {/* Progress Bar */}
            <View className="mb-3">
              <View className="h-1 bg-white/30 rounded-full overflow-hidden">
                <View
                  className="h-full bg-primary"
                  style={{
                    width: `${(player.currentTime / player.duration) * 100}%`,
                  }}
                />
              </View>
            </View>

            {/* Time */}
            <View className="flex-row items-center justify-between">
              <Text className="text-white text-sm">
                {formatTime(player.currentTime)}
              </Text>
              <Text className="text-white text-sm">
                {formatTime(player.duration)}
              </Text>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}
