import { ScrollView, Text, View, TouchableOpacity, Pressable, Modal, TextInput, Alert, ActivityIndicator, Image, Dimensions } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useState, useEffect } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "expo-router";
import { isDriveUrl, convertDriveUrlToStreamUrl } from "@/lib/google-drive-utils";
import { VideoRow } from "@/components/video-row";
import type { VideoCardProps } from "@/components/video-card";

const { width } = Dimensions.get("window");

/**
 * Tela Inicial - StreamFlix (Estilo Netflix)
 * Interface com banner hero, seções de vídeos e botão "+" agregador
 */
export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const colors = useColors();
  const { user } = useAuth();

  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    driveUrl: "",
    description: "",
    thumbnailUrl: "",
    category: "Filmes",
    duration: "",
  });

  // Queries e Mutations
  const { data: allVideos, isLoading: isLoadingVideos, refetch: refetchVideos } = trpc.videos.list.useQuery();
  
  const createMutation = trpc.videos.create.useMutation({
    onSuccess: () => {
      refetchVideos();
      setShowAddModal(false);
      resetForm();
      Alert.alert("Sucesso", "Vídeo adicionado ao agregador com sucesso!");
    },
    onError: (error) => {
      Alert.alert("Erro", error.message);
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      driveUrl: "",
      description: "",
      thumbnailUrl: "",
      category: "Filmes",
      duration: "",
    });
  };

  const handleAddVideo = () => {
    // Permitir que qualquer usuário logado adicione links ao agregador pessoal
    // Ou restringir a admin se for o caso global
    setShowAddModal(true);
  };

  const handleSubmitVideo = () => {
    if (!formData.title || !formData.driveUrl) {
      Alert.alert("Erro", "Título e Link do Google Drive são obrigatórios");
      return;
    }
    
    // Converter URL do Google Drive para formato de streaming direto
    const processedData = {
      ...formData,
      driveUrl: isDriveUrl(formData.driveUrl) 
        ? convertDriveUrlToStreamUrl(formData.driveUrl)
        : formData.driveUrl,
    };
    
    createMutation.mutate(processedData);
  };

  // Organizar vídeos por categoria para estilo Netflix
  const movies = allVideos?.filter(v => v.category === "Filmes") || [];
  const series = allVideos?.filter(v => v.category === "Séries") || [];
  const recentlyAdded = allVideos?.slice(0, 6) || [];

  const featuredVideo = allVideos?.[0] || {
    id: 0,
    title: "Bem-vindo ao StreamFlix",
    description: "Adicione seus links do Google Drive e comece a assistir agora.",
    thumbnailUrl: "https://picsum.photos/800/450",
  };

  return (
    <ScreenContainer>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header Estilo Netflix */}
        <View 
          className="absolute top-0 left-0 right-0 z-10 flex-row items-center justify-between px-4"
          style={{ paddingTop: insets.top + 10, backgroundColor: 'rgba(0,0,0,0.3)' }}
        >
          <Text className="text-primary text-3xl font-bold tracking-tighter">STREAMFLIX</Text>
          <View className="flex-row gap-5 items-center">
            <Pressable onPress={() => router.push("/search")}>
              <Text className="text-white text-xl">🔍</Text>
            </Pressable>
            <Pressable onPress={() => router.push("/profile")}>
              <View className="w-8 h-8 bg-blue-500 rounded-sm items-center justify-center">
                <Text className="text-white font-bold">{user?.name?.charAt(0) || "U"}</Text>
              </View>
            </Pressable>
          </View>
        </View>

        {/* Banner Hero */}
        <View className="w-full aspect-[3/4] bg-surface relative">
          <Image
            source={{ uri: featuredVideo.thumbnailUrl || "https://picsum.photos/800/1200" }}
            className="w-full h-full"
            resizeMode="cover"
          />
          <View className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-black/60" />
          
          <View className="absolute bottom-0 left-0 right-0 items-center p-6">
            <Text className="text-white text-4xl font-bold text-center mb-2" numberOfLines={2}>
              {featuredVideo.title}
            </Text>
            <Text className="text-white/80 text-sm text-center mb-6 px-4" numberOfLines={2}>
              {featuredVideo.description}
            </Text>
            
            <View className="flex-row gap-4 items-center">
              <Pressable className="flex-1 items-center">
                <Text className="text-white text-2xl mb-1">+</Text>
                <Text className="text-white text-xs">Minha Lista</Text>
              </Pressable>
              
              <Pressable 
                className="bg-white px-8 py-2 rounded-md flex-row items-center"
                onPress={() => featuredVideo.id && router.push(`/player/${featuredVideo.id}` as any)}
              >
                <Text className="text-black font-bold text-lg mr-2">▶</Text>
                <Text className="text-black font-bold text-lg">Assistir</Text>
              </Pressable>
              
              <Pressable className="flex-1 items-center">
                <Text className="text-white text-2xl mb-1">ⓘ</Text>
                <Text className="text-white text-xs">Saiba Mais</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Seções de Vídeos Estilo Netflix */}
        <View className="mt-4 gap-8">
          {isLoadingVideos ? (
            <ActivityIndicator size="large" color={colors.primary} className="mt-10" />
          ) : (
            <>
              {recentlyAdded.length > 0 && (
                <VideoRow title="Adicionados Recentemente" videos={recentlyAdded.map(v => ({
                  ...v,
                  onPress: () => router.push(`/video/${v.id}` as any)
                }))} />
              )}
              
              {movies.length > 0 && (
                <VideoRow title="Filmes" videos={movies.map(v => ({
                  ...v,
                  onPress: () => router.push(`/video/${v.id}` as any)
                }))} />
              )}

              {series.length > 0 && (
                <VideoRow title="Séries" videos={series.map(v => ({
                  ...v,
                  onPress: () => router.push(`/video/${v.id}` as any)
                }))} />
              )}
              
              {allVideos?.length === 0 && (
                <View className="items-center py-20 px-10">
                  <Text className="text-muted text-center text-lg">
                    Nenhum filme no agregador. Clique no "+" para adicionar links do Google Drive.
                  </Text>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      {/* BOTÃO AGREGADOR DE LINKS (O MAIS NA TELA PRINCIPAL) */}
      <Pressable
        style={({ pressed }) => ({
          opacity: pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.9 : 1 }],
          position: "absolute",
          bottom: insets.bottom + 20,
          right: 20,
          zIndex: 100,
        })}
        onPress={handleAddVideo}
      >
        <View
          style={{
            width: 65,
            height: 65,
            borderRadius: 32.5,
            backgroundColor: colors.primary,
            justifyContent: "center",
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.5,
            shadowRadius: 5,
            elevation: 10,
            borderWidth: 2,
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          <Text style={{ color: "white", fontSize: 40, fontWeight: "bold", marginTop: -4 }}>+</Text>
        </View>
      </Pressable>

      {/* Modal Agregador de Links */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 justify-end bg-black/60">
          <View className="bg-surface rounded-t-3xl p-6" style={{ height: '80%' }}>
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-foreground text-2xl font-bold">Agregador de Links</Text>
              <Pressable onPress={() => setShowAddModal(false)}>
                <Text className="text-muted text-3xl">×</Text>
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="gap-5">
                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">Título do Filme/Série *</Text>
                  <TextInput
                    className="bg-background text-foreground rounded-xl px-4 py-4 border border-border"
                    placeholder="Ex: Interestelar"
                    placeholderTextColor={colors.muted}
                    value={formData.title}
                    onChangeText={(text) => setFormData({ ...formData, title: text })}
                  />
                </View>

                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">Link do Google Drive *</Text>
                  <TextInput
                    className="bg-background text-foreground rounded-xl px-4 py-4 border border-border"
                    placeholder="Cole o link do Drive aqui..."
                    placeholderTextColor={colors.muted}
                    value={formData.driveUrl}
                    onChangeText={(text) => setFormData({ ...formData, driveUrl: text })}
                    autoCapitalize="none"
                  />
                  <Text className="text-muted text-xs mt-1 italic">
                    Suporta links de compartilhamento, preview e download direto.
                  </Text>
                </View>

                <View>
                  <Text className="text-foreground text-sm font-medium mb-2">URL da Capa (Thumbnail)</Text>
                  <TextInput
                    className="bg-background text-foreground rounded-xl px-4 py-4 border border-border"
                    placeholder="https://link-da-imagem.jpg"
                    placeholderTextColor={colors.muted}
                    value={formData.thumbnailUrl}
                    onChangeText={(text) => setFormData({ ...formData, thumbnailUrl: text })}
                  />
                </View>

                <View className="flex-row gap-4">
                  <Pressable 
                    className={`flex-1 p-4 rounded-xl border ${formData.category === "Filmes" ? "bg-primary border-primary" : "bg-background border-border"}`}
                    onPress={() => setFormData({...formData, category: "Filmes"})}
                  >
                    <Text className={`text-center font-bold ${formData.category === "Filmes" ? "text-white" : "text-foreground"}`}>Filme</Text>
                  </Pressable>
                  <Pressable 
                    className={`flex-1 p-4 rounded-xl border ${formData.category === "Séries" ? "bg-primary border-primary" : "bg-background border-border"}`}
                    onPress={() => setFormData({...formData, category: "Séries"})}
                  >
                    <Text className={`text-center font-bold ${formData.category === "Séries" ? "text-white" : "text-foreground"}`}>Série</Text>
                  </Pressable>
                </View>

                <View className="mt-4">
                  <Pressable
                    className="bg-primary rounded-xl p-5 items-center"
                    onPress={handleSubmitVideo}
                    disabled={createMutation.isPending}
                  >
                    {createMutation.isPending ? (
                      <ActivityIndicator color="white" />
                    ) : (
                      <Text className="text-white text-lg font-bold">Adicionar ao Agregador</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
