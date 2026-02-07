import { ScrollView, Text, View, TextInput, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { VideoCard, VideoCardProps } from "@/components/video-card";
import { useState } from "react";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

/**
 * Tela de Busca - StreamFlix
 * Permite buscar vídeos por título
 */
export default function SearchScreen() {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");

  // Mock data - será substituído por busca real no banco
  const allVideos: VideoCardProps[] = [
    {
      id: 1,
      title: "Tutorial de React Native",
      thumbnailUrl: "https://picsum.photos/320/180?random=10",
      duration: "25:30",
      onPress: () => console.log("Video 1 pressed"),
    },
    {
      id: 2,
      title: "Curso de TypeScript",
      thumbnailUrl: "https://picsum.photos/320/180?random=11",
      duration: "45:15",
      onPress: () => console.log("Video 2 pressed"),
    },
    {
      id: 3,
      title: "Desenvolvimento Mobile",
      thumbnailUrl: "https://picsum.photos/320/180?random=12",
      duration: "32:40",
      onPress: () => console.log("Video 3 pressed"),
    },
    {
      id: 4,
      title: "Design de Interfaces",
      thumbnailUrl: "https://picsum.photos/320/180?random=13",
      duration: "18:20",
      onPress: () => console.log("Video 4 pressed"),
    },
    {
      id: 5,
      title: "Banco de Dados SQL",
      thumbnailUrl: "https://picsum.photos/320/180?random=14",
      duration: "50:10",
      onPress: () => console.log("Video 5 pressed"),
    },
    {
      id: 6,
      title: "APIs REST",
      thumbnailUrl: "https://picsum.photos/320/180?random=15",
      duration: "28:45",
      onPress: () => console.log("Video 6 pressed"),
    },
  ];

  const filteredVideos = searchQuery
    ? allVideos.filter((video) =>
        video.title.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allVideos;

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* Header */}
        <View className="px-4 py-4">
          <Text className="text-foreground text-2xl font-bold mb-4">Buscar</Text>

          {/* Barra de Busca */}
          <View className="flex-row items-center bg-surface rounded-lg px-4 py-3">
            <IconSymbol name="magnifyingglass" size={20} color={colors.muted} />
            <TextInput
              className="flex-1 ml-3 text-foreground text-base"
              placeholder="Títulos, categorias..."
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
              returnKeyType="search"
            />
          </View>
        </View>

        {/* Resultados */}
        <View className="flex-1 px-4">
          {searchQuery && (
            <Text className="text-muted text-sm mb-3">
              {filteredVideos.length} resultado(s) encontrado(s)
            </Text>
          )}

          <FlatList
            data={filteredVideos}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            columnWrapperStyle={{
              gap: 12,
              marginBottom: 16,
            }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <VideoCard {...item} className="flex-1" />
            )}
            ListEmptyComponent={
              <View className="items-center justify-center py-12">
                <Text className="text-muted text-base">
                  Nenhum vídeo encontrado
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
