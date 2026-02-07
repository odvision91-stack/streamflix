import { Text, View, FlatList } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { VideoCard, VideoCardProps } from "@/components/video-card";
import { useState } from "react";

/**
 * Tela Minha Lista - StreamFlix
 * Exibe vídeos salvos pelo usuário
 */
export default function MyListScreen() {
  // Mock data - será substituído por dados do banco
  const [myList] = useState<VideoCardProps[]>([
    {
      id: 1,
      title: "Vídeo Salvo 1",
      thumbnailUrl: "https://picsum.photos/320/180?random=20",
      duration: "15:30",
      onPress: () => console.log("Video 1 pressed"),
    },
    {
      id: 2,
      title: "Vídeo Salvo 2",
      thumbnailUrl: "https://picsum.photos/320/180?random=21",
      duration: "22:45",
      onPress: () => console.log("Video 2 pressed"),
    },
    {
      id: 3,
      title: "Vídeo Salvo 3",
      thumbnailUrl: "https://picsum.photos/320/180?random=22",
      duration: "18:20",
      onPress: () => console.log("Video 3 pressed"),
    },
  ]);

  return (
    <ScreenContainer>
      <View className="flex-1">
        {/* Header */}
        <View className="px-4 py-4">
          <Text className="text-foreground text-2xl font-bold">Minha Lista</Text>
          {myList.length > 0 && (
            <Text className="text-muted text-sm mt-1">
              {myList.length} vídeo(s) salvo(s)
            </Text>
          )}
        </View>

        {/* Lista de Vídeos */}
        <View className="flex-1 px-4">
          <FlatList
            data={myList}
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
                <Text className="text-muted text-lg mb-2">
                  Sua lista está vazia
                </Text>
                <Text className="text-muted text-sm text-center px-8">
                  Adicione vídeos à sua lista para assistir depois
                </Text>
              </View>
            }
          />
        </View>
      </View>
    </ScreenContainer>
  );
}
