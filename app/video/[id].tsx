import { ScrollView, Text, View, Pressable, Image } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useLocalSearchParams, useRouter } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { VideoCard, VideoCardProps } from "@/components/video-card";
import { useState } from "react";

/**
 * Tela de Detalhes do Vídeo - StreamFlix
 * Exibe informações completas do vídeo e opções de ação
 */
export default function VideoDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colors = useColors();
  const [isInMyList, setIsInMyList] = useState(false);

  // Mock data - será substituído por dados do banco
  const video = {
    id: Number(id),
    title: "Vídeo de Exemplo",
    description:
      "Esta é uma descrição completa do vídeo. Aqui você pode adicionar informações detalhadas sobre o conteúdo, incluindo tópicos abordados, duração, e outros detalhes relevantes para o espectador.",
    thumbnailUrl: "https://picsum.photos/800/450",
    duration: "25:30",
    views: 1234,
    uploadDate: "2 dias atrás",
    category: "Tutorial",
  };

  const relatedVideos: VideoCardProps[] = [
    {
      id: 101,
      title: "Vídeo Relacionado 1",
      thumbnailUrl: "https://picsum.photos/320/180?random=30",
      duration: "12:15",
      onPress: () => router.push(`/video/101`),
    },
    {
      id: 102,
      title: "Vídeo Relacionado 2",
      thumbnailUrl: "https://picsum.photos/320/180?random=31",
      duration: "18:40",
      onPress: () => router.push(`/video/102`),
    },
    {
      id: 103,
      title: "Vídeo Relacionado 3",
      thumbnailUrl: "https://picsum.photos/320/180?random=32",
      duration: "15:22",
      onPress: () => router.push(`/video/103`),
    },
  ];

  const handleWatchPress = () => {
    router.push(`/player/${id}`);
  };

  const handleToggleMyList = () => {
    setIsInMyList(!isInMyList);
    // TODO: Salvar no banco de dados
  };

  return (
    <ScreenContainer edges={["top", "left", "right"]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Botão Voltar */}
        <View className="px-4 py-4">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <View className="w-10 h-10 bg-surface rounded-full items-center justify-center">
              <Text className="text-foreground text-lg">←</Text>
            </View>
          </Pressable>
        </View>

        {/* Thumbnail */}
        <View className="px-4 mb-6">
          <View className="w-full aspect-video bg-surface rounded-xl overflow-hidden">
            <Image
              source={{ uri: video.thumbnailUrl }}
              className="w-full h-full"
              resizeMode="cover"
            />
          </View>
        </View>

        {/* Título e Metadados */}
        <View className="px-4 mb-6">
          <Text className="text-foreground text-2xl font-bold mb-2">
            {video.title}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text className="text-muted text-sm">{video.duration}</Text>
            <Text className="text-muted text-sm">•</Text>
            <Text className="text-muted text-sm">{video.views} visualizações</Text>
            <Text className="text-muted text-sm">•</Text>
            <Text className="text-muted text-sm">{video.uploadDate}</Text>
          </View>
        </View>

        {/* Botões de Ação */}
        <View className="px-4 mb-6">
          {/* Botão Assistir */}
          <Pressable
            onPress={handleWatchPress}
            style={({ pressed }) => ({
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.98 : 1 }],
            })}
          >
            <View className="bg-primary rounded-full py-3.5 flex-row items-center justify-center mb-3">
              <IconSymbol name="play.circle.fill" size={24} color="#FFFFFF" />
              <Text className="text-white text-base font-bold ml-2">
                Assistir Agora
              </Text>
            </View>
          </Pressable>

          {/* Botões Secundários */}
          <View className="flex-row gap-3">
            <Pressable
              onPress={handleToggleMyList}
              style={({ pressed }) => ({
                opacity: pressed ? 0.7 : 1,
              })}
              className="flex-1"
            >
              <View className="bg-surface rounded-full py-3 flex-row items-center justify-center">
                <IconSymbol
                  name={isInMyList ? "heart.fill" : "heart"}
                  size={20}
                  color={isInMyList ? colors.primary : colors.foreground}
                />
                <Text className="text-foreground text-sm font-medium ml-2">
                  {isInMyList ? "Na Lista" : "Minha Lista"}
                </Text>
              </View>
            </Pressable>

            <Pressable
              style={({ pressed }) => ({
                opacity: pressed ? 0.7 : 1,
              })}
              className="flex-1"
            >
              <View className="bg-surface rounded-full py-3 flex-row items-center justify-center">
                <Text className="text-foreground text-lg">↗</Text>
                <Text className="text-foreground text-sm font-medium ml-2">
                  Compartilhar
                </Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Descrição */}
        <View className="px-4 mb-6">
          <Text className="text-foreground text-base font-bold mb-2">
            Sobre este vídeo
          </Text>
          <Text className="text-muted text-sm leading-relaxed">
            {video.description}
          </Text>
          <View className="mt-3">
            <View className="bg-surface rounded-lg px-3 py-2 self-start">
              <Text className="text-foreground text-xs font-medium">
                {video.category}
              </Text>
            </View>
          </View>
        </View>

        {/* Vídeos Relacionados */}
        <View className="mb-8">
          <Text className="text-foreground text-xl font-bold mb-3 px-4">
            Vídeos Relacionados
          </Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 16,
              gap: 12,
            }}
          >
            {relatedVideos.map((relatedVideo) => (
              <VideoCard key={relatedVideo.id} {...relatedVideo} />
            ))}
          </ScrollView>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
