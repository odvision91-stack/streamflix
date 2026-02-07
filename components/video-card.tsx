import { View, Text, Pressable, Image } from "react-native";
import { cn } from "@/lib/utils";

export interface VideoCardProps {
  id: number;
  title: string;
  thumbnailUrl?: string;
  duration?: string;
  onPress?: () => void;
  className?: string;
}

/**
 * Card de vídeo estilo Netflix
 * Exibe thumbnail, título e duração
 */
export function VideoCard({
  id,
  title,
  thumbnailUrl,
  duration,
  onPress,
  className,
}: VideoCardProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        {
          opacity: pressed ? 0.7 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
      className={cn("w-32", className)}
    >
      <View className="relative">
        {/* Thumbnail */}
        <View className="w-full aspect-video bg-surface rounded-lg overflow-hidden">
          {thumbnailUrl ? (
            <Image
              source={{ uri: thumbnailUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View className="w-full h-full bg-surface items-center justify-center">
              <Text className="text-muted text-xs">Sem imagem</Text>
            </View>
          )}
        </View>

        {/* Duração */}
        {duration && (
          <View className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded">
            <Text className="text-white text-xs font-medium">{duration}</Text>
          </View>
        )}
      </View>

      {/* Título */}
      <Text
        className="text-foreground text-sm font-medium mt-2"
        numberOfLines={2}
        ellipsizeMode="tail"
      >
        {title}
      </Text>
    </Pressable>
  );
}
