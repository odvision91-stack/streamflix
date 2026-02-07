import { View, Text, ScrollView } from "react-native";
import { VideoCard, VideoCardProps } from "./video-card";
import { cn } from "@/lib/utils";

export interface VideoRowProps {
  title: string;
  videos: VideoCardProps[];
  className?: string;
}

/**
 * Seção horizontal de vídeos estilo Netflix
 * Exibe título da seção e scroll horizontal de cards
 */
export function VideoRow({ title, videos, className }: VideoRowProps) {
  if (videos.length === 0) {
    return null;
  }

  return (
    <View className={cn("", className)}>
      {/* Título da Seção */}
      <Text className="text-foreground text-xl font-bold mb-3 px-4">
        {title}
      </Text>

      {/* Scroll Horizontal de Vídeos */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 16,
          gap: 12,
        }}
      >
        {videos.map((video) => (
          <VideoCard key={video.id} {...video} />
        ))}
      </ScrollView>
    </View>
  );
}
